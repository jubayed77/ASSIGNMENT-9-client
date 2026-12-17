import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 32 * 1024 * 1024;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

type ImgBBResponse = {
  success?: boolean;
  data?: { url?: string; display_url?: string };
  error?: { message?: string };
};

type Payload = {
  base64: string;
  mime: string;
  fileName: string;
  bytes: ArrayBuffer;
};

type HttpResult = { status: number; text: string };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Some hosts (e.g. catbox) reject requests with the default node/undici UA.
const UA_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
};

function fail(status: number, error: string, extra: Record<string, unknown> = {}) {
  // `message` is kept for older clients that read `response.message`.
  return NextResponse.json({ success: false, error, message: error, ...extra }, { status });
}

function ok(url: string) {
  return NextResponse.json({
    success: true,
    url,
    display_url: url,
    imageUrl: url,
  });
}

function validateFile(file: File): string | null {
  if (!file || file.size === 0) return "Empty file";
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `Unsupported file type: ${file.type || "unknown"}. Allowed: ${ALLOWED_TYPES.join(", ")}`;
  }
  if (file.size > MAX_BYTES) return "Image must be smaller than 32 MB.";
  return null;
}

function looksTransient(status: number, text: string): boolean {
  if (status === 0 || status >= 500 || status === 429) return true;
  const lower = text.toLowerCase();
  return lower.includes("maintenance") || lower.includes("overload");
}

// Retries transient failures (5xx / 429 / "maintenance") up to 2 times, 1s apart.
async function fetchWithRetry(
  url: string,
  makeInit: () => RequestInit,
  logPrefix: string
): Promise<HttpResult> {
  let last: HttpResult = { status: 0, text: "" };

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      console.log(`${logPrefix} retry ${attempt}/${MAX_RETRIES} after ${RETRY_DELAY_MS}ms`);
      await sleep(RETRY_DELAY_MS);
    }

    try {
      const res = await fetch(url, makeInit());
      const text = await res.text().catch(() => "");
      last = { status: res.status, text };

      if (looksTransient(res.status, text) && attempt < MAX_RETRIES) continue;
      return last;
    } catch (err) {
      last = { status: 0, text: err instanceof Error ? err.message : String(err) };
      console.log(`${logPrefix} network error:`, last.text);
      if (attempt >= MAX_RETRIES) return last;
    }
  }

  return last;
}

function postData(form: FormData): RequestInit {
  return { method: "POST", body: form, headers: UA_HEADERS };
}

// ImgBB — always sends base64 (binary File from Node/undici is often rejected).
async function uploadToImgBB(apiKey: string, payload: Payload): Promise<string> {
  console.log("[upload][imgbb] base64 length:", payload.base64.length);

  const result = await fetchWithRetry(
    `https://api.imgbb.com/1/upload?key=${apiKey}`,
    () => {
      const form = new FormData();
      form.append("image", payload.base64);
      form.append("name", payload.fileName.replace(/\.[^/.]+$/, ""));
      return postData(form);
    },
    "[upload][imgbb]"
  );

  console.log("[upload][imgbb] status:", result.status);
  console.log("[upload][imgbb] response:", result.text.slice(0, 500));

  let parsed: ImgBBResponse = {};
  try {
    parsed = result.text ? (JSON.parse(result.text) as ImgBBResponse) : {};
  } catch {
    parsed = {};
  }

  const url = parsed?.data?.url;
  if (!result.status || result.status >= 400 || !url) {
    throw new Error(parsed?.error?.message || `ImgBB failed (${result.status || "network"})`);
  }

  return url;
}

// Fallback 1: Cloudinary unsigned upload (only when configured).
async function uploadToCloudinary(payload: Payload): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !preset) {
    console.log("[upload][fallback] cloudinary not configured — skipping");
    return null;
  }

  const dataUrl = `data:${payload.mime || "image/png"};base64,${payload.base64}`;

  const result = await fetchWithRetry(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    () => {
      const form = new FormData();
      form.append("file", dataUrl);
      form.append("upload_preset", preset);
      return postData(form);
    },
    "[upload][fallback] cloudinary"
  );

  console.log("[upload][fallback] cloudinary status:", result.status);
  console.log("[upload][fallback] cloudinary body:", result.text.slice(0, 500));

  if (result.status >= 200 && result.status < 300) {
    try {
      const parsed = JSON.parse(result.text) as { secure_url?: unknown };
      if (typeof parsed.secure_url === "string" && parsed.secure_url) {
        return parsed.secure_url;
      }
    } catch {
      /* fall through */
    }
  }

  throw new Error(`Cloudinary failed (${result.status || "network"})`);
}

// Fallback 2: Catbox (no account/key needed).
async function uploadToCatbox(payload: Payload): Promise<string> {
  const blob = new Blob([payload.bytes], { type: payload.mime || "image/png" });

  const result = await fetchWithRetry(
    "https://catbox.moe/user/api.php",
    () => {
      const form = new FormData();
      form.append("reqtype", "fileupload");
      form.append("fileToUpload", blob, payload.fileName || "upload.png");
      return postData(form);
    },
    "[upload][fallback] catbox"
  );

  console.log("[upload][fallback] catbox status:", result.status);
  console.log("[upload][fallback] catbox body:", result.text.slice(0, 500));

  const text = result.text.trim();
  if (!/^https?:\/\//i.test(text)) {
    throw new Error(`Catbox failed (${result.status || "network"}): ${text.slice(0, 200)}`);
  }

  return text;
}

// Fallback 3: pomf2 (permanent, no key needed).
async function uploadToPomf2(payload: Payload): Promise<string> {
  const blob = new Blob([payload.bytes], { type: payload.mime || "image/png" });

  const result = await fetchWithRetry(
    "https://pomf2.lain.la/upload.php",
    () => {
      const form = new FormData();
      form.append("files[]", blob, payload.fileName || "upload.png");
      return postData(form);
    },
    "[upload][fallback] pomf2"
  );

  console.log("[upload][fallback] pomf2 status:", result.status);
  console.log("[upload][fallback] pomf2 body:", result.text.slice(0, 500));

  if (result.status >= 200 && result.status < 300) {
    try {
      const parsed = JSON.parse(result.text) as {
        success?: boolean;
        files?: Array<{ url?: unknown }>;
      };
      const url = parsed?.files?.[0]?.url;
      if (parsed.success && typeof url === "string" && url) return url;
    } catch {
      /* fall through */
    }
  }

  throw new Error(`pomf2 failed (${result.status || "network"})`);
}

export async function POST(request: Request) {
  try {
    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    console.log("[upload] content-type:", contentType || "(none)");

    let payload: Payload | null = null;

    // A) multipart/form-data
    if (contentType.includes("multipart/form-data")) {
      let formData: FormData;
      try {
        formData = await request.formData();
      } catch (err) {
        console.log("[upload] invalid form data:", err);
        return fail(400, "Invalid multipart/form-data body");
      }

      const raw = formData.get("file") ?? formData.get("image");
      if (!(raw instanceof File)) {
        return fail(400, "Empty file — no image field found (use `file` or `image`)");
      }

      console.log("[upload] file:", raw.name, raw.type || "(no type)", `${raw.size} bytes`);

      const invalid = validateFile(raw);
      if (invalid) return fail(400, invalid);

      const buffer = await raw.arrayBuffer();
      payload = {
        base64: Buffer.from(buffer).toString("base64"),
        mime: raw.type,
        fileName: raw.name || "upload",
        bytes: buffer,
      };
    } else if (contentType.includes("application/json")) {
      // B) application/json { base64 | image }
      type JsonBody = { base64?: unknown; image?: unknown };

      let body: JsonBody | null = null;
      try {
        body = (await request.json()) as JsonBody;
      } catch {
        return fail(400, "Invalid JSON body");
      }

      const raw =
        typeof body?.base64 === "string"
          ? body.base64
          : typeof body?.image === "string"
            ? body.image
            : "";

      const mime = /^data:([^;,]+)[;,]/.exec(raw)?.[1] ?? "";
      // Strip data URL prefix (data:image/...;base64,...)
      const base64 = raw.includes(",") ? (raw.split(",")[1] ?? "") : raw;

      if (!base64.trim()) return fail(400, "Empty file");

      const buf = Buffer.from(base64, "base64");
      const bytes = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      payload = {
        base64,
        mime: mime || "image/png",
        fileName: "upload",
        bytes,
      };
    } else {
      return fail(400, "Unsupported content-type");
    }

    console.log("[upload] base64 length:", payload.base64.length);

    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) {
      console.log("[upload] IMGBB_API_KEY missing in env");
      return fail(
        500,
        "IMGBB_API_KEY is not set. Add it in Vercel Environment Variables and redeploy."
      );
    }

    // 1) ImgBB
    try {
      return ok(await uploadToImgBB(apiKey, payload));
    } catch (err) {
      console.log("[upload][imgbb] failed:", err instanceof Error ? err.message : err);
    }

    // 2) Cloudinary
    try {
      const cloudUrl = await uploadToCloudinary(payload);
      if (cloudUrl) return ok(cloudUrl);
    } catch (err) {
      console.log("[upload][fallback] cloudinary failed:", err instanceof Error ? err.message : err);
    }

    // 3) Catbox
    try {
      return ok(await uploadToCatbox(payload));
    } catch (err) {
      console.log("[upload][fallback] catbox failed:", err instanceof Error ? err.message : err);
    }

    // 4) pomf2
    try {
      return ok(await uploadToPomf2(payload));
    } catch (err) {
      console.log("[upload][fallback] pomf2 failed:", err instanceof Error ? err.message : err);
    }

    return fail(503, "Image hosting temporarily unavailable. Please try again.", {
      code: "IMAGE_HOST_DOWN",
      retryable: true,
    });
  } catch (err) {
    console.log("[upload] unexpected error:", err);
    return fail(
      500,
      err instanceof Error ? err.message : "Something went wrong during image upload"
    );
  }
}
