"use server";

import { fetchWithAdminAuth } from "@/libs/actions/authFetch";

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
  const res = await fetchWithAdminAuth("/v1/products", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}

export async function updateProductAction(id: string | number, formData: FormData) {
  const res = await fetchWithAdminAuth(`/v1/products/${id}`, {
    method: "PUT",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}

export async function deleteProductAction(id: string | number) {
  const res = await fetchWithAdminAuth(`/v1/products/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error(await parseBackendError(res));
  }

  return res.json();
}
