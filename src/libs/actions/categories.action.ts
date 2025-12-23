import axiosInstance from "../axiosInstance";
import { CategoryType } from "../types";

export const getCategories = async (): Promise<CategoryType[]> => {
  try {
    const res = await axiosInstance.get("/v1/categories");
    console.log(res,"response from get categories backend")
    if (!res.data.success) return [];

    // Keep hierarchy intact
    return res.data.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};





export async function createCategoriesAction(categoryData: FormData) {
  try {
    const response = await axiosInstance.post("/v1/categories", categoryData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return {
      success: response.data?.success,
      message: response.data?.message || "Categories created successfully!",
    };
  } catch (error: any) {
    console.log("Error:", error?.response?.data || error);

    return {
      success: false,
      message: error?.response?.data?.message || "Category creation failed!",
    };
  }
}

export async function getCategoryById(id: string | number) {
  try {
    const res = await axiosInstance.get(`/v1/categories/${id}`);
    console.log(res,"response")

    if (!res.data?.success) {
      return { success: false, data: null, message: "Category not found" };
    }

    return { success: true, data: res.data.data };
  } catch (error: any) {
    console.log("Error: ", error?.response?.data || error);
    return {
      success: false,
      data: null,
      message: error?.response?.data?.message || "Failed to get category",
    };
  }
}


// Add this in your same file with other category actions

export async function updateCategory(id: string | number, formData: FormData) {
  try {
    const response = await axiosInstance.put(`/v1/categories/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return {
      success: response.data?.success,
      message: response.data?.message || "Category updated successfully!",
    };
  } catch (error: any) {
    console.log("Error:", error?.response?.data || error);

    return {
      success: false,
      message: error?.response?.data?.message || "Category update failed!",
    };
  }
}


export const deleteCategory = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/categories/${id}`);

    if (!res.data.success) {
      return { success: false, message: res.data.message || "Failed to delete category" };
    }

    return { success: true, message: res.data.message || "Category deleted successfully" };
  } catch (error: any) {
    console.log(error?.response?.data || error);
    return {
      success: false,
      message: error?.response?.data?.message || "Server Error"
    };
  }
};
