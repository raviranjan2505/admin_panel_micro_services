"use server";

import { cookies } from "next/headers";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");

async function refreshTokens(): Promise<boolean> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value ?? "";
  if (!refreshToken) return false;

  const res = await fetch(`${API_BASE_URL}/v1/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });

  if (!res.ok) return false;

  const data = await res.json().catch(() => null);
  const accessToken = data?.accessToken;
  const newRefreshToken = data?.refreshToken;
  if (!accessToken || !newRefreshToken) return false;

  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 2,
  });

  cookieStore.set("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return true;
}

export async function fetchWithAdminAuth(path: string, init: RequestInit) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value ?? "";

  const headers = new Headers(init.headers);
  if (accessToken) headers.set("Cookie", `accessToken=${accessToken}`);

  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, { ...init, headers, cache: "no-store" });

  if (res.status !== 401) return res;

  const refreshed = await refreshTokens();
  if (!refreshed) return res;

  const updatedCookieStore = await cookies();
  const newAccessToken = updatedCookieStore.get("accessToken")?.value ?? "";
  const retryHeaders = new Headers(init.headers);
  if (newAccessToken) retryHeaders.set("Cookie", `accessToken=${newAccessToken}`);

  return fetch(url, { ...init, headers: retryHeaders, cache: "no-store" });
}

