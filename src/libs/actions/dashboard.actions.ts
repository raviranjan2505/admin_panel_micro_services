"use server";

import { fetchWithAdminAuth } from "@/libs/actions/authFetch";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

async function fetchJson(path: string, { auth = false }: { auth?: boolean } = {}) {
  const res = auth
    ? await fetchWithAdminAuth(path, { method: "GET", credentials: "include" })
    : await fetch(`${API_BASE_URL}${path}`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}

export type DashboardData = {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalSellers: number;
  totalProducts: number;
  conversionRate: number;
  revenueByMonth: Array<{ name: string; sales: number }>;
  recentOrders: Array<{
    id: number;
    deliveryName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }>;
  topProducts: Array<{
    productId: string;
    name: string;
    units: number;
    revenue: number;
  }>;
};

export async function getDashboardData(): Promise<DashboardData> {
  const [orderSummary, totalCustomersRes, totalSellersRes, products] =
    await Promise.allSettled([
      fetchJson("/v1/order/summary", { auth: true }),
      fetchJson("/v1/customer-seller/total-customers", { auth: true }),
      fetchJson("/v1/customer-seller/total-sellers", { auth: true }),
      fetchJson("/v1/products/allproducts"),
    ]);

  const orderData =
    orderSummary.status === "fulfilled" && orderSummary.value?.success
      ? orderSummary.value.data
      : null;

  const totalCustomers =
    totalCustomersRes.status === "fulfilled" && totalCustomersRes.value?.success
      ? Number(totalCustomersRes.value.total || 0)
      : 0;

  const totalSellers =
    totalSellersRes.status === "fulfilled" && totalSellersRes.value?.success
      ? Number(totalSellersRes.value.total || 0)
      : 0;

  const productList =
    products.status === "fulfilled" && products.value?.success && Array.isArray(products.value.data)
      ? products.value.data
      : [];

  const totalOrders = Number(orderData?.totalOrders || 0);
  const conversionRate =
    totalCustomers > 0 ? Number(((totalOrders / totalCustomers) * 100).toFixed(1)) : 0;

  return {
    totalRevenue: Number(orderData?.totalRevenue || 0),
    totalOrders,
    totalCustomers,
    totalSellers,
    totalProducts: Array.isArray(productList) ? productList.length : 0,
    conversionRate,
    revenueByMonth: Array.isArray(orderData?.revenueByMonth)
      ? orderData.revenueByMonth
      : [],
    recentOrders: Array.isArray(orderData?.recentOrders)
      ? orderData.recentOrders
      : [],
    topProducts: Array.isArray(orderData?.topProducts)
      ? orderData.topProducts
      : [],
  };
}
