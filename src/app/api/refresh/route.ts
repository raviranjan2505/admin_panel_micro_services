// app/api/refresh/route.ts
import { NextResponse } from "next/server";
import axios from "axios";
import { parse } from "cookie";

export async function POST(request: Request) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = parse(cookieHeader);
    const refreshToken = cookies.refreshToken;

    console.log("Incoming refresh token:", refreshToken);

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, message: "Missing refresh token" },
        { status: 400 }
      );
    }

    //---------------------------
    // CALL BACKEND REFRESH API
    //---------------------------
    const res = await axios.post(
      `${process.env.API_URL}/v1/auth/refresh-token`,
      { refreshToken }
    );

    const { accessToken, refreshToken: newRefreshToken } = res.data;

    console.log("✔ NEW ACCESS TOKEN GENERATED", res);

    //---------------------------
    // SET COOKIES CORRECTLY
    //---------------------------
    const response = NextResponse.json({ success: true });

    const baseCookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite:
        process.env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
    };

   response.cookies.set("accessToken", accessToken, {
  httpOnly: true,
  path: "/",
  secure: false,   // 🚨 IMPORTANT FOR LOCALHOST
  sameSite: "lax", // 🚨 must be lax (none won't work without https)
  maxAge: 60 * 2
});

response.cookies.set("refreshToken", newRefreshToken, {
  httpOnly: true,
  path: "/",
  secure: false,    // 🚨 IMPORTANT
  sameSite: "lax",  // 🚨 IMPORTANT
  maxAge: 60 * 60 * 24 * 7
});

    return response;
  } catch (err: any) {
    console.error("Refresh failed:", err?.response?.data || err.message);

    return NextResponse.json(
      { success: false, message: "Refresh failed" },
      { status: 401 }
    );
  }
}
