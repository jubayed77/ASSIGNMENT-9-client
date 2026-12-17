// ImgBB upload helper — tries direct ImgBB, then data URL for small files,
// then our own /api/upload route (which retries + falls back to other hosts).
// NOTE: env vars live in Vercel Environment Variables; changing them
// requires a redeploy on Vercel (Production/Preview/Development).

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

type UploadResponse = {
  success?: boolean;
  url?: string;
  imageUrl?: string;
  error?: string;
  message?: string;
  code?: string;
  retryable?: boolean;
};

/** Every image host is down (server returned 503 IMAGE_HOST_DOWN). */
export class UploadUnavailableError extends Error {
  readonly retryable = true;
  readonly code = "IMAGE_HOST_DOWN";

  constructor(message: string) {
    super(message);
    this.name = "UploadUnavailableError";
  }
}

export function isUploadUnavailable(err: unknown): err is UploadUnavailableError {
  return err instanceof UploadUnavailableError;
}

export function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return typeof err === "string" && err ? err : fallback;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function fileToBase64WithoutPrefix(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  return dataUrl.includes(",") ? (dataUrl.split(",")[1] ?? "") : dataUrl;
}

// Direct browser → ImgBB (only if NEXT_PUBLIC_IMGBB_API_KEY is set).
async function uploadDirectToImgBB(file: File): Promise<string | null> {
  const publicKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!publicKey) return null;

  console.log("[upload-client] trying direct ImgBB");

  const base64 = await fileToBase64WithoutPrefix(file);
  const form = new FormData();
  form.append("image", base64);
  form.append("name", file.name.replace(/\.[^/.]+$/, ""));

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${publicKey}`, {
    method: "POST",
    body: form,
  });

  type DirectResponse = { success?: boolean; data?: { url?: string } };

  const text = await res.text().catch(() => "");
  let json: DirectResponse | null = null;
  try {
    json = text ? (JSON.parse(text) as DirectResponse) : null;
  } catch {
    json = null;
  }

  console.log("[upload-client] direct ImgBB:", res.status, text.slice(0, 300));

  if (res.ok && json?.success && json.data?.url) return json.data.url;
  return null;
}

async function uploadViaServer(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  console.log("[upload-client] request:", file.name, file.type, `${file.size} bytes`);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
    // Do NOT set Content-Type — the browser must add the multipart boundary.
  });

  const text = await res.text().catch(() => "");
  let data: UploadResponse | null = null;
  try {
    data = text ? (JSON.parse(text) as UploadResponse) : null;
  } catch {
    data = null;
  }

  console.log("[upload-client] response:", res.status, text.slice(0, 500));

  if (!res.ok || !data?.success) {
    const message = data?.error || data?.message || `Upload failed (${res.status})`;

    if (res.status === 503 || data?.retryable === true || data?.code === "IMAGE_HOST_DOWN") {
      throw new UploadUnavailableError(message);
    }

    throw new Error(message);
  }

  const url = data.url || data.imageUrl;
  if (!url) {
    throw new Error(`Upload failed (${res.status}): no url in response`);
  }

  return url;
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Empty file");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Unsupported file type: ${file.type || "unknown"}. Allowed: ${ALLOWED_TYPES.join(", ")}`
    );
  }

  // 1) Direct browser → ImgBB (no server involved).
  try {
    const directUrl = await uploadDirectToImgBB(file);
    if (directUrl) return directUrl;
  } catch (err) {
    console.warn("[upload-client] direct ImgBB failed:", toErrorMessage(err, "unknown"));
  }

  // 2) Small image (≤ 500KB) → plain data URL (no upload needed).
  if (file.size <= 500 * 1024) {
    const dataUrl = await fileToDataUrl(file);
    console.log("[upload-client] data-url fallback, length:", dataUrl.length);
    return dataUrl;
  }

  // 3) Bigger image → our server route (ImgBB + fallback hosts).
  return uploadViaServer(file);
}
