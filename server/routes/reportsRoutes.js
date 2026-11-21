
const express = require("express");
const router = express.Router();

const {
  getSalesReport,
  getOrdersReport,
  getCustomersReport,
} = require("../controllers/reportsController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

router.get("/admin/sales", protect, admin, getSalesReport);
router.get("/admin/orders", protect, admin, getOrdersReport);
router.get("/admin/customers", protect, admin, getCustomersReport);

module.exports = router;
