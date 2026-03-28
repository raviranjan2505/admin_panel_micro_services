import axiosInstance from "../axiosInstance";

export type InventoryItem = {
  id: number;
  productId: string;
  stock: number;
  reserved: number;
  updatedAt: string;
};

export async function getInventory(): Promise<InventoryItem[]> {
  try {
    const res = await axiosInstance.get("/v1/inventory");
    if (!res.data?.success) return [];
    return Array.isArray(res.data?.data) ? (res.data.data as InventoryItem[]) : [];
  } catch (err) {
    console.error("getInventory failed:", err);
    return [];
  }
}

export async function getInventoryByProduct(productId: string | number): Promise<InventoryItem | null> {
  try {
    const res = await axiosInstance.get(`/v1/inventory/${encodeURIComponent(String(productId))}`);
    if (!res.data?.success) return null;
    return (res.data.data as InventoryItem) ?? null;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { status?: number } };
    if (maybeAxios?.response?.status === 404) return null;
    console.error("getInventoryByProduct failed:", err);
    return null;
  }
}

export async function updateInventoryStock(productId: string | number, stock: number) {
  const normalizedStock = Number(stock);
  if (!Number.isFinite(normalizedStock) || normalizedStock < 0) {
    return { success: false, message: "Invalid stock value" };
  }

  try {
    const res = await axiosInstance.post("/v1/inventory/update", {
      productId: String(productId),
      stock: normalizedStock,
    });
    return res.data;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
    return { success: false, message: maybeAxios?.response?.data?.message || maybeAxios?.message || "Stock update failed" };
  }
}

