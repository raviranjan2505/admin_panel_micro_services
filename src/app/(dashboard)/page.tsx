import SalesChart from "@/components/custom-ui/SalesChart";
import { getDashboardData } from "@/libs/actions/dashboard.actions";
import {
  CircleDollarSign,
  ShoppingBag,
  UserRound,
  TrendingUp,
  Package,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  const dashboardData = await getDashboardData().catch((error) => {
    console.error("Failed to load dashboard data:", error);
    return null;
  });

  if (!dashboardData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-900">
            Unable to load dashboard data right now.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Please sign out and sign back in or try again in a few moments.
          </p>
        </div>
      </div>
    );
  }

  const {
    totalRevenue,
    totalOrders,
    totalCustomers,
    conversionRate,
    revenueByMonth,
    recentOrders,
    topProducts,
  } = dashboardData;

  const formatMoney = (n: number) =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n || 0);

  const orderStatusClass = (status: string) => {
    if (status === "PAID" || status === "FULFILLED") return "bg-green-100 text-green-700";
    if (status === "PENDING" || status === "CREATED") return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back! Here's what's happening with your business today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Total Revenue */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900">₹ {formatMoney(totalRevenue)}</h3>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
              <CircleDollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Excludes cancelled orders</p>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
              <h3 className="text-2xl font-bold text-gray-900">{totalOrders}</h3>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">All-time count</p>
        </div>

        {/* Total Customers */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Customers</p>
              <h3 className="text-2xl font-bold text-gray-900">{totalCustomers}</h3>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-lg flex items-center justify-center">
              <UserRound className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">From identity service</p>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Conversion Rate</p>
              <h3 className="text-2xl font-bold text-gray-900">{conversionRate}%</h3>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Orders / customers</p>
        </div>
      </div>

      {/* Charts & Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
            <p className="text-sm text-gray-600 mt-1">Last 6 months performance</p>
          </div>
          <SalesChart data={revenueByMonth} />
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity</h3>
          <div className="space-y-4">
            {[
              recentOrders?.[0]
                ? {
                    title: `Latest order #${recentOrders[0].id}`,
                    time: new Date(recentOrders[0].createdAt).toLocaleString(),
                    icon: "📦",
                  }
                : null,
              { title: `${totalOrders} total orders`, time: "Live", icon: "🧾" },
              { title: `${totalCustomers} total customers`, time: "Live", icon: "👤" },
              {
                title: `${topProducts?.[0]?.name || "Top product"}`,
                time: "Last 30 days",
                icon: "⭐",
              },
            ]
              .filter(Boolean)
              .map((activity: any, idx: number) => (
                <div
                  key={idx}
                  className="flex gap-3 pb-3 border-b border-gray-100 last:border-0"
                >
                  <div className="text-xl">{activity.icon}</div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
            <a href="/orders" className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View All →
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-3 font-medium text-gray-700">Order ID</th>
                  <th className="text-left py-3 px-3 font-medium text-gray-700">Customer</th>
                  <th className="text-left py-3 px-3 font-medium text-gray-700">Amount</th>
                  <th className="text-left py-3 px-3 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders?.length ? (
                  recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-3 font-medium text-gray-900">#{order.id}</td>
                      <td className="py-3 px-3 text-gray-600">{order.deliveryName || "—"}</td>
                      <td className="py-3 px-3 text-gray-900 font-medium">
                        ₹ {formatMoney(order.totalAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${orderStatusClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-6 px-3 text-gray-500" colSpan={4}>
                      No orders yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
            <a href="/products" className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View All →
            </a>
          </div>
          <div className="space-y-4">
            {topProducts?.length ? (
              topProducts.map((product, idx) => (
                <div
                  key={`${product.productId}-${idx}`}
                  className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                      <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{product.name || "—"}</p>
                      <p className="text-xs text-gray-500">{product.units} units (last 30 days)</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">₹ {formatMoney(product.revenue)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No sales data yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
