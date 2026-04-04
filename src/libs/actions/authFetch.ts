"use server";

import { cookies } from "next/headers";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");
type RefreshedTokens = {
  accessToken: string;
  refreshToken: string;
};

let refreshingPromise: Promise<RefreshedTokens | null> | null = null;

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

async function buildCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ");
}

async function refreshTokensIfNeeded() {
  if (!refreshingPromise) {
    refreshingPromise = (async () => {
      const cookieStore = await cookies();
      const refreshToken = cookieStore.get("refreshToken")?.value ?? "";
      if (!refreshToken) return null;

      const cookieHeader = await buildCookieHeader();
      const res = await fetch(`${API_BASE_URL}/v1/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(cookieHeader ? { cookie: cookieHeader } : {}),
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
        credentials: "include",
      });

      if (!res.ok) return null;

      const data = await res.json().catch(() => null);
      const accessToken = data?.accessToken;
      const newRefreshToken = data?.refreshToken;
      if (!accessToken || !newRefreshToken) return null;

      cookieStore.set("accessToken", accessToken, {
        ...getCookieOptions(),
        maxAge: 60 * 2,
      });

      cookieStore.set("refreshToken", newRefreshToken, {
        ...getCookieOptions(),
        maxAge: 60 * 60 * 24 * 7,
      });

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    })().finally(() => {
      refreshingPromise = null;
    });
  }

  return refreshingPromise;
}

export async function fetchWithAdminAuth(path: string, init: RequestInit = {}) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value ?? "";
  const cookieHeader = await buildCookieHeader();

  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  const outgoingHeaders = new Headers(init.headers);
  if (cookieHeader) {
    outgoingHeaders.set("cookie", cookieHeader);
  }
  if (accessToken) {
    outgoingHeaders.set("authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(url, {
    ...init,
    headers: outgoingHeaders,
    credentials: "include",
    cache: "no-store",
  });

  if (response.status !== 401 && response.status !== 403) {
    return response;
  }

  const refreshed = await refreshTokensIfNeeded();
  if (!refreshed) {
    return response;
  }

  const retryCookieHeader = await buildCookieHeader();
  const retryHeaders = new Headers(init.headers);
  if (retryCookieHeader) {
    retryHeaders.set("cookie", retryCookieHeader);
  }
  retryHeaders.set("authorization", `Bearer ${refreshed.accessToken}`);

  return fetch(url, {
    ...init,
    headers: retryHeaders,
    credentials: "include",
    cache: "no-store",
  });
}
