import { NextResponse } from "next/server";

const TOKEN_COOKIE = "snip_token";
const PROTECTED_PREFIX = "/dashboard";
const AUTH_PATHS = new Set(["/login", "/register"]);

function safeNextPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export function middleware(request) {
  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const isProtected = pathname === PROTECTED_PREFIX || pathname.startsWith(`${PROTECTED_PREFIX}/`);
  const isAuthPath = AUTH_PATHS.has(pathname);

  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    const next = `${pathname}${request.nextUrl.search}`;
    loginUrl.searchParams.set("next", next);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPath && token) {
    const next = safeNextPath(searchParams.get("next"));
    return NextResponse.redirect(new URL(next, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
