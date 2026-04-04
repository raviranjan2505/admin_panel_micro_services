import axiosInstance from "../axiosInstance";
import { BannerType } from "../types";
import { pickMediaUrl, resolveMediaUrl } from "@/utils/media";

function normalizeBanner(banner: BannerType): BannerType {
  const anyBanner = banner as unknown as Record<string, unknown>;
  const rawImage =
    pickMediaUrl(
      banner.image,
      anyBanner.imgUrl,
      anyBanner.imageUrl,
      anyBanner.imgName,
      anyBanner.bannerImage
    ) || null;

  return {
    ...banner,
    image: resolveMediaUrl(rawImage) ?? rawImage ?? null,
    category: banner.category
      ? {
          ...banner.category,
          image:
            resolveMediaUrl(
              pickMediaUrl(
                (banner.category as unknown as Record<string, unknown>).image,
                (banner.category as unknown as Record<string, unknown>).imgUrl,
                (banner.category as unknown as Record<string, unknown>).imageUrl
              )
            ) ?? banner.category.image,
        }
      : banner.category,
  };
}

export type BannerPageResponse = {
  items: BannerType[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export const getBannersPage = async (
  page: number = 1,
  pageSize: number = 10
): Promise<BannerPageResponse | null> => {
  try {
    const res = await axiosInstance.get("/v1/banners", {
      params: { page, pageSize },
    });

    if (!res.data?.success) return null;

    const payload = res.data?.data;
    if (!payload) return null;

    const items = Array.isArray(payload.items) ? payload.items : [];

    return {
      items: items.map(normalizeBanner),
      pageNumber: Number(payload.pageNumber ?? page),
      pageSize: Number(payload.pageSize ?? pageSize),
      totalCount: Number(payload.totalCount ?? payload.total ?? 0),
      totalPages: Math.max(1, Number(payload.totalPages ?? 1)),
    };
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const getBanners = async (): Promise<BannerType[]> => {
  try {
    const res = await axiosInstance.get("/v1/banners");

    if (!res.data.success) return [];
    const data = Array.isArray(res.data.data) ? (res.data.data as BannerType[]) : [];
    return data.map(normalizeBanner);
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

    return { success: true, data: normalizeBanner(res.data.data as BannerType) };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      data: null,
      message: err?.response?.data?.message || "Server error",
    };
  }
};

export const createBanner = async (formData: FormData) => {
  try {
    const res = await axiosInstance.post("/v1/banners", formData);

    return res.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      message: err?.response?.data?.message || "Failed to create banner",
    };
  }
};

export const updateBanner = async (id: string, formData: FormData) => {
  try {
    const res = await axiosInstance.put(`/v1/banners/${id}`, formData);

    return res.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      message: err?.response?.data?.message || "Update failed",
    };
  }
};

export const deleteBanner = async (id: string | number) => {
  try {
    const res = await axiosInstance.delete(`/v1/banners/${id}`);

    return res.data;
  } catch {
    return {
      success: false,
      message: "Failed to delete banner",
    };
  }
};
