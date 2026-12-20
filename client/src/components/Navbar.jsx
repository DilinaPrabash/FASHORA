
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  LogOut,
  Package,
  Heart,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { cartCount, wishlist, fetchWishlist } = useCart();

  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);

  // Check logged-in user and fetch wishlist
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        fetchWishlist();
      } catch (error) {
        console.error("User data error:", error);
        setUser(null);
      }
    } else {
      setUser(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    navigate("/");
  };

  // Profile navigation
  const handleProfileClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "admin") {
      navigate("/admin");
      return;
    }

    navigate("/account");
  };

  const wishlistCount = wishlist?.length || 0;

  return (
    <header className="w-full bg-[#0b0b0b] border-b border-white/10 relative z-50">
      <nav className="w-full max-w-[1600px] mx-auto px-5 xl:px-10 h-20 flex items-center justify-between gap-5">

        {/* Mobile Menu */}
        <button
          className="md:hidden text-white hover:text-[#d6bd91] transition shrink-0"
          aria-label="Open menu"
          type="button"
        >
          <Menu size={23} />
        </button>

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl xl:text-3xl font-semibold tracking-[0.16em] xl:tracking-[0.18em] text-[#d6bd91] shrink-0"
        >
          FASHORA
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-6 text-sm text-gray-300 whitespace-nowrap">

          <Link to="/" className="hover:text-[#d6bd91] transition">
            Home
          </Link>

          <Link
            to="/products?category=Women"
            className="hover:text-[#d6bd91] transition"
          >
            Women
          </Link>

          <Link
            to="/products?category=Men"
            className="hover:text-[#d6bd91] transition"
          >
            Men
          </Link>

          <Link
            to="/products?category=Shoes"
            className="hover:text-[#d6bd91] transition"
          >
            Shoes
          </Link>

          <Link
            to="/products?category=Accessories"
            className="hover:text-[#d6bd91] transition"
          >
            Accessories
          </Link>

          <Link to="/products" className="hover:text-[#d6bd91] transition">
            Shop
          </Link>

          <Link
            to="/collections"
            className="hover:text-[#d6bd91] transition"
          >
            Collections
          </Link>

          <Link
            to="/ai-stylist"
            className="text-[#d6bd91] hover:text-white transition font-medium whitespace-nowrap"
          >
            AI Stylist ✨
          </Link>
        </div>

        {/* Navbar Icons */}
        <div className="flex items-center gap-3 lg:gap-4 xl:gap-5 text-white shrink-0">

          {/* Search */}
          <button
            onClick={() => navigate("/products")}
            className="hover:text-[#d6bd91] transition shrink-0"
            aria-label="Search products"
            title="Search Products"
            type="button"
          >
            <Search size={20} />
          </button>

          {/* Authentication */}
          {user ? (
            <div className="flex items-center gap-3 shrink-0">

              {/* Customer My Orders */}
              {user.role === "customer" && (
                <Link
                  to="/my-orders"
                  className="hidden sm:flex items-center gap-2 text-sm text-gray-300 hover:text-[#d6bd91] transition whitespace-nowrap shrink-0"
                >
                  <Package size={18} />
                  <span>My Orders</span>
                </Link>
              )}

              {/* Admin Dashboard */}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="hidden sm:inline text-[#d6bd91] hover:text-white text-sm transition whitespace-nowrap"
                >
                  Admin Dashboard
                </Link>
              )}

              {/* User Account */}
              <button
                onClick={handleProfileClick}
                className="hidden sm:flex items-center gap-2 text-sm hover:text-[#d6bd91] transition whitespace-nowrap shrink-0"
                title="My Account"
                aria-label="My Account"
                type="button"
              >
                <User size={18} className="text-[#d6bd91]" />
                <span className="text-gray-200">
                  {user.fullName?.split(" ")[0] || "Account"}
                </span>
              </button>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-[#d6bd91] transition whitespace-nowrap shrink-0"
                title="Logout"
                type="button"
              >
                <LogOut size={19} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm whitespace-nowrap">
              <Link to="/login" className="hover:text-[#d6bd91] transition">
                Login
              </Link>

              <Link
                to="/register"
                className="hidden sm:inline text-[#d6bd91] hover:text-white transition"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Profile Icon */}
          <button
            onClick={handleProfileClick}
            className="sm:hidden hover:text-[#d6bd91] transition shrink-0"
            aria-label="My Account"
            title="My Account"
            type="button"
          >
            <User size={20} />
          </button>

          {/* Wishlist */}
          {user?.role === "customer" && (
            <Link
              to="/wishlist"
              className="hover:text-[#d6bd91] relative transition shrink-0"
              aria-label={`Wishlist with ${wishlistCount} items`}
              title="Wishlist"
            >
              <Heart size={20} />

              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          {/* Shopping Cart */}
          <Link
            to="/cart"
            className="hover:text-[#d6bd91] relative shrink-0"
            aria-label={`Shopping cart with ${cartCount} items`}
            title="Shopping Cart"
          >
            <ShoppingBag size={20} />

            <span className="absolute -top-2 -right-2 bg-[#d6bd91] text-black text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
