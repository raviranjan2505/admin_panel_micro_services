import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");
const protectedRoutes = [
  "/",
  "/account-settings",
  "/banners",
  "/categories",
  "/coupons",
  "/customers",
  "/inventory",
  "/notifications",
  "/orders",
  "/products",
  "/sellers",
  "/shipping",
];
const authRoutes = ["/sign-in"];

function isProtectedPath(pathname: string) {
  return protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isAuthPath(pathname: string) {
  return authRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function decodeJwtPayload(token: string) {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
    const decoded = atob(padded);

    return JSON.parse(decoded) as { exp?: number };
  } catch {
    return null;
  }
}

function isAccessTokenExpired(token?: string) {
  if (!token) return true;

  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;

  return payload.exp * 1000 <= Date.now() + 5000;
}

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

async function refreshAdminSession(req: NextRequest, refreshToken: string) {
  const cookieHeader = req.cookies
    .getAll()
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ");

  const res = await fetch(`${API_BASE_URL}/v1/auth/refresh-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });

  if (!res.ok) return null;

  const data = await res.json().catch(() => null);
  const accessToken = data?.accessToken;
  const nextRefreshToken = data?.refreshToken;

  if (!accessToken || !nextRefreshToken) {
    return null;
  }

  return { accessToken, refreshToken: nextRefreshToken };
}

function redirectToSignIn(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/sign-in", req.url));
  res.cookies.delete("accessToken");
  res.cookies.delete("refreshToken");
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const accessToken = req.cookies.get("accessToken")?.value;
  const refreshToken = req.cookies.get("refreshToken")?.value;
  const hasSession = Boolean(accessToken || refreshToken);
  const needsRefresh = Boolean(refreshToken) && isAccessTokenExpired(accessToken);

  if (isAuthPath(pathname) && hasSession && !needsRefresh) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  if (!refreshToken) {
    return redirectToSignIn(req);
  }

  if (!needsRefresh) {
    return NextResponse.next();
  }

  const refreshed = await refreshAdminSession(req, refreshToken);
  if (!refreshed) {
    return redirectToSignIn(req);
  }

  const res = NextResponse.next();
  res.cookies.set("accessToken", refreshed.accessToken, getCookieOptions(60 * 2));
  res.cookies.set("refreshToken", refreshed.refreshToken, getCookieOptions(60 * 60 * 24 * 7));
  return res;
}

export const config = {
  matcher: [
    "/",
    "/account-settings/:path*",
    "/banners/:path*",
    "/categories/:path*",
    "/coupons/:path*",
    "/customers/:path*",
    "/inventory/:path*",
    "/notifications/:path*",
    "/orders/:path*",
    "/products/:path*",
    "/sellers/:path*",
    "/shipping/:path*",
    "/sign-in",
  ],
};
