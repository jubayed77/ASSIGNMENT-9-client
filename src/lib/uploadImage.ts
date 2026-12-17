// ImgBB upload helper (client থেকে শুধু আমাদের /api/upload কে call করে)
export async function uploadImageToImgBB(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json().catch(() => null)) as
    | { url?: string; imageUrl?: string; message?: string }
    | null;

  if (!res.ok) {
    throw new Error(data?.message || "Image upload failed");
  }

  const url = data?.url || data?.imageUrl;
  if (!url) {
    throw new Error("Invalid upload response");
  }

  return url;
}
