

import {
  ProductType,
} from "../types";
import axiosInstance from "../axiosInstance";

export type ProductPageResponse = {
  items: ProductType[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export const getProductsPage = async (
  page: number = 1,
  pageSize: number = 20
): Promise<ProductPageResponse | null> => {
  try {
    const res = await axiosInstance.get("/v1/products/allproducts", {
      params: { page, pageSize },
    });

    if (!res.data?.success) return null;

    const payload = res.data?.data;
    if (!payload) return null;

    const items = Array.isArray(payload.items) ? payload.items : [];

    return {
      items,
      pageNumber: Number(payload.pageNumber ?? page),
      pageSize: Number(payload.pageSize ?? pageSize),
      totalCount: Number(payload.totalCount ?? payload.total ?? 0),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    };
  } catch (error) {
    console.log("[GET_PRODUCTS_ERROR]", error);
    return null;
  }
};

export const getProductById = async (
  id: string | number
): Promise<ProductType | null> => {
  try {
    const res = await axiosInstance.get(`/v1/products/productId/${id}`);

    if (!res.data?.success) return null;
    return res.data?.data ?? null;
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
