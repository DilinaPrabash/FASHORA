import { useState, useEffect, useCallback } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  FileText,
  Menu,
  X,
  LogOut,
  Store,
  Bell,
  CheckCheck,
  Trash2,
  Clock,
  Mail,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ===============================
// Admin Sidebar Menu
// ===============================
const menuItems = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Analytics", path: "/admin/analytics", icon: ChartNoAxesCombined },
  { name: "Reports", path: "/admin/reports", icon: FileText },
  { name: "Contact Messages", path: "/admin/contact-messages", icon: Mail },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // ===============================
  // Fetch Notifications
  // ===============================
  const fetchNotifications = useCallback(async () => {
    if (!token) return;

    try {
      const [notificationsResponse, countResponse] = await Promise.all([
        fetch(`${API_URL}/notifications/admin`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${API_URL}/notifications/admin/unread-count`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!notificationsResponse.ok || !countResponse.ok) {
        throw new Error("Failed to fetch notifications.");
      }

      const notificationsData = await notificationsResponse.json();
      const countData = await countResponse.json();

      setNotifications(notificationsData.notifications || []);
      setUnreadCount(countData.unreadCount || 0);
    } catch (error) {
      console.error("Fetch notifications error:", error);
    }
  }, [token]);

  // ===============================
  // Auto Refresh Every 15 Seconds
  // ===============================
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // ===============================
  // Toggle Notification Dropdown
  // ===============================
  const handleNotificationToggle = async () => {
    const nextState = !notificationOpen;
    setNotificationOpen(nextState);

    if (nextState) {
      setLoadingNotifications(true);
      await fetchNotifications();
      setLoadingNotifications(false);
    }
  };

  // ===============================
  // Mark One Notification as Read
  // ===============================
  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/admin/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to mark notification as read.");
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  };

  // ===============================
  // Open Order Notification
  // ===============================
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    setNotificationOpen(false);
    navigate("/admin/orders");
  };

  // ===============================
  // Mark All as Read
  // ===============================
  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/admin/read-all`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to mark all notifications as read.");
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Mark all as read error:", error);
    }
  };

  // ===============================
  // Delete Notification
  // ===============================
  const handleDeleteNotification = async (e, notificationId) => {
    e.stopPropagation();

    try {
      const response = await fetch(
        `${API_URL}/notifications/admin/${notificationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete notification.");
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Delete notification error:", error);
    }
  };

  // ===============================
  // Format Notification Date
  // ===============================
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-LK", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ===============================
  // Logout
  // ===============================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-64 h-screen bg-[#111111] border-r border-white/10 flex flex-col transition-transform duration-300
        ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Logo */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <h1 className="text-2xl font-bold tracking-[0.15em] text-[#d6bd91]">
            FASHORA
          </h1>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        {/* Sidebar Label */}
        <div className="px-6 py-6">
          <p className="text-xs text-gray-500 uppercase tracking-widest">
            Administration
          </p>
        </div>

        {/* Sidebar Navigation */}
        <nav className="px-3 flex-1 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/admin"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                    isActive
                      ? "bg-[#d6bd91] text-black font-semibold"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Bottom */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-[#d6bd91]"
          >
            <Store size={19} />
            Visit Store
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">

        {/* Header */}
        <header className="h-20 bg-[#111111] border-b border-white/10 flex items-center justify-between px-5 md:px-8">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-300"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <h2 className="text-lg font-medium">
              Administration Panel
            </h2>
          </div>

          <div className="flex items-center gap-4">

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={handleNotificationToggle}
                className="relative w-10 h-10 flex items-center justify-center rounded-full text-gray-300 hover:text-[#d6bd91] hover:bg-white/5 transition"
                aria-label="Notifications"
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#111111]">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notificationOpen && (
                <div className="absolute right-0 top-14 w-[340px] sm:w-[390px] max-w-[calc(100vw-32px)] bg-[#151515] border border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden">

                  {/* Dropdown Header */}
                  <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white">
                        Notifications
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <button
                      onClick={() => setNotificationOpen(false)}
                      className="text-gray-500 hover:text-white"
                      aria-label="Close notifications"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Mark All as Read */}
                  {unreadCount > 0 && (
                    <div className="px-4 py-2 border-b border-white/5 flex justify-end">
                      <button
                        onClick={handleMarkAllAsRead}
                        className="flex items-center gap-1.5 text-xs text-[#d6bd91] hover:text-white transition"
                      >
                        <CheckCheck size={15} />
                        Mark all as read
                      </button>
                    </div>
                  )}

                  {/* Notification List */}
                  <div className="max-h-[400px] overflow-y-auto">
                    {loadingNotifications ? (
                      <div className="py-10 text-center text-gray-500 text-sm">
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="py-12 flex flex-col items-center justify-center text-gray-500">
                        <Bell size={30} className="mb-3 opacity-40" />

                        <p className="text-sm">
                          No notifications yet
                        </p>

                        <p className="text-xs mt-1">
                          New order alerts will appear here
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                          className={`group relative px-4 py-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition ${
                            !notification.isRead
                              ? "bg-[#d6bd91]/[0.06]"
                              : ""
                          }`}
                        >
                          <div className="flex gap-3">

                            {/* Notification Icon */}
                            <div className="w-9 h-9 shrink-0 rounded-full bg-[#d6bd91]/10 flex items-center justify-center text-[#d6bd91]">
                              <ShoppingCart size={17} />
                            </div>

                            <div className="flex-1 min-w-0 pr-5">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-white truncate">
                                  {notification.title}
                                </h4>

                                {!notification.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-[#d6bd91] shrink-0" />
                                )}
                              </div>

                              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                {notification.message}
                              </p>

                              {notification.order?._id && (
                                <p className="text-xs text-[#d6bd91] mt-2">
                                  Order: #
                                  {notification.order._id
                                    .slice(-6)
                                    .toUpperCase()}
                                </p>
                              )}

                              <div className="flex items-center gap-1 text-[11px] text-gray-600 mt-2">
                                <Clock size={12} />
                                {formatDate(notification.createdAt)}
                              </div>
                            </div>

                            {/* Delete Notification */}
                            <button
                              onClick={(e) =>
                                handleDeleteNotification(
                                  e,
                                  notification._id
                                )
                              }
                              className="absolute right-3 top-4 p-1.5 rounded-md text-gray-600 hover:text-red-400 hover:bg-red-400/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                              title="Delete notification"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Dropdown Footer */}
                  {notifications.length > 0 && (
                    <div className="px-4 py-3 bg-[#111111] text-center">
                      <button
                        onClick={() => {
                          setNotificationOpen(false);
                          navigate("/admin/orders");
                        }}
                        className="text-xs text-[#d6bd91] hover:text-white transition"
                      >
                        View Orders
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <div className="w-9 h-9 rounded-full bg-[#d6bd91] text-black flex items-center justify-center font-bold">
              A
            </div>

            <span className="hidden sm:inline text-sm text-gray-300">
              Administrator
            </span>
          </div>
        </header>

        {/* Admin Page Content */}
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}