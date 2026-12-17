
import { NextResponse } from "next/server";

type ImgBBResponse = {
  success: boolean;
  data?: {
    url?: string;
  };
  error?: {
    message?: string;
  };
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "ImgBB API key is missing." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { message: "Image is required." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Please upload a valid image." },
        { status: 400 }
      );
    }

    if (image.size > 32 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Image must be smaller than 32 MB." },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result = (await response.json()) as ImgBBResponse;

    if (!response.ok || !result.success || !result.data?.url) {
      return NextResponse.json(
        {
          message: result.error?.message || "Image upload failed.",
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json({
      imageUrl: result.data.url,
    });
  } catch {
    return NextResponse.json(
      { message: "Something went wrong during image upload." },
      { status: 500 }
    );
  }
}
