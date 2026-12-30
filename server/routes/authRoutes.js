
const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const admin = require("../middleware/adminMiddleware");
const protect = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

// ===============================
// Authentication Rate Limiter
// ===============================

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again after 15 minutes.",
  },
});

// ===============================
// Public Routes
// ===============================

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

// Forgot Password
router.post("/forgot-password", authLimiter, forgotPassword);

// Reset Password
router.post("/reset-password/:token", authLimiter, resetPassword);

// ===============================
// Protected Test Route
// ===============================

router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Authentication successful!",
    user: req.user,
  });
});

// ===============================
// Admin Protected Test Route
// ===============================

router.get("/admin-test", protect, admin, (req, res) => {
  res.status(200).json({
    message: "Welcome Admin! Access granted.",
    user: req.user,
  });
});

module.exports = router;
