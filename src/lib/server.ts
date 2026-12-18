import { headers } from "next/headers";

export const getUserSession = async () => {
  "use server";

  try {
    // Dynamic import prevents module-init crashes (e.g. missing env) from
    // breaking Server Component rendering with React #441.
    const { auth } = await import("./auth");
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session ?? null;
  } catch (error) {
    // Never swallow Next.js control-flow errors (dynamic rendering, redirect/notFound, etc.).
    // Swallowing them breaks Next's static/dynamic decision and can surface as React #441.
    const digest = (error as { digest?: unknown })?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_")) {
      throw error;
    }
    if (
      error instanceof Error &&
      error.message.includes("Dynamic server usage")
    ) {
      throw error;
    }

    // Avoid crashing Server Components (React #441) when auth/db/env fails.
    console.error("[getUserSession] failed:", error);
    return null;
  }
};

