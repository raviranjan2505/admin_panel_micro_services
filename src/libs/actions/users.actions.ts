
import axiosInstance from "../axiosInstance";
import { CustomerType } from "../types";

export const getAllCustomer = async (): Promise<CustomerType[]> => {
  try {
    const res = await axiosInstance.get("/v1/customer-seller/customers");
    if (!res.data.success) return [];
    return res.data.users;
  } catch (error) {
    console.log("Error while getting customers:", error);
    return [];
  }
};

export const updateCustomer = async (id: string | number, data: any) => {
  try {
    const formData = new FormData();
    if (typeof data.email !== "undefined") formData.append("email", data.email);
    if (typeof data.role !== "undefined") formData.append("role", data.role);
    if (typeof data.profilePicUrl !== "undefined") {
      formData.append("profilePicUrl", data.profilePicUrl);
    }
    if (data.image) {
      formData.append("image", data.image);
    }

    const res = await axiosInstance.put(
  `/v1/customer-seller/updateCustomer/${id}`,
  formData
);
    return res.data;
  } catch (error: any) {
    console.error("Update customer error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    throw error;
  }
};

export const deleteCustomer = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/customer-seller/deleteCustomer/${id}`);
    return res.data;
  } catch (error) {
    console.log("Error while deleting customer:", error);
    throw error;
  }
};

export const getAllSeller = async (): Promise<CustomerType[]> => {
  try {
    const res = await axiosInstance.get("/v1/customer-seller/sellers");
    if (!res.data.success) return [];
    return res.data.users;
  } catch (error) {
    console.log("Error while getting customers:", error);
    return [];
  }
};

export const updateSeller = async (id: string | number, data: any) => {
  try {
    const formData = new FormData();
    if (typeof data.email !== "undefined") formData.append("email", data.email);
    if (typeof data.role !== "undefined") formData.append("role", data.role);
    if (typeof data.profilePicUrl !== "undefined") {
      formData.append("profilePicUrl", data.profilePicUrl);
    }
    if (data.image) {
      formData.append("image", data.image);
    }

    const res = await axiosInstance.put(
  `/v1/customer-seller/updateSeller/${id}`,
  formData
);
    return res.data;
  } catch (error: any) {
    console.error("❌ Update customer error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    throw error;
  }
};

export const deleteSeller = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/customer-seller/deleteSeller/${id}`);
    return res.data;
  } catch (error) {
    console.log("Error while deleting customer:", error);
    throw error;
  }
};