import { API_BASE_URL } from "@/utils/api";

export async function logoutRequest() {
  const response = await fetch(`${API_BASE_URL}/v1/auth/logout`, {
    method: "POST",
    cache: "no-store",
    credentials: "include",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Logout failed");
  }

  return data;
}
