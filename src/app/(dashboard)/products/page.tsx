"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { ProductType } from "@/libs/types";
import { deleteProduct, getProductsPage } from "@/libs/actions/product.actions";
import { getInventory, type InventoryItem } from "@/libs/actions/inventory.actions";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const DEFAULT_PAGE_SIZE = 20;

export default function ProductsPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [inventory, setInventory] = useState<Record<string, InventoryItem>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const isFirstLoadRef = useRef(true);

  const loadProducts = useCallback(async (targetPage: number, targetPageSize: number, isInitialLoad = false) => {
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setPageLoading(true);
    }

    try {
      const data = await getProductsPage(targetPage, targetPageSize);
      if (!data) {
        toast.error("We could not load products right now. Please refresh and try again.");
        return;
      }

      setProducts(data.items);
      setPage(data.pageNumber);
      setPageSize(data.pageSize);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not load products right now. Please refresh and try again."));
    } finally {
      setLoading(false);
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    const isInitialLoad = isFirstLoadRef.current;
    isFirstLoadRef.current = false;
    void loadProducts(page, pageSize, isInitialLoad);
  }, [loadProducts, page, pageSize]);

  useEffect(() => {
    (async () => {
      try {
        const inv = await getInventory();
        const map: Record<string, InventoryItem> = {};
        for (const item of inv) {
          map[String(item.productId)] = item;
        }
        setInventory(map);
      } catch {
        // Inventory enrichment is best-effort only.
      }
    })();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.productName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    const ok = confirm("Delete this product?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await deleteProduct(id);
      toast.success("Product deleted successfully.");

      const nextPage = page > 1 && products.length === 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await loadProducts(nextPage, pageSize);
      }

      setInventory((prev) => {
        const next = { ...prev };
        delete next[String(id)];
        return next;
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not delete the product. Please try again."));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600">Manage your product inventory page by page.</p>
          </div>
          <button
            onClick={() => navigateWithLoader("/products/new", "Opening product form...")}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 font-medium text-white transition-all hover:shadow-lg hover:shadow-blue-600/50"
          >
            <Plus className="h-5 w-5" />
            Add Product
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products on this page..."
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

      <div className={`overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm ${pageLoading ? "opacity-70" : ""}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Product Name</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Category</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Price</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Stock</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Slug</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const inv = inventory[String(product.id)];
                  const invStock = inv?.stock ?? null;
                  const invReserved = inv?.reserved ?? null;
                  const invAvailable =
                    invStock === null || invReserved === null ? null : Math.max(0, invStock - invReserved);

                  return (
                    <tr key={product.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-100 to-blue-50">
                            <Image
                              src={product.defaultImage || product.images?.[0]?.url || "/placeholder.png"}
                              alt={product.productName}
                              fill
                              sizes="40px"
                              className="rounded-lg object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{product.productName}</p>
                            <p className="text-xs text-gray-500">ID: {product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{product.category?.name || product.categoryId || "N/A"}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">${(product.dp || product.mrp || 0).toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                              (product.stockQuantity || 0) > 20
                                ? "bg-green-100 text-green-700"
                                : (product.stockQuantity || 0) > 5
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {product.stockQuantity || 0} units
                          </span>
                          {invAvailable !== null ? (
                            <p className="text-xs text-gray-500">
                              Inventory: {invAvailable} available ({invReserved} reserved)
                            </p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{product.productSlug || "-"}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigateWithLoader(`/products/${product.id}`, "Opening product details...")}
                            className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <p className="mb-2 text-lg font-medium text-gray-700">No products found on this page</p>
                    <p className="text-sm">Try adjusting your search or move to another page.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationControls
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          totalPages={totalPages}
          currentCount={filteredProducts.length}
          itemLabel="products"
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
