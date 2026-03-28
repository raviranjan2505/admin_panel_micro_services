// app/api/refresh/route.ts
import { NextResponse } from "next/server";
import axios from "axios";
import { parse } from "cookie";

function getBackendBaseUrl() {
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.API_URL ||
    "http://localhost:4000";
  return base.replace(/\/+$/, "");
}

export async function POST(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = parse(cookieHeader);
  const refreshToken = cookies.refreshToken;

  try {
    console.log("🔄 Attempting token refresh...");

    if (!refreshToken) {
      console.error("❌ No refresh token in cookies");
      return NextResponse.json(
        { success: false, message: "Missing refresh token in cookies" },
        { status: 400 }
      );
    }

    console.log("✓ Refresh token found, calling identity service...");

    //---------------------------
    // CALL BACKEND REFRESH API
    //---------------------------
    const res = await axios.post(
      `${getBackendBaseUrl()}/v1/auth/refresh-token`,
      { refreshToken },
      { timeout: 5000 } // 5 second timeout
    );

    const { accessToken, refreshToken: newRefreshToken } = res.data;

    if (!accessToken || !newRefreshToken) {
      console.error("❌ Invalid response from identity service:", res.data);
      return NextResponse.json(
        { success: false, message: "Invalid response from server" },
        { status: 500 }
      );
    }

    console.log("✅ NEW ACCESS TOKEN GENERATED");

    //---------------------------
    // SET COOKIES CORRECTLY
    //---------------------------
    const response = NextResponse.json({ success: true });

    response.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 2 // 2 minutes
    });

    response.cookies.set("refreshToken", newRefreshToken, {
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (err: any) {
    const errorMessage = err?.response?.data?.message || err?.message || "Unknown error";
    const statusCode = err?.response?.status || 500;
    
    console.error("❌ Token refresh failed:", {
      status: statusCode,
      message: errorMessage,
      refreshToken: refreshToken ? "present" : "missing",
      errorCode: err?.code,
    });

    // Return the actual error from identity service, not a generic 401
    return NextResponse.json(
      { 
        success: false, 
        message: errorMessage,
        detail: "Failed to refresh token. Please log in again."
      },
      { status: statusCode === 400 ? 401 : statusCode }
    );
  }
}
