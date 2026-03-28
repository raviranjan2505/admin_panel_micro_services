import axiosInstance from "../axiosInstance";

export type Shipment = {
  id: number;
  orderId: number;
  userId: number;
  status: string;
  courier: string;
  trackingNumber?: string | null;
  estimatedDelivery?: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function getShipmentByOrderId(orderId: string | number): Promise<Shipment | null> {
  try {
    const res = await axiosInstance.get(`/v1/shipping/order/${encodeURIComponent(String(orderId))}`);
    if (!res.data?.success) return null;
    return (res.data.data as Shipment) ?? null;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { status?: number } };
    if (maybeAxios?.response?.status === 404) return null;
    console.error("getShipmentByOrderId failed:", err);
    return null;
  }
}

export async function listShipments(): Promise<Shipment[]> {
  try {
    const res = await axiosInstance.get("/v1/shipping");
    if (!res.data?.success) return [];
    return Array.isArray(res.data?.data) ? (res.data.data as Shipment[]) : [];
  } catch (err) {
    console.error("listShipments failed:", err);
    return [];
  }
}

export async function createShipment(orderId: string | number, courier: string) {
  try {
    const res = await axiosInstance.post("/v1/shipping", {
      orderId: Number(orderId),
      courier: String(courier || "").trim() || "Default",
    });
    return res.data;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
    return { success: false, message: maybeAxios?.response?.data?.message || maybeAxios?.message || "Shipment creation failed" };
  }
}

export async function createShipmentForUser(orderId: string | number, userId: string | number, courier: string) {
  try {
    const res = await axiosInstance.post("/v1/shipping", {
      orderId: Number(orderId),
      userId: Number(userId),
      courier: String(courier || "").trim() || "Default",
    });
    return res.data;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
    return { success: false, message: maybeAxios?.response?.data?.message || maybeAxios?.message || "Shipment creation failed" };
  }
}

export async function updateShipmentStatus(shipmentId: string | number, status: string) {
  try {
    const res = await axiosInstance.patch(`/v1/shipping/${encodeURIComponent(String(shipmentId))}/status`, {
      status,
    });
    return res.data;
  } catch (err: unknown) {
    const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
    return { success: false, message: maybeAxios?.response?.data?.message || maybeAxios?.message || "Shipment status update failed" };
  }
}
