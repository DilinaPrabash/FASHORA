
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Download,
  RefreshCw,
  CalendarDays,
  ShoppingCart,
  Users,
  DollarSign,
  Package,
  FileText,
  TrendingUp,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatCurrency = (amount = 0) =>
  `Rs. ${Number(amount).toLocaleString("en-LK")}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const statusStyles = {
  Pending: "bg-yellow-500/10 text-yellow-400",
  Confirmed: "bg-blue-500/10 text-blue-400",
  Processing: "bg-purple-500/10 text-purple-400",
  Shipped: "bg-cyan-500/10 text-cyan-400",
  Delivered: "bg-green-500/10 text-green-400",
  Cancelled: "bg-red-500/10 text-red-400",
};

const exportCSV = (filename, rows) => {
  if (!rows || rows.length === 0) {
    alert("No data available to export.");
    return;
  }

  const headers = Object.keys(rows[0]);

  const escapeCSV = (value) => {
    const text =
      value === null || value === undefined
        ? ""
        : String(value);

    return `"${text.replace(/"/g, '""')}"`;
  };

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(",")
    ),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
};

export default function AdminReports() {
  const [activeTab, setActiveTab] = useState("sales");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [sales, setSales] = useState(null);
  const [orders, setOrders] = useState(null);
  const [customers, setCustomers] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setError("End date must be after or equal to start date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const params = {};

      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params,
      };

      const [salesRes, ordersRes, customersRes] =
        await Promise.all([
          axios.get(`${API_URL}/reports/admin/sales`, config),
          axios.get(`${API_URL}/reports/admin/orders`, config),
          axios.get(`${API_URL}/reports/admin/customers`, config),
        ]);

      setSales(salesRes.data);
      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
    } catch (err) {
      console.error("Reports loading error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const exportSales = () => {
    const rows = (sales?.monthlySales || []).map((item) => ({
      Year: item.year,
      Month: item.month,
      Orders: item.orders,
      ProductRevenue: item.productRevenue,
      ShippingRevenue: item.shippingRevenue,
      TotalRevenue: item.totalRevenue,
    }));

    exportCSV("fashora-sales-report.csv", rows);
  };

  const exportOrders = () => {
    const rows = (orders?.orders || []).map((order) => ({
      OrderID: order._id,
      Customer: order.customerName,
      Email: order.email,
      Phone: order.phone,
      Products: order.items.map((item) => item.name).join("; "),
      Quantity: order.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
      ProductRevenue: order.itemsPrice,
      ShippingFee: order.shippingFee,
      Total: order.totalPrice,
      Payment: order.paymentMethod,
      Status: order.status,
      Date: formatDate(order.createdAt),
    }));

    exportCSV("fashora-orders-report.csv", rows);
  };

  const exportCustomers = () => {
    const rows = (customers?.customers || []).map((customer) => ({
      CustomerID: customer._id,
      FullName: customer.fullName,
      Email: customer.email,
      Role: customer.role,
      RegisteredDate: formatDate(customer.createdAt),
    }));

    exportCSV("fashora-customers-report.csv", rows);
  };

  const tabs = [
    { id: "sales", label: "Sales Report", icon: TrendingUp },
    { id: "orders", label: "Orders Report", icon: ShoppingCart },
    { id: "customers", label: "Customers Report", icon: Users },
  ];

  const StatCard = ({ icon: Icon, title, value, subtitle }) => (
    <div className="bg-[#151515] border border-white/10 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-400">{title}</p>
        <div className="w-10 h-10 rounded-lg bg-[#d6bd91]/10 flex items-center justify-center">
          <Icon size={20} className="text-[#d6bd91]" />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-white break-words">
        {value}
      </h3>

      {subtitle && (
        <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
      )}
    </div>
  );

  const salesSummary = sales?.summary || {};
  const orderSummary = orders?.summary || {};

  const currentExport =
    activeTab === "sales"
      ? exportSales
      : activeTab === "orders"
        ? exportOrders
        : exportCustomers;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            Reports & Exports
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            View business reports and download your data.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={currentExport}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#d6bd91] text-black font-semibold hover:bg-[#c7aa78] disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-[#151515] border border-white/10 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays size={19} className="text-[#d6bd91]" />
          <h2 className="font-semibold">Filter Reports</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-[#0b0b0b] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#d6bd91] color-scheme-dark"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-[#0b0b0b] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#d6bd91] color-scheme-dark"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
              className="w-full px-5 py-3 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Reports automatically update when dates change. Dates use Sri Lanka time.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-[#d6bd91] text-black"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4">
          {error}
        </div>
      )}

      {loading && (
        <div className="text-center py-12 text-gray-400">
          <RefreshCw size={28} className="animate-spin mx-auto mb-3" />
          Loading reports...
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Sales Report */}
          {activeTab === "sales" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                  icon={ShoppingCart}
                  title="Delivered Orders"
                  value={salesSummary.totalOrders || 0}
                />
                <StatCard
                  icon={DollarSign}
                  title="Product Revenue"
                  value={formatCurrency(salesSummary.productRevenue)}
                />
                <StatCard
                  icon={Truck}
                  title="Shipping Revenue"
                  value={formatCurrency(salesSummary.shippingRevenue)}
                />
                <StatCard
                  icon={TrendingUp}
                  title="Total Revenue"
                  value={formatCurrency(salesSummary.totalRevenue)}
                />
              </div>

              <div className="bg-[#151515] border border-white/10 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-white/10">
                  <h2 className="font-semibold text-lg">
                    Monthly Sales Breakdown
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">
                    Delivered orders grouped by month.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 text-gray-400">
                      <tr>
                        <th className="p-4">Month</th>
                        <th className="p-4">Orders</th>
                        <th className="p-4">Product Revenue</th>
                        <th className="p-4">Shipping</th>
                        <th className="p-4">Total Revenue</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/5">
                      {(sales?.monthlySales || []).length === 0 ? (
                        <tr>
                          <td colSpan="5" className="p-8 text-center text-gray-500">
                            No sales data for this date range.
                          </td>
                        </tr>
                      ) : (
                        sales.monthlySales.map((item) => (
                          <tr key={`${item.year}-${item.month}`} className="hover:bg-white/[0.02]">
                            <td className="p-4 text-white">
                              {new Date(item.year, item.month - 1).toLocaleString("en-US", {
                                month: "long",
                                year: "numeric",
                              })}
                            </td>
                            <td className="p-4 text-gray-300">{item.orders}</td>
                            <td className="p-4 text-gray-300">{formatCurrency(item.productRevenue)}</td>
                            <td className="p-4 text-gray-300">{formatCurrency(item.shippingRevenue)}</td>
                            <td className="p-4 text-[#d6bd91] font-semibold">{formatCurrency(item.totalRevenue)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders Report */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                <StatCard
                  icon={ShoppingCart}
                  title="Total Orders"
                  value={orderSummary.totalOrders || 0}
                />
                <StatCard
                  icon={Clock}
                  title="Pending"
                  value={orderSummary.pending || 0}
                />
                <StatCard
                  icon={Package}
                  title="Processing"
                  value={orderSummary.processing || 0}
                />
                <StatCard
                  icon={CheckCircle}
                  title="Delivered"
                  value={orderSummary.delivered || 0}
                />
                <StatCard
                  icon={Truck}
                  title="Shipped"
                  value={orderSummary.shipped || 0}
                />
                <StatCard
                  icon={XCircle}
                  title="Cancelled"
                  value={orderSummary.cancelled || 0}
                />
              </div>

              <div className="bg-[#151515] border border-white/10 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-white/10">
                  <h2 className="font-semibold text-lg">Orders Details</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    All orders within selected date range.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[850px]">
                    <thead className="bg-white/5 text-gray-400">
                      <tr>
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Items</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/5">
                      {(orders?.orders || []).length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-gray-500">
                            No orders found.
                          </td>
                        </tr>
                      ) : (
                        orders.orders.map((order) => (
                          <tr key={order._id} className="hover:bg-white/[0.02]">
                            <td className="p-4 text-gray-400">
                              #{order._id.slice(-8).toUpperCase()}
                            </td>
                            <td className="p-4">
                              <p className="text-white">{order.customerName}</p>
                              <p className="text-xs text-gray-500">{order.email}</p>
                            </td>
                            <td className="p-4 text-gray-400">{formatDate(order.createdAt)}</td>
                            <td className="p-4 text-gray-300">
                              {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                            </td>
                            <td className="p-4 text-[#d6bd91] font-semibold">
                              {formatCurrency(order.totalPrice)}
                            </td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs ${statusStyles[order.status] || "bg-gray-500/10 text-gray-400"}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Customers Report */}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <StatCard
                  icon={Users}
                  title="Total Customers"
                  value={customers?.totalCustomers || 0}
                />
                <StatCard
                  icon={TrendingUp}
                  title="Registered Customers"
                  value={customers?.customers?.length || 0}
                />
                <StatCard
                  icon={FileText}
                  title="Report Records"
                  value={customers?.customers?.length || 0}
                />
              </div>

              <div className="bg-[#151515] border border-white/10 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-white/10">
                  <h2 className="font-semibold text-lg">Customer Details</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    Registered customer information.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[650px]">
                    <thead className="bg-white/5 text-gray-400">
                      <tr>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Registered Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/5">
                      {(customers?.customers || []).length === 0 ? (
                        <tr>
                          <td colSpan="4" className="p-8 text-center text-gray-500">
                            No customers found.
                          </td>
                        </tr>
                      ) : (
                        customers.customers.map((customer) => (
                          <tr key={customer._id} className="hover:bg-white/[0.02]">
                            <td className="p-4 text-white font-medium">
                              {customer.fullName}
                            </td>
                            <td className="p-4 text-gray-400">{customer.email}</td>
                            <td className="p-4 text-gray-300 capitalize">{customer.role}</td>
                            <td className="p-4 text-gray-400">{formatDate(customer.createdAt)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
