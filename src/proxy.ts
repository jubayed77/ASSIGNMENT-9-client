import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token =
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value

  const isLoggedIn = Boolean(token)

  // প্রাইভেট রুট: dashboard, payment, এবং tuitions/[id] (Details)
  const isPrivate =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/tuitions/")

  // ১. লগআউট থাকলে প্রাইভেট রুটে গেলে → sign-in এ রিডাইরেক্ট
  if (isPrivate && !isLoggedIn) {
    const loginUrl = new URL("/sign-in", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // ২. লগইন থাকলে sign-in বা sign-up এ গেলে → হোম পেজে পাঠাও
  if (isLoggedIn && (pathname === "/sign-in" || pathname === "/sign-up")) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/payment/:path*",
    "/tuitions/:path*",
    "/sign-in",
    "/sign-up",
  ],
}