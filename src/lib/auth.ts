export async function logoutRequest() {
  const response = await fetch("/api/logout", {
    method: "POST",
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Logout failed");
  }

  return data;
}
