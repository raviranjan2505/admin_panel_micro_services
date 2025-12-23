
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value;
  const refreshToken = req.cookies.get("refreshToken")?.value;

  const protectedRoutes = ["/", "/categories", "/products", "/orders", "/customers"];
  const { pathname } = req.nextUrl;

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtected) {
    if (!accessToken && refreshToken) {
      return NextResponse.next();
    }
    if (!accessToken && !refreshToken) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/categories/:path*", "/products/:path*", "/orders/:path*", "/customers/:path*"],
};

