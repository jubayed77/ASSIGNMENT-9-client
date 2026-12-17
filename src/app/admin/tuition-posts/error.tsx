"use client";

import { useEffect } from "react";
import Link from "next/link";

type AdminErrorProps = {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
};

function messageOf(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Unexpected error";
}

export default function AdminError({ error, retry, reset }: AdminErrorProps) {
  useEffect(() => {
    console.error("[ADMIN][error.tsx]", error);
  }, [error]);

  const recover = () => {
    if (retry) retry();
    else if (reset) reset();
    else window.location.reload();
  };

  return (
    <div className="p-8 text-center">
      <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-red-100 text-2xl">
        ⚠️
      </div>
      <h2 className="text-xl font-bold">কিছু ভুল হয়েছে</h2>
      <p className="mt-2 text-sm text-gray-500">{messageOf(error)}</p>
      <div className="mt-4 flex justify-center gap-3">
        <button
          type="button"
          onClick={recover}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          Try again
        </button>
        <Link
          href="/admin/tuition-posts"
          className="rounded-lg border px-4 py-2"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
