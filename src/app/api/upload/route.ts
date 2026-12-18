import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 30;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
// Keep documents safely under MongoDB's 16MB BSON limit.
const MAX_BYTES = 12 * 1024 * 1024;
const CLOUDINARY_FOLDER = "mentor-lagbe";
const IMAGE_COLLECTION = "uploaded-images";

type CloudinaryResponse = {
  secure_url?: string;
  url?: string;
  public_id?: string;
  error?: { message?: string };
};

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

function fail(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json(
    { success: false, error, message: error, ...extra },
    { status }
  );
}

function ok(url: string, provider: "cloudinary" | "database") {
  return NextResponse.json({
    success: true,
    url,
    display_url: url,
    imageUrl: url,
    provider,
  });
}

// CLOUDINARY_URL format:
// cloudinary://<api_key>:<api_secret>@<cloud_name>
function parseCloudinaryUrl(rawValue: string | undefined): CloudinaryConfig | null {
  const raw = (rawValue ?? "").trim().replace(/^['"]|['"]$/g, "").trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);

    if (url.protocol !== "cloudinary:") return null;

    const cloudName = url.hostname.trim();
    const apiKey = decodeURIComponent(url.username).trim();
    const apiSecret = decodeURIComponent(url.password).trim();

    if (!cloudName || !apiKey || !apiSecret) return null;

    return { cloudName, apiKey, apiSecret };
  } catch {
    return null;
  }
}

async function uploadToCloudinary(
  bytes: Buffer,
  mime: string,
  config: CloudinaryConfig
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signed-upload signature: sorted params + api_secret.
  const signature = createHash("sha1")
    .update(`folder=${CLOUDINARY_FOLDER}&timestamp=${timestamp}${config.apiSecret}`)
    .digest("hex");

  const form = new FormData();
  form.append("file", `data:${mime};base64,${bytes.toString("base64")}`);
  form.append("api_key", config.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", CLOUDINARY_FOLDER);
  form.append("signature", signature);

  let res: Response;

  try {
    res = await fetch(
      `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(25_000),
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cloudinary network error";
    throw new Error(message);
  }

  const text = await res.text().catch(() => "");
  console.log("[upload][cloudinary] status:", res.status);
  console.log("[upload][cloudinary] body snippet:", text.slice(0, 300));

  let data: CloudinaryResponse | null = null;
  try {
    data = text ? (JSON.parse(text) as CloudinaryResponse) : null;
  } catch {
    data = null;
  }

  const url = (data?.secure_url || data?.url || "").trim();

  if (res.ok && url && /^https:\/\//i.test(url)) {
    return url;
  }

  const message =
    data?.error?.message || `Cloudinary upload failed (${res.status})`;
  throw new Error(message);
}

// Fallback: store the image in MongoDB and serve it through our own short URL
// (/api/image/<id>). Keeps uploads working even when Cloudinary is unavailable.
async function storeImageInDatabase(
  bytes: Buffer,
  mime: string
): Promise<string> {
  const _id = new ObjectId();

  await db.collection(IMAGE_COLLECTION).insertOne({
    _id,
    mime,
    size: bytes.byteLength,
    data: bytes,
    createdAt: new Date(),
  });

  return `/api/image/${_id.toHexString()}`;
}

export async function POST(request: Request) {
  try {
    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    console.log("[upload] content-type:", contentType || "(none)");

    if (!contentType.includes("multipart/form-data")) {
      return fail(400, "Unsupported content-type. Expected multipart/form-data.");
    }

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

    if (raw.size === 0) {
      return fail(400, "Empty file");
    }
    if (!ALLOWED_TYPES.includes(raw.type)) {
      return fail(
        400,
        `Unsupported file type: ${raw.type || "unknown"}. Allowed: ${ALLOWED_TYPES.join(", ")}`
      );
    }
    if (raw.size > MAX_BYTES) {
      return fail(400, "Image must be smaller than 12 MB.");
    }

    const bytes = Buffer.from(await raw.arrayBuffer());

    // 1) Upload to Cloudinary.
    const cloudinaryConfig = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

    if (cloudinaryConfig) {
      try {
        const cloudinaryUrl = await uploadToCloudinary(
          bytes,
          raw.type,
          cloudinaryConfig
        );
        return ok(cloudinaryUrl, "cloudinary");
      } catch (err) {
        console.error(
          "[upload][cloudinary] failed:",
          err instanceof Error ? err.message : err
        );
      }
    } else {
      console.log("[upload] CLOUDINARY_URL missing or invalid — using database storage");
    }

    // 2) Fallback: database storage with a short internal URL.
    try {
      const storedUrl = await storeImageInDatabase(bytes, raw.type);
      console.log("[upload] stored in database:", storedUrl);
      return ok(storedUrl, "database");
    } catch (err) {
      console.error("[upload] database storage failed:", err);
      return fail(503, "Image upload failed. Please try again.", {
        code: "IMAGE_STORAGE_UNAVAILABLE",
        retryable: true,
      });
    }
  } catch (err) {
    console.error("[upload] unexpected error:", err);
    return fail(500, "Unexpected upload error");
  }
}
