import axiosInstance from "../axiosInstance";
import { OrderType } from "../types";

export type OrdersPageResponse = {
  items: OrderType[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export const getOrdersPage = async (
  page: number = 1,
  pageSize: number = 20
): Promise<OrdersPageResponse | null> => {
  try {
    const res = await axiosInstance.get("/v1/order", {
      params: { page, pageSize },
    });

    if (!res.data?.success) return null;

    const payload = res.data?.data;
    if (!payload) return null;

    const items = Array.isArray(payload.items) ? payload.items : [];

    return {
      items,
      page: Number(payload.page ?? page),
      pageSize: Number(payload.pageSize ?? pageSize),
      total: Number(payload.total ?? payload.totalCount ?? 0),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    };
  } catch (error) {
    console.log("[GET_ORDERS_ERROR]", error);
    return null;
  }
};

export const getOrderById = async (id: string | number): Promise<OrderType | null> => {
  try {
    const res = await axiosInstance.get(`/v1/order/${id}`);

    if (!res.data.success) return null;
    return res.data.data;
  } catch (error) {
    console.log("[GET_ORDER_BY_ID_ERROR]", error);
    return null;
  }
};

export const updateOrderStatus = async (
  id: string | number,
  status: string
): Promise<boolean> => {
  try {
    const res = await axiosInstance.put(`/v1/order/${id}/status`, { status });

    return res.data.success;
  } catch (error) {
    console.log("[UPDATE_ORDER_STATUS_ERROR]", error);
    return false;
  }
};
