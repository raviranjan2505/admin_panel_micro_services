"use client"

import { useEffect, useMemo, useState } from "react";
import { Search, Filter, Download, Eye, Trash2, Mail, Phone, TrendingUp, CheckCircle, Users } from "lucide-react";
import { toast } from "sonner";

import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { getAllSeller } from "@/libs/actions/users.actions";
import { CustomerType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const DEFAULT_PAGE_SIZE = 20;

export default function SellerPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [sellers, setSellers] = useState<CustomerType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    getAllSeller()
      .then((data) => setSellers(data))
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load sellers. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) =>
      seller.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sellers, searchTerm]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filteredSellers.length / pageSize)), [filteredSellers.length, pageSize]);

  const paginatedSellers = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredSellers.slice(start, start + pageSize);
  }, [filteredSellers, page, pageSize, totalPages]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="mb-2 text-4xl font-bold text-gray-900">Sellers</h1>
          <p className="text-gray-600">Manage seller accounts and verify stores</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by seller name or email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-900 placeholder-gray-500 transition-all focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50">
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50">
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Seller</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Email</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Phone</th>
                <th className="px-6 py-4 text-right font-semibold text-gray-900">Total Revenue</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Verification</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSellers.length > 0 ? (
                paginatedSellers.map((seller) => (
                  <tr key={seller.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-purple-600 text-sm font-semibold text-white">
                          {seller.email?.charAt(0).toUpperCase() || "S"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{seller.email || "N/A"}</p>
                          <p className="text-xs text-gray-500">ID: {seller.id?.toString().slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4 text-gray-400" />
                        {seller.email || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="h-4 w-4 text-gray-400" />
                        {seller.role || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 font-semibold text-gray-900">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        $0.00
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                            seller.role === "SELLER"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          <CheckCircle className="h-3 w-3" />
                          {seller.role === "SELLER" ? "Seller" : "Admin"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          seller.role === "ADMIN"
                            ? "bg-green-100 text-green-700"
                            : seller.role === "SELLER"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {seller.role || "SELLER"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigateWithLoader(`/sellers/${seller.id}`, "Opening seller details...")}
                          className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-12 w-12 text-gray-300" />
                      <p className="text-lg font-medium">No sellers found</p>
                      <p className="text-sm">Try adjusting your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredSellers.length > 0 && (
          <PaginationControls
            page={Math.min(page, totalPages)}
            pageSize={pageSize}
            totalCount={filteredSellers.length}
            totalPages={totalPages}
            currentCount={paginatedSellers.length}
            itemLabel="sellers"
            isLoading={loading}
            onPageChange={(nextPage) => setPage(nextPage)}
            onPageSizeChange={(nextPageSize) => {
              setPage(1);
              setPageSize(nextPageSize);
            }}
          />
        )}
      </div>
    </div>
  );
}
