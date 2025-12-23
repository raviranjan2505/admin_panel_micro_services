
import axiosInstance from "../axiosInstance";
import {
  ProductType,
  ProductDetailsApiResponse,
} from "../types";

export const getAllProducts = async (): Promise<ProductType[] | []> => {
  try {
    const res = await axiosInstance.get("/v1/products/allproducts");

    if (!res.data.success) return [];
    return res.data.data; // expecting array
  } catch (error) {
    console.log("[GET_PRODUCTS_ERROR]", error);
    return [];
  }
};

export const getProductById = async (
  id: string | number
): Promise<ProductType | null> => {
  try {
    const res = await axiosInstance.get<ProductDetailsApiResponse>(
      `/v1/products/productId/${id}`
    );

    if (!res.data.success) return null;
    return res.data.data;
  } catch (error: any) {
    console.error("[GET_PRODUCT_ID_ERROR]", error?.response?.data || error.message);
    return null;
  }
};

export const createProduct = async (productData: FormData) => {
  try {
    const res = await axiosInstance.post("/v1/products", productData); 
    return res.data;
  } catch (error: any) {
    console.log("[CREATE_PRODUCT_ERROR]", error.response?.data || error);
    throw new Error(error.response?.data?.message || "Product creation failed");
  }
};

export const updateProduct = async (id: string | number, updateData: FormData) => {
  try {
    const res = await axiosInstance.put(`/v1/products/${id}`, updateData);
    return res.data;
  } catch (error: any) {
    console.log("[UPDATE_PRODUCT_ERROR]", error.response?.data || error);
    throw new Error(error.response?.data?.message || "Product update failed");
  }
};


export const deleteProduct = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/products/${id}`);
    return res.data;
  } catch (error: any) {
    console.log("[DELETE_PRODUCT_ERROR]", error.response?.data || error);
    throw new Error(error.response?.data?.message || "Product delete failed");
  }
};
