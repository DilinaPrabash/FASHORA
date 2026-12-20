
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  Heart,
  Lock,
  Save,
  Loader2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  deliveryAddress: {
    addressLine: "",
    city: "",
    postalCode: "",
    country: "Sri Lanka",
  },
};

export default function MyAccount() {
  const [form, setForm] = useState(initialForm);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const token = localStorage.getItem("token");

  // Fetch account details
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load account.");
        }

        const user = data.user;

        setForm({
          fullName: user.fullName || "",
          email: user.email || "",
          phone: user.phone || "",
          deliveryAddress: {
            addressLine: user.deliveryAddress?.addressLine || "",
            city: user.deliveryAddress?.city || "",
            postalCode: user.deliveryAddress?.postalCode || "",
            country: user.deliveryAddress?.country || "Sri Lanka",
          },
        });

        // Keep navbar user details updated
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
          })
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAccount();
    } else {
      setError("Please login to view your account.");
      setLoading(false);
    }
  }, [token]);

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update address fields
  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      deliveryAddress: {
        ...prev.deliveryAddress,
        [name]: value,
      },
    }));
  };

  // Save account details
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update account.");
      }

      const updatedUser = data.user;

      setForm({
        fullName: updatedUser.fullName || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        deliveryAddress: {
          addressLine:
            updatedUser.deliveryAddress?.addressLine || "",
          city: updatedUser.deliveryAddress?.city || "",
          postalCode:
            updatedUser.deliveryAddress?.postalCode || "",
          country:
            updatedUser.deliveryAddress?.country || "Sri Lanka",
        },
      });

      localStorage.setItem(
        "user",
        JSON.stringify({
          id: updatedUser._id,
          fullName: updatedUser.fullName,
          email: updatedUser.email,
          role: updatedUser.role,
        })
      );

      setMessage(data.message || "Account updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Password form fields
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (
      passwordForm.newPassword !== passwordForm.confirmPassword
    ) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(
        `${API_URL}/users/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password change failed.");
      }

      setPasswordMessage(
        data.message || "Password changed successfully."
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setChangingPassword(false);
    }
  };

  const inputClass =
    "w-full bg-[#151515] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#d6bd91] transition placeholder:text-gray-600";

  const labelClass =
    "block text-sm text-gray-400 mb-2";

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#0b0b0b] flex items-center justify-center text-[#d6bd91]">
        <Loader2 className="animate-spin mr-3" size={25} />
        Loading your account...
      </div>
    );
  }

  if (error && !form.email) {
    return (
      <div className="min-h-[70vh] bg-[#0b0b0b] flex flex-col items-center justify-center px-5 text-center">
        <User size={45} className="text-[#d6bd91] mb-4" />
        <h2 className="text-2xl text-white mb-3">
          Unable to Load Account
        </h2>
        <p className="text-red-400 mb-6">{error}</p>
        <Link
          to="/login"
          className="bg-[#d6bd91] text-black px-6 py-3 rounded-lg font-medium hover:bg-white transition"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white px-5 py-12">
      <div className="max-w-6xl mx-auto">

        {/* Page Heading */}
        <div className="mb-10">
          <p className="text-[#d6bd91] text-sm tracking-[0.3em] uppercase mb-3">
            FASHORA / ACCOUNT
          </p>

          <h1 className="text-4xl md:text-5xl font-semibold mb-3">
            My Account
          </h1>

          <p className="text-gray-400">
            Manage your personal information and account settings.
          </p>
        </div>

        {/* Account Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">

          <Link
            to="/my-orders"
            className="group bg-[#111] border border-white/10 rounded-xl p-6 flex items-center justify-between hover:border-[#d6bd91]/60 transition"
          >
            <div className="flex items-center gap-4">
              <div className="bg-[#d6bd91]/10 p-3 rounded-lg text-[#d6bd91]">
                <Package size={24} />
              </div>

              <div>
                <h3 className="font-medium text-lg">
                  My Orders
                </h3>
                <p className="text-gray-500 text-sm">
                  View your order history
                </p>
              </div>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-500 group-hover:text-[#d6bd91] transition"
            />
          </Link>

          <Link
            to="/wishlist"
            className="group bg-[#111] border border-white/10 rounded-xl p-6 flex items-center justify-between hover:border-[#d6bd91]/60 transition"
          >
            <div className="flex items-center gap-4">
              <div className="bg-[#d6bd91]/10 p-3 rounded-lg text-[#d6bd91]">
                <Heart size={24} />
              </div>

              <div>
                <h3 className="font-medium text-lg">
                  My Wishlist
                </h3>
                <p className="text-gray-500 text-sm">
                  View your favourite products
                </p>
              </div>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-500 group-hover:text-[#d6bd91] transition"
            />
          </Link>
        </div>

        {/* Personal Information */}
        <section className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8 mb-8">

          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#d6bd91]/10 p-3 rounded-lg text-[#d6bd91]">
              <User size={23} />
            </div>

            <div>
              <h2 className="text-2xl font-semibold">
                Personal Information
              </h2>
              <p className="text-gray-500 text-sm">
                Update your personal details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className={labelClass}>
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="border-t border-white/10 mt-10 pt-8">

              <div className="flex items-center gap-3 mb-6">
                <MapPin className="text-[#d6bd91]" size={22} />
                <h3 className="text-xl font-semibold">
                  Delivery Address
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Address
                  </label>
                  <input
                    type="text"
                    name="addressLine"
                    value={form.deliveryAddress.addressLine}
                    onChange={handleAddressChange}
                    className={inputClass}
                    placeholder="House number, street name"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={form.deliveryAddress.city}
                    onChange={handleAddressChange}
                    className={inputClass}
                    placeholder="Enter your city"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Postal Code
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    value={form.deliveryAddress.postalCode}
                    onChange={handleAddressChange}
                    className={inputClass}
                    placeholder="Enter postal code"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={form.deliveryAddress.country}
                    onChange={handleAddressChange}
                    className={inputClass}
                    placeholder="Enter country"
                  />
                </div>
              </div>
            </div>

            {/* Messages */}
            {message && (
              <p className="mt-6 text-green-400 text-sm">
                {message}
              </p>
            )}

            {error && (
              <p className="mt-6 text-red-400 text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-8 flex items-center justify-center gap-2 bg-[#d6bd91] text-black px-7 py-3 rounded-lg font-semibold hover:bg-white transition disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Save size={19} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8">

          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#d6bd91]/10 p-3 rounded-lg text-[#d6bd91]">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="text-2xl font-semibold">
                Change Password
              </h2>
              <p className="text-gray-500 text-sm">
                Keep your account secure with a strong password.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="max-w-2xl"
          >
            <div className="space-y-5">

              <div>
                <label className={labelClass}>
                  Current Password
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter current password"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter new password"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Confirm new password"
                    minLength={6}
                    required
                  />
                </div>
              </div>
            </div>

            {passwordMessage && (
              <p className="mt-5 text-green-400 text-sm">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="mt-5 text-red-400 text-sm">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={changingPassword}
              className="mt-7 flex items-center justify-center gap-2 bg-[#d6bd91] text-black px-7 py-3 rounded-lg font-semibold hover:bg-white transition disabled:opacity-50"
            >
              {changingPassword ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Lock size={18} />
              )}
              {changingPassword
                ? "Updating..."
                : "Update Password"}
            </button>
          </form>
        </section>

        <p className="text-center text-gray-600 text-sm mt-10">
          Thank you for choosing FASHORA.
        </p>
      </div>
    </div>
  );
}
