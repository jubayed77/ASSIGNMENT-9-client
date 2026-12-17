"use client";

import { useState } from "react";
import Image from "next/image";

export type BannerImageProps = {
  src?: string;
  alt: string;
  tuitionKey?: string;
};

export function BannerImage({ src, alt, tuitionKey }: BannerImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="h-full w-full bg-gradient-to-r from-sky-100 via-slate-200 to-orange-100"
        aria-hidden="true"
      />
    );
  }

  return (
    <Image
      key={tuitionKey}
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 1024px) 100vw, 66vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default BannerImage;
