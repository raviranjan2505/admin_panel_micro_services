"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2, Image as ImageIcon, Calendar } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { deleteBanner, getBannersPage } from "@/libs/actions/banners.action";
import { BannerType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const DEFAULT_PAGE_SIZE = 12;

export default function BannersPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [banners, setBanners] = useState<BannerType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const isFirstLoadRef = useRef(true);

  const loadBanners = useCallback(async (targetPage: number, targetPageSize: number, isInitialLoad = false) => {
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setPageLoading(true);
    }

    try {
      const data = await getBannersPage(targetPage, targetPageSize);
      if (!data) {
        toast.error("We could not load banners. Please refresh and try again.");
        return;
      }

      setBanners(data.items);
      setPage(data.pageNumber);
      setPageSize(data.pageSize);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not load banners. Please refresh and try again."));
    } finally {
      setLoading(false);
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    const isInitialLoad = isFirstLoadRef.current;
    isFirstLoadRef.current = false;
    void loadBanners(page, pageSize, isInitialLoad);
  }, [loadBanners, page, pageSize]);

  const filteredBanners = banners.filter((banner) =>
    banner.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    banner.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    const ok = confirm("Delete this banner?");
    if (!ok) return;

    setDeletingId(id);
    try {
      const res = await deleteBanner(id);
      if (!res?.success) {
        toast.error(res?.message || "We could not delete the banner. Please try again.");
        return;
      }

      toast.success("Banner deleted successfully.");
      const nextPage = page > 1 && banners.length === 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await loadBanners(nextPage, pageSize);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not delete the banner. Please try again."));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-gray-900">Banners</h1>
            <p className="text-gray-600">Browse promotional banners with clean page-based loading.</p>
          </div>
          <button
            onClick={() => navigateWithLoader("/banners/add-new-banner", "Opening banner form...")}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Create Banner
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search banners on this page..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-900 placeholder-gray-500 transition-all focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50"
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      <div className={`rounded-lg border border-gray-200 bg-white p-6 shadow-sm ${pageLoading ? "opacity-70" : ""}`}>
        {filteredBanners.length > 0 ? (
          <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBanners.map((banner) => (
              <div
                key={banner.id}
                className="group overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all hover:shadow-lg"
              >
                <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
                  {typeof banner.image === "string" && banner.image.trim() ? (
                    <Image
                      src={banner.image}
                      alt={banner.title?.trim() || "Banner"}
                      fill
                      sizes="(max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <ImageIcon className="h-16 w-16 text-gray-300" />
                  )}
                </div>

                <div className="p-4">
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{banner.title?.trim() || "Untitled banner"}</h3>
                  <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                    {banner.category?.name ? `Category: ${banner.category.name}` : "No linked category"}
                  </p>

                  <div className="mb-4 space-y-3 border-b border-gray-100 pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {banner.createdAt ? new Date(banner.createdAt).toLocaleDateString() : "-"}
                        </span>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigateWithLoader(`/banners/${banner.id}`, "Opening banner details...")}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(banner.id)}
                      disabled={deletingId === banner.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" />
                      {deletingId === banner.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12">
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="rounded-full bg-gray-100 p-4">
                <ImageIcon className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">No banners found on this page</h3>
              <p className="text-center text-gray-600">
                {searchTerm ? "Try adjusting your search or open another page." : "Create your first banner to get started."}
              </p>
            </div>
          </div>
        )}

        <PaginationControls
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          totalPages={totalPages}
          currentCount={filteredBanners.length}
          itemLabel="banners"
          isLoading={pageLoading}
          onPageChange={(nextPage) => setPage(nextPage)}
          onPageSizeChange={(nextPageSize) => {
            setPage(1);
            setPageSize(nextPageSize);
          }}
        />
      </div>
    </div>
  );
}
