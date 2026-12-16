import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // চেক করি লগইন কুকি আছে কি না
  const cookie =
    request.cookies.get("better-auth.session_token")?.value ??
    request.cookies.get("__Secure-better-auth.session_token")?.value;
  const loggedIn = Boolean(cookie);

  // প্রাইভেট রুট
  const privatePaths = ["/dashboard", "/payment", "/tuitions", "/success", "/profile"];
  const isPrivate = privatePaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  // লগইন না থাকলে signin এ পাঠাও
  if (!loggedIn && isPrivate) {
    const url = request.nextUrl.clone();
    url.pathname = "/signin";
    url.search = `?callbackUrl=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  // লগইন থাকলে signin/signup এ ঢুকতে দিও না
  if (loggedIn && (pathname === "/signin" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/payment/:path*",
    "/tuitions/:path*",
    "/success",
    "/profile",
    "/signin",
    "/signup",
  ],
};