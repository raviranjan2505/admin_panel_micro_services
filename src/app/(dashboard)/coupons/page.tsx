// src/app/coupons/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Filter, Download, Edit, Trash2, Percent, Ticket, Calendar } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import { getAllCoupons } from "@/libs/actions/coupon.actions";
import { CouponType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

export default function CouponPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<CouponType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getAllCoupons()
      .then(setCoupons)
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load coupons. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredCoupons = coupons.filter(coupon =>
    coupon.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Coupons</h1>
            <p className="text-gray-600">Manage promotional coupons and discount codes</p>
          </div>
          <button
            onClick={() => navigateWithLoader("/coupons/create-new-coupon", "Opening coupon form...")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Create Coupon
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by coupon code..."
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

      {/* Coupons Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Code</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Discount</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Valid Date</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Usage</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.length > 0 ? (
                filteredCoupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-purple-500" />
                        <span className="font-mono font-semibold text-gray-900">{coupon.code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium text-gray-900">
                        <Percent className="w-4 h-4 text-orange-500" />
                        {coupon.discount || 0}%
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-xs">
                          {coupon.endDate 
                            ? new Date(coupon.endDate).toLocaleDateString() 
                            : 'No expiry'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <p className="font-semibold text-gray-900">{coupon.usedCount || 0}</p>
                        <p className="text-xs text-gray-500">/ {coupon.maxUsage || 'Unlimited'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        coupon.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigateWithLoader(`/coupons/${coupon.id}`, "Opening coupon details...")}
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Ticket className="w-12 h-12 text-gray-300" />
                      <p className="text-lg font-medium">No coupons found</p>
                      <p className="text-sm">Try adjusting your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filteredCoupons.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-600">
            <p>Showing <span className="font-medium">{filteredCoupons.length}</span> of <span className="font-medium">{coupons.length}</span> coupons</p>
            <div className="flex gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-white transition-colors">← Previous</button>
              <button className="px-3 py-1 border border-gray-300 rounded bg-white transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
