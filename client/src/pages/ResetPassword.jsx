
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed");
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 border border-white/10 bg-[#101010]">

        {/* Left Section */}
        <div className="hidden lg:flex flex-col justify-between p-14 bg-[#151515]">
          <div>
            <Link
              to="/"
              className="font-['Cormorant_Garamond'] text-4xl tracking-[0.2em] text-[#d6bd91]"
            >
              FASHORA
            </Link>

            <p className="text-xs tracking-[0.35em] text-gray-500 mt-3">
              THE ART OF ELEGANCE
            </p>
          </div>

          <div>
            <p className="text-[#d6bd91] text-xs tracking-[0.3em] mb-5">
              SECURE YOUR ACCOUNT
            </p>

            <h1 className="font-['Cormorant_Garamond'] text-6xl leading-tight mb-6">
              New password.
              <br />
              New start.
            </h1>

            <p className="text-gray-400 leading-7 max-w-md">
              Create a strong password to keep your
              FASHORA account secure.
            </p>
          </div>

          <p className="text-gray-600 text-xs tracking-widest">
            © 2026 FASHORA. ALL RIGHTS RESERVED.
          </p>
        </div>

        {/* Reset Form */}
        <div className="flex items-center justify-center p-7 md:p-12 lg:p-14">
          <div className="w-full max-w-md">

            <Link
              to="/"
              className="lg:hidden font-['Cormorant_Garamond'] text-3xl tracking-[0.2em] text-[#d6bd91]"
            >
              FASHORA
            </Link>

            <p className="text-[#d6bd91] text-xs tracking-[0.3em] mt-5 mb-3">
              ACCOUNT SECURITY
            </p>

            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl">
              Reset Password
            </h2>

            <p className="text-gray-500 text-sm mt-4 leading-6">
              Enter your new password below to regain
              access to your FASHORA account.
            </p>

            {success ? (
              <div className="mt-9 border border-[#d6bd91]/30 bg-[#d6bd91]/5 p-6">
                <CheckCircle
                  size={35}
                  className="text-[#d6bd91] mb-4"
                />

                <h3 className="text-white text-lg mb-3">
                  Password Updated!
                </h3>

                <p className="text-gray-400 text-sm leading-6">
                  Your password has been changed successfully.
                  You can now sign in with your new password.
                </p>

                <button
                  onClick={() => navigate("/login")}
                  className="w-full mt-6 bg-[#d6bd91] text-black py-4 text-xs font-semibold tracking-[0.2em] hover:bg-white transition"
                >
                  GO TO SIGN IN
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-9 space-y-6"
              >
                {/* New Password */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    New Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className="w-full bg-[#151515] border border-white/10 py-4 pl-12 pr-12 text-white text-sm outline-none focus:border-[#d6bd91] transition placeholder:text-gray-600"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#d6bd91]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Confirm New Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className="w-full bg-[#151515] border border-white/10 py-4 pl-12 pr-12 text-white text-sm outline-none focus:border-[#d6bd91] transition placeholder:text-gray-600"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#d6bd91]"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-4 py-3">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 bg-[#d6bd91] text-black py-4 text-xs font-semibold tracking-[0.2em] hover:bg-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "UPDATING..." : "UPDATE PASSWORD"}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>
            )}

            <div className="border-t border-white/10 mt-9 pt-7 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-gray-400 text-sm hover:text-[#d6bd91] transition"
              >
                <ArrowLeft size={15} />
                Back to Sign In
              </Link>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
