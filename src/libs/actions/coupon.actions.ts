// src/libs/actions/coupon.actions.ts
import axiosInstance from "../axiosInstance";
import { CouponType } from "../types";

// Get all coupons
export const getAllCoupons = async (): Promise<CouponType[]> => {
  try {
    const res = await axiosInstance.get("v1/coupons");
    return res.data.data || [];
  } catch (error) {
    console.error("[GET_COUPONS_ERROR]", error);
    return [];
  }
};



// Create coupon
export const createCoupon = async (payload: any) => {
  return await axiosInstance.post("v1/coupons", payload);
};

// Update coupon
export const updateCoupon = async (id: string, payload: any) => {
  return await axiosInstance.put(`v1/coupons/${id}`, payload);
};

// Delete coupon
export const deleteCoupon = async (id: string | number) => {
  return await axiosInstance.delete(`v1/coupons/${id}`);
};
