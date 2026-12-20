
const express = require("express");
const router = express.Router();

const {
  getAllCustomers,
  getMyAccount,
  updateMyAccount,
  changePassword,
} = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Customer - My Account
router.get("/me", protect, getMyAccount);
router.put("/me", protect, updateMyAccount);
router.put("/change-password", protect, changePassword);

// Admin - Get all customers
router.get("/admin/customers", protect, admin, getAllCustomers);

module.exports = router;
