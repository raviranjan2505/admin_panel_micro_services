"use client"

import { useEffect, useMemo, useState } from "react";
import { Search, Filter, Download, Mail, Phone, ShoppingBag, Users } from "lucide-react";
import { toast } from "sonner";

import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { getAllCustomer } from "@/libs/actions/users.actions";
import { CustomerType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";

const DEFAULT_PAGE_SIZE = 20;

export default function CustomersPage() {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<CustomerType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    getAllCustomer()
      .then((data) => setCustomers(data))
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load customers. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) =>
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customers, searchTerm]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filteredCustomers.length / pageSize)), [filteredCustomers.length, pageSize]);

  const paginatedCustomers = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, page, pageSize, totalPages]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="mb-2 text-4xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600">Manage and view all customers</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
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
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Customer</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Email</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Phone</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Orders</th>
                <th className="px-6 py-4 text-right font-semibold text-gray-900">Total Spent</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {paginatedCustomers.length > 0 ? (
                paginatedCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-sm font-semibold text-white">
                          {customer.email?.charAt(0).toUpperCase() || "C"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{customer.email || "N/A"}</p>
                          <p className="text-xs text-gray-500">ID: {customer.id?.toString().slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4 text-gray-400" />
                        {customer.email || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="h-4 w-4 text-gray-400" />
                        {customer.role || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 font-medium text-gray-900">
                        <ShoppingBag className="h-4 w-4 text-gray-400" />
                        0
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="font-semibold text-gray-900">$0.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          customer.role === "ADMIN"
                            ? "bg-green-100 text-green-700"
                            : customer.role === "SELLER"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {customer.role}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-12 w-12 text-gray-300" />
                      <p className="text-lg font-medium">No customers found</p>
                      <p className="text-sm">Try adjusting your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length > 0 && (
          <PaginationControls
            page={Math.min(page, totalPages)}
            pageSize={pageSize}
            totalCount={filteredCustomers.length}
            totalPages={totalPages}
            currentCount={paginatedCustomers.length}
            itemLabel="customers"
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
