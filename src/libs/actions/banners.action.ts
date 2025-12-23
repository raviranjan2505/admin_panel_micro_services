import axiosInstance from "../axiosInstance";
import { BannerType } from "../types";

export const getBanners = async (): Promise<BannerType[]> => {
  try {
    const res = await axiosInstance.get("/v1/banners");

    if (!res.data.success) return [];
    return res.data.data;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const getBannerById = async (id: string | number) => {
  try {
    const res = await axiosInstance.get(`/v1/banners/${id}`);

    if (!res.data.success)
      return { success: false, data: null, message: "Banner not found" };

    return { success: true, data: res.data.data };
  } catch (error: any) {
    return {
      success: false,
      data: null,
      message: error?.response?.data?.message || "Server error",
    };
  }
};

export const createBanner = async (formData: FormData) => {
  try {
    const res = await axiosInstance.post("/v1/banners", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || "Failed to create banner",
    };
  }
};

export const updateBanner = async (id: string, formData: FormData) => {
  try {
    const res = await axiosInstance.put(`/v1/banners/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || "Update failed",
    };
  }
};

export const deleteBanner = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/banners/${id}`);

    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: "Failed to delete banner",
    };
  }
};
