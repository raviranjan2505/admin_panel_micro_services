// src/libs/actions/coupon.actions.ts
import axiosInstance from "../axiosInstance";
import { CouponType } from "../types";

// Get all coupons
export const getAllCoupons = async (): Promise<CouponType[]> => {
  try {
    const res = await axiosInstance.get("/v1/coupons");
    return res.data.data || [];
  } catch (error) {
    console.error("[GET_COUPONS_ERROR]", error);
    return [];
  }
};



// Create coupon
export const createCoupon = async (payload: any) => {
  try {
    const res = await axiosInstance.post("/v1/coupons", payload);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || "Failed to create coupon",
    };
  }
};

// Update coupon
export const updateCoupon = async (id: string, payload: any) => {
  try {
    const res = await axiosInstance.put(`/v1/coupons/${id}`, payload);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || "Failed to update coupon",
    };
  }
};

// Delete coupon
export const deleteCoupon = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/coupons/${id}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || "Failed to delete coupon",
    };
  }
};
