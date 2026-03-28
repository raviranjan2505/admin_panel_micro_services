import { NextResponse } from "next/server";
import { parse } from "cookie";

function decodeJwtPayload(token: string) {
  const segments = token.split(".");
  if (segments.length < 2) {
    return null;
  }

  const payload = segments[1];
  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  const decodedPayload = `${normalized}${padding}`;

  try {
    const json = Buffer.from(decodedPayload, "base64").toString("utf-8");
    return JSON.parse(json);
  } catch (err) {
    console.error("Failed to decode JWT payload", err);
    return null;
  }
}

export async function GET(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = parse(cookieHeader);
  const accessToken = cookies.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "No access token available" },
      { status: 401 }
    );
  }

  const payload = decodeJwtPayload(accessToken);
  if (!payload) {
    return NextResponse.json(
      { success: false, message: "Invalid token" },
      { status: 401 }
    );
  }

  const data = {
    email: payload.email,
    role: payload.role,
    userId: payload.userId,
  };

  return NextResponse.json({ success: true, data });
}
