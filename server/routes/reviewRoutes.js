
const express = require("express");
const router = express.Router();

const {
  createReview,
  getProductReviews,
} = require("../controllers/reviewController");

const protect = require("../middleware/authMiddleware");
// Get reviews for a product (Public)
router.get("/:productId", getProductReviews);

// Submit a review (Logged-in customers)
router.post("/", protect, createReview);

module.exports = router;
