"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { isUploadUnavailable, toErrorMessage, uploadImage } from "@/lib/uploadImage";
import { Button } from "@/components/ui/button";
import { FieldError } from "./FieldError";

type BannerImageUploaderProps = {
  value: string;
  onChange: (url: string) => void;
  error?: string;
};

// banner image upload (Cloudinary) + preview
export function BannerImageUploader({
  value,
  onChange,
  error,
}: BannerImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");

  // hidden file input open করে
  function openPicker() {
    inputRef.current?.click();
  }

  // file select হলে validate + upload
  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size === 0) {
      setLocalError("Empty file. Please pick another image.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setLocalError("Unsupported file type. Please upload a JPG, PNG, WEBP or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLocalError("Image must be 5 MB or smaller.");
      return;
    }

    setLocalError("");
    setUploading(true);

    try {
      // Same helper as Sign Up: returns the uploaded image URL.
      const uploaded = await uploadImage(file);
      const url = typeof uploaded === "string" ? uploaded.trim() : "";
      if (!url) throw new Error("Upload failed: no image URL returned.");
      onChange(url);
    } catch (err) {
      const message = isUploadUnavailable(err)
        ? "Image hosting is temporarily unavailable. Please try again in a few seconds."
        : toErrorMessage(err, "Image upload failed");
      console.error("[upload-client] upload error:", message);
      setLocalError(message);
      toast.error("Image upload failed", { description: message });
    } finally {
      setUploading(false);
    }
  }

  // image remove করে
  function handleRemove() {
    setLocalError("");
    onChange("");
  }

  const shownError = error || localError;

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {value ? (
        <div className="space-y-3">
          <div className="relative h-40 w-full overflow-hidden rounded-xl border border-border/60 bg-muted">
            <Image
              src={value}
              alt="Banner preview"
              fill
              unoptimized
              className="object-cover"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={openPicker}
              disabled={uploading}
              className="h-10 rounded-lg"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 size-4" />
                  Replace
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleRemove}
              disabled={uploading}
              className="h-10 rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="mr-2 size-4" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={openPicker}
            disabled={uploading}
            className="h-10 w-fit rounded-lg border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="mr-2 size-4" />
                Upload banner image
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WEBP. Max 5 MB.
          </p>
        </div>
      )}

      <FieldError message={shownError} />
    </div>
  );
}