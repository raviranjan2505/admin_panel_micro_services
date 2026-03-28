

import {
  ProductType,
  ProductDetailsApiResponse,
} from "../types";
import axiosInstance from "../axiosInstance";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export const getAllProducts = async (): Promise<ProductType[] | []> => {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/allproducts`, {
      cache: 'no-store'
    });

    if (!res.ok) return [];

    const data = await res.json();
    if (!data.success) return [];
    return data.data; // expecting array
  } catch (error) {
    console.log("[GET_PRODUCTS_ERROR]", error);
    return [];
  }
};

export const getProductById = async (
  id: string | number
): Promise<ProductType | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/productId/${id}`, {
      cache: 'no-store'
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data.success) return null;
    return data.data;
  } catch (error: any) {
    console.error("[GET_PRODUCT_ID_ERROR]", error?.message);
    return null;
  }
};

export const createProduct = async (productData: FormData) => {
  try {
    const res = await axiosInstance.post(`/v1/products`, productData);

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Product creation failed");
    }

    return res.data;
  } catch (error: any) {
    console.log("[CREATE_PRODUCT_ERROR]", error.message);
    throw new Error(error.response?.data?.message || error.message || "Product creation failed");
  }
};

export const updateProduct = async (id: string | number, updateData: FormData) => {
  try {
    const res = await axiosInstance.put(`/v1/products/${id}`, updateData);

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Product update failed");
    }

    return res.data;
  } catch (error: any) {
    console.log("[UPDATE_PRODUCT_ERROR]", error.message);
    throw new Error(error.response?.data?.message || error.message || "Product update failed");
  }
};


export const deleteProduct = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/products/${id}`);

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Product deletion failed");
    }

    return res.data;
  } catch (error: any) {
    console.log("[DELETE_PRODUCT_ERROR]", error.response?.data || error);
    throw new Error(error.response?.data?.message || error.message || "Product deletion failed");
  }
};
