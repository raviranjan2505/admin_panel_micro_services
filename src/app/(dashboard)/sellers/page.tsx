
"use client"
import { useEffect, useState } from "react";
import { Search, Filter, Download, Eye, Trash2, Mail, Phone, TrendingUp, CheckCircle, Users } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/custom-ui/Loader";
import { getAllSeller } from "@/libs/actions/users.actions";
import { CustomerType } from "@/libs/types";
import { getErrorMessage } from "@/utils/errorMessage";
import { useNavigationLoader } from "@/hooks/useNavigationLoader";

export default function SellerPage() {
  const { navigateWithLoader } = useNavigationLoader();
  const [loading, setLoading] = useState(true);
  const [sellers, setSellers] = useState<CustomerType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getAllSeller()
      .then((data) => setSellers(data))
      .catch((error) => {
        toast.error(getErrorMessage(error, "We could not load sellers. Please refresh and try again."));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredSellers = sellers.filter(seller =>
    seller.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    seller.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Sellers</h1>
          <p className="text-gray-600">Manage seller accounts and verify stores</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by seller name or email..."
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

      {/* Sellers Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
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
              {filteredSellers.length > 0 ? (
                filteredSellers.map((seller) => (
                  <tr key={seller.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                          {seller.email?.charAt(0).toUpperCase() || 'S'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{seller.email || 'N/A'}</p>
                          <p className="text-xs text-gray-500">ID: {seller.id?.toString().slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        {seller.email || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {seller.role || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 text-gray-900 font-semibold">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        $0.00
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                          seller.role === 'SELLER'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          <CheckCircle className="w-3 h-3" />
                          {seller.role === 'SELLER' ? 'Seller' : 'Admin'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        seller.role === 'ADMIN' ? 'bg-green-100 text-green-700' :
                        seller.role === 'SELLER' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {seller.role || 'SELLER'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigateWithLoader(`/sellers/${seller.id}`, "Opening seller details...")}
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                        >
                          <Eye className="w-4 h-4" />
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
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-12 h-12 text-gray-300" />
                      <p className="text-lg font-medium">No sellers found</p>
                      <p className="text-sm">Try adjusting your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filteredSellers.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-600">
            <p>Showing <span className="font-medium">{filteredSellers.length}</span> of <span className="font-medium">{sellers.length}</span> sellers</p>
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
