import { CategoryType } from "../types";
import axiosInstance from "../axiosInstance";
import { pickMediaUrl, resolveMediaUrl } from "@/utils/media";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

// Simple in-memory cache for categories
let categoriesCache: CategoryType[] | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
let isFetching = false;

function invalidateCategoriesCache() {
  categoriesCache = null;
  cacheTimestamp = null;
}

function normalizeCategoryTree(category: CategoryType): CategoryType {
  const anyCategory = category as unknown as Record<string, unknown>;
  const rawImage = pickMediaUrl(
    anyCategory.image,
    anyCategory.imgUrl,
    anyCategory.imageUrl,
    anyCategory.imgName
  );

  return {
    ...category,
    image: resolveMediaUrl(rawImage) ?? rawImage ?? "",
    subcategories: Array.isArray(category.subcategories)
      ? category.subcategories.map(normalizeCategoryTree)
      : category.subcategories,
  };
}

export const getCategories = async (): Promise<CategoryType[]> => {
  const now = Date.now();

  // Return cached data if it's still fresh
  if (categoriesCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
    return categoriesCache;
  }

  // Prevent multiple simultaneous fetches
  if (isFetching) {
    // Wait for the ongoing fetch to complete
    while (isFetching) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    // Return the now-cached data
    return categoriesCache || [];
  }

  isFetching = true;

  try {
    const res = await fetch(`${API_BASE_URL}/v1/categories`, {
      cache: 'force-cache'
    });

    if (!res.ok) {
      isFetching = false;
      return [];
    }

    const data = await res.json();
    console.log(data, "response from get categories backend");

    if (!data.success) {
      isFetching = false;
      return [];
    }

    // Normalize image URLs + update cache
    categoriesCache = (Array.isArray(data.data) ? data.data : []).map(normalizeCategoryTree);
    cacheTimestamp = now;

    isFetching = false;

    return categoriesCache;
  } catch (err) {
    console.error(err);
    isFetching = false;
    return [];
  }
};

export type CategoryPageResponse = {
  items: CategoryType[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export const getCategoriesPage = async (
  page: number = 1,
  pageSize: number = 20
): Promise<CategoryPageResponse | null> => {
  try {
    const url = new URL(`${API_BASE_URL}/v1/categories`);
    url.searchParams.set("page", String(page));
    url.searchParams.set("pageSize", String(pageSize));

    const res = await fetch(url.toString(), {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data?.success || !data?.data) return null;

    const payload = data.data;
    const items = Array.isArray(payload.items) ? payload.items : [];

    return {
      items: items.map(normalizeCategoryTree),
      pageNumber: Number(payload.pageNumber ?? page),
      pageSize: Number(payload.pageSize ?? pageSize),
      totalCount: Number(payload.totalCount ?? payload.total ?? 0),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    };
  } catch (error) {
    console.error("getCategoriesPage error:", error);
    return null;
  }
};





export async function createCategoriesAction(categoryData: FormData) {
  try {
    const response = await axiosInstance.post(`/v1/categories`, categoryData);

    if (response.data?.success) invalidateCategoriesCache();

    return {
      success: response.data?.success,
      message: response.data?.message || "Categories created successfully!",
    };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } }; message?: string };
    console.log("Error:", err?.message);

    return {
      success: false,
      message: err?.response?.data?.message || err?.message || "Category creation failed!",
    };
  }
}

export async function getCategoryById(id: string | number) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/categories/${id}`, {
      cache: 'no-store'
    });

    if (!res.ok) {
      return { success: false, data: null, message: "Category not found" };
    }

    const data = await res.json();
    console.log(data, "response");

    if (!data?.success) {
      return { success: false, data: null, message: "Category not found" };
    }

    return { success: true, data: normalizeCategoryTree(data.data as CategoryType) };
  } catch (error: unknown) {
    const err = error as { message?: string };
    console.log("Error: ", err?.message);
    return {
      success: false,
      data: null,
      message: err?.message || "Failed to get category",
    };
  }
}


// Add this in your same file with other category actions

export async function updateCategory(id: string | number, formData: FormData) {
  try {
    const response = await axiosInstance.put(`/v1/categories/${id}`, formData);

    if (response.data?.success) invalidateCategoriesCache();

    return {
      success: response.data?.success,
      message: response.data?.message || "Category updated successfully!",
    };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } }; message?: string };
    console.log("Error:", err?.message);

    return {
      success: false,
      message: err?.response?.data?.message || err?.message || "Category update failed!",
    };
  }
}


export const deleteCategory = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/categories/${id}`);

    if (!res.data?.success) {
      return { success: false, message: res.data?.message || "Failed to delete category" };
    }

    invalidateCategoriesCache();

    return { success: true, message: res.data?.message || "Category deleted successfully" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } }; message?: string };
    console.log(err?.message);
    return {
      success: false,
      message: err?.response?.data?.message || err?.message || "Server Error"
    };
  }
};
