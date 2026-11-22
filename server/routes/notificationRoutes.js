
const express = require("express");
const router = express.Router();

const {
  getAllNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// All notification routes are admin-only
router.use(protect, admin);

router.get("/admin", getAllNotifications);
router.get("/admin/unread-count", getUnreadCount);
router.put("/admin/read-all", markAllAsRead);
router.put("/admin/:id/read", markAsRead);
router.delete("/admin/:id", deleteNotification);

module.exports = router;
