import { NextResponse } from "next/server";
import axios from "axios";
import { parse } from "cookie";

export async function POST(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = parse(cookieHeader);
  const refreshToken = cookies.refreshToken;

  if (refreshToken) {
    try {
      await axios.post(
        `${process.env.API_URL}/api/auth/logout`,
        { refreshToken },
        { timeout: 5000 }
      );
    } catch (err) {
      console.error("Logout proxy failed", err);
    }
  }

  const response = NextResponse.json({ success: true, message: "Logged out" });
  const cookieOptions = {
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  } as const;

  response.cookies.set("accessToken", "", cookieOptions);
  response.cookies.set("refreshToken", "", cookieOptions);

  return response;
}
