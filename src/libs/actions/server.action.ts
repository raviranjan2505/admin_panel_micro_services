"use server";

import { cookies } from "next/headers";
import { CustomerType,CouponType } from "@/libs/types";

const API = process.env.NEXT_PUBLIC_API_BASE_URL!;

export const getCustomerById = async (id: string | number) => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value ?? "";

    const res = await fetch(`${API}/v1/customer-seller/customer/${id}`, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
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
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value ?? "";

    const res = await fetch(`${API}/v1/customer-seller/seller/${id}`, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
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
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value ?? "";

    const res = await fetch(`${API}/v1/coupons/${id}`, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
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
