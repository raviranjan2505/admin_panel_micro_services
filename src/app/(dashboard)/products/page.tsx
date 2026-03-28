// src/components/products/Products.tsx
"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import { ProductType } from "@/libs/types";
import { deleteProduct, getAllProducts } from "@/libs/actions/product.actions";
import { getInventory, type InventoryItem } from "@/libs/actions/inventory.actions";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const Products = () => {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [inventory, setInventory] = useState<Record<string, InventoryItem>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getAllProducts();
        setProducts(data);

        // Best-effort: enrich stock view with inventory-service numbers (used by checkout).
        try {
          const inv = await getInventory();
          const map: Record<string, InventoryItem> = {};
          for (const it of inv) {
            map[String(it.productId)] = it;
          }
          setInventory(map);
        } catch {
          // ignore
        }
      } catch (error) {
        toast.error(getErrorMessage(error, "We could not load products right now. Please refresh and try again."));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredProducts = products.filter(product =>
    product.productName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    const ok = confirm("Delete this product?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      setInventory(prev => {
        const next = { ...prev };
        delete next[String(id)];
        return next;
      });
      toast.success("Product deleted successfully.");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "We could not delete the product. Please try again."));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Products</h1>
            <p className="text-gray-600">Manage your product inventory</p>
          </div>
          <button 
            onClick={() => navigateWithLoader("/products/new", "Opening product form...")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-blue-600/50 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products by name..."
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

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Product Name</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Category</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Price</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Stock</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Sales</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                          <img
                            src={product.defaultImage || product.images?.[0]?.url || '/placeholder.png'}
                            alt={product.productName}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{product.productName}</p>
                          <p className="text-xs text-gray-500">ID: {product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{product.categoryId || 'N/A'}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">${(product.dp || product.mrp || 0).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {(() => {
                        const inv = inventory[String(product.id)];
                        const invStock = inv?.stock ?? null;
                        const invReserved = inv?.reserved ?? null;
                        const invAvailable =
                          invStock === null || invReserved === null ? null : Math.max(0, invStock - invReserved);

                        return (
                          <div className="space-y-1">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              (product.stockQuantity || 0) > 20 ? 'bg-green-100 text-green-700' :
                              (product.stockQuantity || 0) > 5 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {product.stockQuantity || 0} units
                            </span>
                            {invAvailable !== null && (
                              <p className="text-xs text-gray-500">
                                Inventory: {invAvailable} available ({invReserved} reserved)
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium">0 sales</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => navigateWithLoader(`/products/${product.id}`, "Opening product details...")}
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          disabled={deletingId === product.id}
                          className="p-2 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <p className="text-lg font-medium mb-2">No products found</p>
                    <p className="text-sm">Try adjusting your search or create a new product</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filteredProducts.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-600">
            <p>Showing <span className="font-medium">{filteredProducts.length}</span> of <span className="font-medium">{products.length}</span> products</p>
            <div className="flex gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-white transition-colors">← Previous</button>
              <button className="px-3 py-1 border border-gray-300 rounded bg-white transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;

