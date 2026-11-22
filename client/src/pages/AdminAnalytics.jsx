
import { useCallback, useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Wallet,
  Truck,
  RefreshCw,
  AlertCircle,
  ChartNoAxesCombined,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const GOLD = "#d6bd91";

const STATUS_COLORS = {
  Pending: "#f59e0b",
  Confirmed: "#3b82f6",
  Processing: "#8b5cf6",
  Shipped: "#06b6d4",
  Delivered: "#22c55e",
  Cancelled: "#ef4444",
};

const formatCurrency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-LK");

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="bg-[#151515] border border-white/10 rounded-xl p-5 hover:border-[#d6bd91]/40 transition">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>

        <div className="w-11 h-11 rounded-lg bg-[#d6bd91]/10 flex items-center justify-center text-[#d6bd91]">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-white mt-4 break-words">
        {value}
      </h3>

      <p className="text-xs text-gray-500 mt-2">{description}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
  );
}

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login as an administrator.");
      }

      const response = await fetch(`${API_URL}/analytics/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load analytics.");
      }

      setAnalytics(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const summary = analytics?.summary || {};

  const monthlySales = analytics?.monthlySales || [];

  const orderStatus = analytics?.orderStatusBreakdown || [];

  const bestSellingProducts = analytics?.bestSellingProducts || [];

  const pieData = orderStatus.filter((item) => item.count > 0);

  const totalStatusOrders = orderStatus.reduce(
    (total, item) => total + item.count,
    0
  );

  const tooltipStyle = {
    backgroundColor: "#1c1c1c",
    border: "1px solid #444",
    borderRadius: "8px",
    color: "#fff",
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-400">
        <RefreshCw size={32} className="animate-spin text-[#d6bd91] mb-4" />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#151515] border border-red-500/20 rounded-xl p-8 text-center">
        <AlertCircle size={35} className="text-red-400 mx-auto mb-3" />

        <h2 className="text-white font-semibold text-lg">
          Unable to Load Analytics
        </h2>

        <p className="text-gray-400 text-sm mt-2">{error}</p>

        <button
          onClick={() => {
            setLoading(true);
            fetchAnalytics();
          }}
          className="mt-5 px-5 py-2.5 rounded-lg bg-[#d6bd91] text-black text-sm font-semibold hover:bg-[#c4a978]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <ChartNoAxesCombined className="text-[#d6bd91]" size={28} />

            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Analytics
            </h1>
          </div>

          <p className="text-gray-500 text-sm mt-2">
            Track your store performance and business growth.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchAnalytics();
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:text-[#d6bd91] hover:border-[#d6bd91]/40 transition"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {/* Revenue Overview */}
      <section>
        <SectionTitle
          title="Revenue Overview"
          subtitle="Your store's financial performance"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

          <StatCard
            title="Total Revenue"
            value={formatCurrency(summary.totalRevenue)}
            icon={Wallet}
            description="Revenue from delivered orders"
          />

          <StatCard
            title="Pending Revenue"
            value={formatCurrency(summary.pendingRevenue)}
            icon={TrendingUp}
            description="Revenue from active orders"
          />

          <StatCard
            title="Shipping Revenue"
            value={formatCurrency(summary.deliveredShipping)}
            icon={Truck}
            description="Shipping fees from delivered orders"
          />

        </div>
      </section>

      {/* Business Overview */}
      <section>
        <SectionTitle
          title="Business Overview"
          subtitle="Overall store statistics"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

          <StatCard
            title="Total Orders"
            value={formatNumber(summary.totalOrders)}
            icon={ShoppingBag}
            description="All orders received"
          />

          <StatCard
            title="Total Customers"
            value={formatNumber(summary.totalCustomers)}
            icon={Users}
            description="Registered customer accounts"
          />

          <StatCard
            title="Total Products"
            value={formatNumber(summary.totalProducts)}
            icon={Package}
            description="Products in your store"
          />

        </div>
      </section>

      {/* Monthly Sales Chart */}
      <section className="bg-[#151515] border border-white/10 rounded-xl p-5 md:p-6">

        <SectionTitle
          title="Monthly Sales"
          subtitle="Delivered order sales during the last six months"
        />

        {monthlySales.length === 0 ? (
          <p className="text-center text-gray-500 py-16">
            No sales data available.
          </p>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySales}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#333"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  stroke="#888"
                  tick={{ fill: "#aaa", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  stroke="#888"
                  tick={{ fill: "#aaa", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `${(value / 1000).toFixed(0)}k`
                      : value
                  }
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatCurrency(value), "Sales"]}
                  labelStyle={{ color: GOLD }}
                />

                <Bar
                  dataKey="sales"
                  fill={GOLD}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-white/5">
          {monthlySales.map((item) => (
            <div key={`${item.month}-${item.year}`}>
              <p className="text-xs text-gray-500">
                {item.month} Orders
              </p>
              <p className="text-sm font-semibold text-white mt-1">
                {formatNumber(item.orders)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Status + Top Products */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Order Status */}
        <section className="bg-[#151515] border border-white/10 rounded-xl p-5 md:p-6">

          <SectionTitle
            title="Order Status Breakdown"
            subtitle="Distribution of all orders by status"
          />

          {pieData.length === 0 ? (
            <p className="text-center text-gray-500 py-16">
              No orders available.
            </p>
          ) : (
            <>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={3}
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] || GOLD}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [
                        formatNumber(value),
                        "Orders",
                      ]}
                    />

                    <Legend
                      wrapperStyle={{
                        fontSize: "12px",
                        color: "#aaa",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="text-center border-t border-white/5 pt-4">
                <p className="text-xs text-gray-500">
                  Total Orders
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatNumber(totalStatusOrders)}
                </p>
              </div>
            </>
          )}

          <div className="mt-5 space-y-3">
            {orderStatus.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_COLORS[item.status] || GOLD,
                    }}
                  />

                  <span className="text-gray-400">{item.status}</span>
                </div>

                <span className="text-white font-semibold">
                  {formatNumber(item.count)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Best Selling Products */}
        <section className="bg-[#151515] border border-white/10 rounded-xl p-5 md:p-6">

          <SectionTitle
            title="Best-Selling Products"
            subtitle="Top five products by quantity sold"
          />

          {bestSellingProducts.length === 0 ? (
            <div className="py-16 text-center text-gray-500 text-sm">
              No delivered product sales available.
            </div>
          ) : (
            <div className="space-y-4">
              {bestSellingProducts.map((product, index) => (
                <div
                  key={product.productId || index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[#1c1c1c] border border-white/5"
                >
                  <div className="w-7 h-7 rounded-full bg-[#d6bd91]/10 text-[#d6bd91] flex items-center justify-center text-xs font-bold shrink-0">
                    {index + 1}
                  </div>

                  <div className="w-14 h-14 rounded-lg bg-[#292929] overflow-hidden shrink-0">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="text-gray-600" size={22} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-white truncate">
                      {product.name}
                    </h4>

                    <p className="text-xs text-gray-500 mt-1">
                      {formatNumber(product.quantitySold)} units sold
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-[#d6bd91]">
                      {formatCurrency(product.revenue)}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Revenue
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* Footer Note */}
      <div className="flex items-start gap-2 text-xs text-gray-500 border-t border-white/10 pt-5">
        <AlertCircle size={15} className="shrink-0 mt-0.5" />
        <p>
          Revenue and best-selling product calculations include delivered
          orders only. Pending revenue includes active orders and excludes
          cancelled and delivered orders.
        </p>
      </div>

    </div>
  );
}
