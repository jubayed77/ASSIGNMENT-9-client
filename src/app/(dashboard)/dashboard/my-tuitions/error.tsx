"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorProps = {
  error: unknown;
  reset?: () => void;
};

function messageOf(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Unexpected error";
}

export default function MyTuitionsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[MY-TUITIONS][error.tsx]", error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
      <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-red-100 text-2xl">
        ⚠️
      </div>
      <h2 className="text-xl font-bold text-red-700">কিছু ভুল হয়েছে</h2>
      <p className="mt-2 text-sm text-red-600">{messageOf(error)}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => (reset ? reset() : window.location.reload())}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          Try again
        </button>
        <Link
          href="/dashboard"
          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-red-700"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
