"use server";

import { fetchWithAdminAuth } from "@/libs/actions/authFetch";
import { CustomerType,CouponType } from "@/libs/types";

export const getCustomerById = async (id: string | number) => {
  try {
    const res = await fetchWithAdminAuth(`/v1/customer-seller/customer/${id}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json();

    if (!data.success) {
      return { success: false, data: null };
    }

    return {
      success: true,
      data: data.data as CustomerType,
    };
  } catch (error) {
    console.log("Error while fetching customer:", error);
    return { success: false, data: null };
  }
};

export const getSellerById = async (id: string | number) => {
  try {
    const res = await fetchWithAdminAuth(`/v1/customer-seller/seller/${id}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json();

    if (!data.success) {
      return { success: false, data: null };
    }

    return {
      success: true,
      data: data.data as CustomerType,
    };
  } catch (error) {
    console.log("Error while fetching customer:", error);
    return { success: false, data: null };
  }
};


// Get coupon by ID
export const getCouponById = async (id: string): Promise<CouponType | null> => {
  try {
    const res = await fetchWithAdminAuth(`/v1/coupons/${id}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await res.json();

    return data.data; 
  } catch (error) {
    console.error("[GET_COUPON_ERROR]", error);
    return null;
  }
};
