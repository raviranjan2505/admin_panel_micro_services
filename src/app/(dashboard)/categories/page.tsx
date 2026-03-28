"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2, Layers, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import { deleteCategory, getCategories } from "@/libs/actions/categories.action";
import { CategoryType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const Categories = () => {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    getCategories()
      .then(data => setCategories(data))
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load categories. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredCategories = categories.filter(cat =>
    cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.slug?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    const ok = confirm("Delete this category?");
    if (!ok) return;

    setDeletingId(id);
    try {
      const res = await deleteCategory(id);
      if (res?.success) {
        setCategories(prev => prev.filter(c => c.id !== id));
        toast.success("Category deleted successfully.");
        return;
      }
      toast.error(res?.message || "We could not delete the category. Please try again.");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "We could not delete the category. Please try again."));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Categories</h1>
            <p className="text-gray-600">Manage product categories</p>
          </div>
          <button
            onClick={() => navigateWithLoader("/categories/add-new-category", "Opening category form...")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories by name..."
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

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredCategories.map((category) => (
          <div key={category.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden group">
            {/* Category Image */}
            <div className="relative h-40 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center overflow-hidden">
              {category.image ? (
                <img
                  src={category.image || "/file.svg"}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              ) : (
                <Layers className="w-16 h-16 text-gray-300" />
              )}
            
            </div>

            {/* Category Info */}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{category.name}</h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{category.slug ? `Slug: ${category.slug}` : "No slug available"}</p>

              {/* Stats */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                <div className="text-center">
                  <p className="text-xs text-gray-500 mb-1">Products</p>
                  <p className="text-lg font-bold text-gray-900">0</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Active
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => navigateWithLoader(`/categories/${category.id}`, "Opening category details...")}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors font-medium text-sm"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  disabled={deletingId === category.id}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 disabled:opacity-60 disabled:cursor-not-allowed text-red-600 rounded-lg transition-colors font-medium text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  {deletingId === category.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCategories.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="p-4 bg-gray-100 rounded-full">
              <FolderOpen className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No categories found</h3>
            <p className="text-gray-600 text-center">
              {searchTerm ? "Try adjusting your search" : "Create your first category to get started"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => navigateWithLoader("/categories/add-new-category", "Opening category form...")}
                className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                <Plus className="inline w-4 h-4 mr-2" />
                Create First Category
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stats Footer */}
      {filteredCategories.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <p>Showing <span className="font-medium text-gray-900">{filteredCategories.length}</span> of <span className="font-medium text-gray-900">{categories.length}</span> categories</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
