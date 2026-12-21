
const express = require("express");
const router = express.Router();

const admin = require("../middleware/adminMiddleware");
const protect = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

// ===============================
// Public Routes
// ===============================

router.post("/register", registerUser);
router.post("/login", loginUser);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password/:token", resetPassword);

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
