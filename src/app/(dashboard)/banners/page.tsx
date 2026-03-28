"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2, Image as ImageIcon, Calendar } from "lucide-react";
import { toast } from "sonner";
import { deleteBanner, getBanners } from "@/libs/actions/banners.action";
import { BannerType } from "@/libs/types";
import Loader from "@/components/custom-ui/Loader";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

export default function BannersPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<BannerType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    getBanners()
      .then(setBanners)
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load banners. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    const ok = confirm("Delete this banner?");
    if (!ok) return;

    setDeletingId(id);
    try {
      const res = await deleteBanner(id);
      if (res?.success) {
        setBanners(prev => prev.filter(b => b.id !== id));
        toast.success("Banner deleted successfully.");
        return;
      }
      toast.error(res?.message || "We could not delete the banner. Please try again.");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "We could not delete the banner. Please try again."));
    } finally {
      setDeletingId(null);
    }
  };

  const filteredBanners = banners.filter(banner =>
    banner.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Banners</h1>
            <p className="text-gray-600">Create and manage promotional banners</p>
          </div>
          <button
            onClick={() => navigateWithLoader("/banners/add-new-banner", "Opening banner form...")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Create Banner
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search banners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredBanners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-lg transition-all overflow-hidden group">
            {/* Banner Image */}
            <div className="relative h-48 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center overflow-hidden">
              {typeof banner.image === "string" && banner.image.trim() && banner.image !== "null" && banner.image !== "undefined" ? (
                <img
                  src={banner.image}
                  alt={banner.title?.trim() || "Banner"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/file.svg";
                  }}
                />
              ) : (
                <ImageIcon className="w-16 h-16 text-gray-300" />
              )}
            </div>

            {/* Banner Info */}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{banner.title?.trim() || "Untitled banner"}</h3>
              
              {/* Description */}
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {banner.category?.name ? `Category: ${banner.category.name}` : "No description provided"}
              </p>

              {/* Meta Info */}
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">
                      {banner.createdAt ? new Date(banner.createdAt).toLocaleDateString() : "-"}
                    </span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    Active
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => navigateWithLoader(`/banners/${banner.id}`, "Opening banner details...")}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors font-medium text-sm"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(banner.id)}
                  disabled={deletingId === banner.id}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 disabled:opacity-60 disabled:cursor-not-allowed text-red-600 rounded-lg transition-colors font-medium text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  {deletingId === banner.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredBanners.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="p-4 bg-gray-100 rounded-full">
              <ImageIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No banners found</h3>
            <p className="text-gray-600 text-center">
              {searchTerm ? "Try adjusting your search" : "Create your first banner to get started"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => navigateWithLoader("/banners/add-new-banner", "Opening banner form...")}
                className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                <Plus className="inline w-4 h-4 mr-2" />
                Create First Banner
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stats Footer */}
      {filteredBanners.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <p>Showing <span className="font-medium text-gray-900">{filteredBanners.length}</span> of <span className="font-medium text-gray-900">{banners.length}</span> banners</p>
          </div>
        </div>
      )}
    </div>
  );
}
