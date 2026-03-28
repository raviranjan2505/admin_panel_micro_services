"use server";

import { cookies } from "next/headers";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

async function refreshTokensIfNeeded() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value ?? "";
  if (!refreshToken) return false;

  const res = await fetch(`${API_BASE_URL}/v1/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });

  if (!res.ok) return false;

  const data = await res.json();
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

async function fetchWithAccessCookie(path: string, init: RequestInit) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value ?? "";

  const headers = new Headers(init.headers);
  if (accessToken) headers.set("Cookie", `accessToken=${accessToken}`);

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (res.status !== 401) return res;

  const refreshed = await refreshTokensIfNeeded();
  if (!refreshed) return res;

  const updatedCookieStore = await cookies();
  const newAccessToken = updatedCookieStore.get("accessToken")?.value ?? "";
  const retryHeaders = new Headers(init.headers);
  if (newAccessToken) retryHeaders.set("Cookie", `accessToken=${newAccessToken}`);

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: retryHeaders,
    cache: "no-store",
  });
}

async function parseBackendError(res: Response) {
  const text = await res.text().catch(() => "");
  try {
    const json = JSON.parse(text);
    return json?.message || json?.error || text || `Request failed (${res.status})`;
  } catch {
    return text || `Request failed (${res.status})`;
  }
}

export async function createProductAction(formData: FormData) {
  const res = await fetchWithAccessCookie("/v1/products", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}

export async function updateProductAction(id: string | number, formData: FormData) {
  const res = await fetchWithAccessCookie(`/v1/products/${id}`, {
    method: "PUT",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}

export async function deleteProductAction(id: string | number) {
  const res = await fetchWithAccessCookie(`/v1/products/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}

