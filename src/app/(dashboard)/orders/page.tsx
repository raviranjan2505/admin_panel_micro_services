"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Filter, Download, Eye, Printer, Package, Calendar } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { getOrdersPage } from "@/libs/actions/orders.actions";
import { OrderType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

const DEFAULT_PAGE_SIZE = 20;

export default function OrdersPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const isFirstLoadRef = useRef(true);

  const loadOrders = useCallback(async (targetPage: number, targetPageSize: number, isInitialLoad = false) => {
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setPageLoading(true);
    }

    try {
      const data = await getOrdersPage(targetPage, targetPageSize);
      if (!data) {
        toast.error("We could not load orders. Please refresh and try again.");
        return;
      }

      setOrders(data.items);
      setPage(data.page);
      setPageSize(data.pageSize);
      setTotalCount(data.total);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not load orders. Please refresh and try again."));
    } finally {
      setLoading(false);
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    const isInitialLoad = isFirstLoadRef.current;
    isFirstLoadRef.current = false;
    void loadOrders(page, pageSize, isInitialLoad);
  }, [loadOrders, page, pageSize]);

  const filteredOrders = orders.filter((order) =>
    order.id?.toString().includes(searchTerm) ||
    order.userId?.toString().includes(searchTerm) ||
    order.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.paymentId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="mb-2 text-4xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600">Track and manage all orders with paged loading.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders on this page..."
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
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Order ID</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Customer</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Date</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Amount</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">#{order.id}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{order.userId ? `User #${order.userId}` : "N/A"}</p>
                        <p className="text-xs text-gray-500">{order.paymentId || "No payment id"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">${order.totalAmount?.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          order.status === "FULFILLED"
                            ? "bg-green-100 text-green-700"
                            : order.status === "PAID"
                              ? "bg-blue-100 text-blue-700"
                              : order.status === "PENDING"
                                ? "bg-yellow-100 text-yellow-700"
                                : order.status === "CANCELLED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.status || "PENDING"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigateWithLoader(`/orders/${order.id}`, "Opening order details...")}
                          className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Package className="h-12 w-12 text-gray-300" />
                      <p className="text-lg font-medium">No orders found on this page</p>
                      <p className="text-sm">Try adjusting your search or opening another page.</p>
                    </div>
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
          currentCount={filteredOrders.length}
          itemLabel="orders"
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
