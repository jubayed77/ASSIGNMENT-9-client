// Image upload helper — uploads via our own /api/upload route (server uploads
// to Cloudinary and falls back to database storage if Cloudinary is down).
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
  provider?: string;
};

/** Every image host is down (server returned 503). */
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

export async function uploadImage(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Empty file");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Unsupported file type: ${file.type || "unknown"}. Allowed: ${ALLOWED_TYPES.join(", ")}`
    );
  }

  console.log("[upload-client] request:", file.name, file.type, file.size);

  const formData = new FormData();
  formData.append("file", file); // do NOT set Content-Type manually

  let res: Response;
  try {
    res = await fetch("/api/upload", { method: "POST", body: formData });
  } catch (err) {
    throw new UploadUnavailableError(
      toErrorMessage(err, "Image upload failed. Please check your connection and try again.")
    );
  }

  const data = (await res.json().catch(() => null)) as UploadResponse | null;
  console.log("[upload-client] server response:", res.status, data);

  const url = (data?.url || data?.imageUrl || "").trim();
  if (res.ok && data?.success && url && !url.startsWith("data:")) {
    return url;
  }

  const message = data?.error || data?.message || `Upload failed (${res.status})`;
  const retryable =
    res.status === 503 ||
    data?.retryable === true ||
    data?.code === "IMAGE_HOST_DOWN";

  if (retryable) {
    throw new UploadUnavailableError(message);
  }

  // Never allow inline base64/data URLs to reach the database.
  if (url.startsWith("data:")) {
    throw new Error("Upload failed: image host returned inline data instead of a hosted URL.");
  }

  throw new Error(message);
}

// Backward-compatible aliases (older imports use these names).
export const uploadImageToCloudinary = uploadImage;
export const uploadImageToImgBB = uploadImage;
