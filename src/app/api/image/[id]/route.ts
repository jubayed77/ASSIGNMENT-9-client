import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const IMAGE_COLLECTION = "uploaded-images";

type StoredImage = {
  mime?: string;
  data?: unknown;
};

function toBytes(data: unknown): Uint8Array | null {
  if (data instanceof Uint8Array) return data;

  if (data && typeof data === "object") {
    const binary = data as { buffer?: unknown; position?: unknown };

    if (binary.buffer instanceof Uint8Array) {
      const length =
        typeof binary.position === "number"
          ? binary.position
          : binary.buffer.byteLength;
      return binary.buffer.subarray(0, length);
    }
  }

  return null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return new NextResponse("Not found", { status: 404 });
    }

    const doc = (await db
      .collection(IMAGE_COLLECTION)
      .findOne({ _id: new ObjectId(id) })) as StoredImage | null;

    if (!doc) {
      return new NextResponse("Not found", { status: 404 });
    }

    const bytes = toBytes(doc.data);

    if (!bytes || bytes.byteLength === 0) {
      return new NextResponse("Not found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mime || "application/octet-stream",
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("[image] failed to serve image:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
