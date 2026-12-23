
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ShoppingBag,
  ArrowLeft,
  Minus,
  Plus,
  Star,
  Send,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Toast notification state
  const [toast, setToast] = useState(null);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const currentUserId = user?._id || user?.id;

  const hasReviewed = reviews.some(
    (review) =>
      String(review.user?._id || review.user) ===
      String(currentUserId)
  );

  // Show toast notification
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Automatically hide toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch product
  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);

        const response = await fetch(`${API_URL}/products/${id}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          throw new Error("Product not found.");
        }

        if (!response.ok) {
          throw new Error("Failed to load product.");
        }

        const data = await response.json();

        setProduct(data);
        setSelectedColor("");
        setSelectedSize("");
        setQuantity(1);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Fetch product reviews
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);

      const response = await fetch(`${API_URL}/reviews/${id}`);

      if (!response.ok) {
        throw new Error("Failed to load reviews.");
      }

      const data = await response.json();

      setReviews(data.reviews || []);
      setAverageRating(Number(data.averageRating) || 0);
      setTotalReviews(data.totalReviews || 0);
    } catch (err) {
      console.error("Fetch reviews error:", err);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    setReviewMessage("");
    setReviewError("");

    if (!token) {
      setReviewError("Please sign in to submit a review.");
      return;
    }

    if (comment.trim().length < 3) {
      setReviewError("Review must contain at least 3 characters.");
      return;
    }

    try {
      setSubmittingReview(true);

      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit review.");
      }

      setReviewMessage("Your review has been submitted successfully!");
      setComment("");
      setRating(5);

      await fetchReviews();
    } catch (err) {
      setReviewError(err.message || "Something went wrong.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
        <p className="text-[#d6bd91] text-sm tracking-widest uppercase">
          Loading Product...
        </p>
      </main>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#0b0b0b] text-white flex flex-col items-center justify-center px-6">
        <h1 className="text-4xl font-['Cormorant_Garamond']">
          {error === "Product not found."
            ? "Product Not Found"
            : "Unable to Load Product"}
        </h1>

        <p className="text-gray-400 text-sm mt-4 text-center">
          {error || "This product is unavailable."}
        </p>

        <Link
          to="/products"
          className="text-[#d6bd91] mt-6 hover:text-white"
        >
          Back to Shop
        </Link>
      </main>
    );
  }

  // Product variants
  const variants = Array.isArray(product.variants)
    ? product.variants
    : [];

  const hasVariants = variants.length > 0;

  const sizes = Array.isArray(product.sizes)
    ? product.sizes
    : [];

  // Get unique colours
  const colors = hasVariants
    ? [
        ...new Map(
          variants.map((variant) => [
            String(variant.color).trim().toLowerCase(),
            variant.color,
          ])
        ).values(),
      ]
    : [];

  // Find selected variant
  const selectedVariant = hasVariants
    ? variants.find(
        (variant) =>
          String(variant.color).trim().toLowerCase() ===
            selectedColor.trim().toLowerCase() &&
          String(variant.size).trim().toLowerCase() ===
            selectedSize.trim().toLowerCase()
      )
    : null;

  // Available sizes for selected colour
  const availableSizes = hasVariants
    ? [
        ...new Set(
          variants
            .filter(
              (variant) =>
                String(variant.color).trim().toLowerCase() ===
                selectedColor.trim().toLowerCase()
            )
            .map((variant) => variant.size)
        ),
      ]
    : sizes;

  // Selected variant stock
  const stock = hasVariants
    ? Math.max(0, Number(selectedVariant?.stock) || 0)
    : Math.max(0, Number(product.stock) || 0);

  const isInStock = hasVariants
    ? Boolean(selectedVariant && stock > 0)
    : product.isAvailable !== false && stock > 0;

  const totalStock = Math.max(
    0,
    Number(product.stock) || 0
  );

  const price = Number(product.price) || 0;

  // Product colour images
  const colorImages = Array.isArray(product.colorImages)
    ? product.colorImages
    : [];

  const selectedColorImage = selectedColor
    ? colorImages.find(
        (item) =>
          String(item.color).trim().toLowerCase() ===
          selectedColor.trim().toLowerCase()
      )
    : null;

  const displayImage =
    selectedColorImage?.image || product.image;

  // Add product to cart
  const handleAddToCart = () => {
    if (hasVariants && !selectedColor) {
      showToast("Please select a colour.", "error");
      return;
    }

    if (hasVariants && !selectedSize) {
      showToast("Please select a size.", "error");
      return;
    }

    if (!hasVariants && sizes.length > 0 && !selectedSize) {
      showToast("Please select a size.", "error");
      return;
    }

    if (!isInStock) {
      showToast("Sorry, this selection is out of stock.", "error");
      return;
    }

    if (quantity < 1 || quantity > stock) {
      showToast("Requested quantity is not available.", "error");
      return;
    }

    const result = addToCart({
      ...product,
      id: product._id,
      image: displayImage,
      selectedColor,
      selectedSize,
      stock,
      quantity,
    });

    if (result?.success) {
      showToast(`${product.name} added to cart!`);
    } else {
      showToast(
        result?.message || "Unable to add this product to cart.",
        "error"
      );
    }
  };

  // Render stars
  const renderStars = (value, size = 17) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(value)
              ? "fill-[#d6bd91] text-[#d6bd91]"
              : "text-gray-600"
          }
        />
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white px-6 md:px-10 py-16">

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-24 right-4 md:right-8 z-[9999] w-[calc(100%-2rem)] max-w-sm bg-[#171717] border border-[#d6bd91] shadow-2xl p-4 flex items-center gap-3"
        >
          {toast.type === "success" ? (
            <CheckCircle
              size={26}
              className="text-[#d6bd91] shrink-0"
            />
          ) : (
            <AlertCircle
              size={26}
              className="text-red-400 shrink-0"
            />
          )}

          <div className="flex-1 min-w-0">
            <p className="text-[#d6bd91] text-sm font-medium">
              {toast.type === "success"
                ? "Added to Cart"
                : "Attention"}
            </p>

            <p className="text-gray-300 text-xs mt-1 break-words">
              {toast.message}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setToast(null)}
            className="text-gray-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto">

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-[#d6bd91] mb-10 text-sm"
        >
          <ArrowLeft size={17} />
          Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">

          {/* Product Image and Colour Thumbnails */}
          <div className="min-w-0">

            {/* Main Product Image */}
            <div className="h-[360px] md:h-[500px] overflow-hidden bg-[#171717] flex items-center justify-center">
              <img
                key={displayImage}
                src={displayImage}
                alt={
                  selectedColor
                    ? `${product.name} - ${selectedColor}`
                    : product.name
                }
                className="w-full h-full object-contain"
                onError={(e) => {
                  const img = e.currentTarget;

                  if (
                    product.image &&
                    img.getAttribute("src") !== product.image
                  ) {
                    img.src = product.image;
                  } else {
                    img.style.visibility = "hidden";
                  }
                }}
              />
            </div>

            {/* Colour Image Thumbnails */}
            {colorImages.length > 0 && (
              <div className="mt-4 grid grid-cols-4 sm:grid-cols-5 gap-3">

                {colorImages
                  .filter((item) => item.color && item.image)
                  .map((item) => {
                    const isSelected = selectedColor
                      ? String(item.color).trim().toLowerCase() ===
                        selectedColor.trim().toLowerCase()
                      : item.image === product.image;

                    return (
                      <button
                        key={item.color}
                        type="button"
                        aria-label={`Show ${item.color} image`}
                        aria-pressed={isSelected}
                        onClick={() => {
                          if (
                            selectedColor.trim().toLowerCase() !==
                            String(item.color).trim().toLowerCase()
                          ) {
                            setSelectedColor(item.color);
                            setSelectedSize("");
                            setQuantity(1);
                          }
                        }}
                        className={`overflow-hidden bg-[#171717] border-2 transition hover:border-[#d6bd91] ${
                          isSelected
                            ? "border-[#d6bd91]"
                            : "border-white/20"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={`${product.name} - ${item.color}`}
                          className="w-full h-16 sm:h-20 object-contain"
                        />
                      </button>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">

            <p className="text-[#d6bd91] text-xs tracking-[0.3em] uppercase mb-5">
              {product.category}
            </p>

            <h1 className="font-['Cormorant_Garamond'] text-5xl md:text-6xl">
              {product.name}
            </h1>

            <p className="text-[#d6bd91] text-xl mt-6">
              LKR {price.toLocaleString("en-LK")}
            </p>

            {/* Rating Summary */}
            <div className="flex items-center gap-3 mt-5">
              {renderStars(averageRating)}

              <span className="text-sm text-[#d6bd91]">
                {averageRating.toFixed(1)} / 5
              </span>

              <span className="text-sm text-gray-500">
                ({totalReviews} reviews)
              </span>
            </div>

            <div className="border-t border-white/10 my-8" />

            <p className="text-gray-400 leading-7 text-sm">
              {product.description}
            </p>

            {/* Stock Status */}
            <div className="mt-6">
              {hasVariants ? (
                <p className="text-gray-400 text-sm">
                  {totalStock > 0
                    ? `Total Stock - ${totalStock} items`
                    : "Out of Stock"}
                </p>
              ) : isInStock ? (
                <p className="text-green-500 text-sm">
                  In Stock - {stock} items available
                </p>
              ) : (
                <p className="text-red-400 text-sm">
                  Out of Stock
                </p>
              )}
            </div>

            {/* Colour Selection */}
            {hasVariants && (
              <div className="mt-10">

                <p className="text-xs uppercase tracking-widest mb-5">
                  Select Colour
                </p>

                <div className="flex gap-3 flex-wrap">
                  {colors.map((color) => {
                    const colorStock = variants
                      .filter(
                        (variant) =>
                          String(variant.color).trim().toLowerCase() ===
                          String(color).trim().toLowerCase()
                      )
                      .reduce(
                        (total, variant) =>
                          total + Number(variant.stock || 0),
                        0
                      );

                    return (
                      <button
                        key={color}
                        type="button"
                        disabled={colorStock <= 0}
                        onClick={() => {
                          setSelectedColor(color);
                          setSelectedSize("");
                          setQuantity(1);
                        }}
                        className={`px-5 py-3 border text-sm transition disabled:opacity-40 disabled:cursor-not-allowed ${
                          selectedColor === color
                            ? "bg-[#d6bd91] text-black border-[#d6bd91]"
                            : "border-white/20 hover:border-[#d6bd91]"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {(hasVariants || sizes.length > 0) && (
              <div className="mt-10">

                <p className="text-xs uppercase tracking-widest mb-5">
                  Select Size
                </p>

                {hasVariants && !selectedColor ? (
                  <p className="text-gray-500 text-sm">
                    Please select a colour first.
                  </p>
                ) : (
                  <div className="flex gap-3 flex-wrap">

                    {availableSizes.map((size) => {
                      const sizeVariant = hasVariants
                        ? variants.find(
                            (variant) =>
                              String(variant.color)
                                .trim()
                                .toLowerCase() ===
                                selectedColor.trim().toLowerCase() &&
                              String(variant.size)
                                .trim()
                                .toLowerCase() ===
                                String(size).trim().toLowerCase()
                          )
                        : null;

                      const sizeStock = hasVariants
                        ? Number(sizeVariant?.stock || 0)
                        : stock;

                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={
                            hasVariants
                              ? !sizeVariant || sizeStock <= 0
                              : !isInStock
                          }
                          onClick={() => {
                            setSelectedSize(size);
                            setQuantity(1);
                          }}
                          className={`w-12 h-12 border text-sm transition disabled:opacity-30 disabled:cursor-not-allowed ${
                            selectedSize === size
                              ? "bg-[#d6bd91] text-black border-[#d6bd91]"
                              : "border-white/20 hover:border-[#d6bd91]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Selected Variant Stock */}
            {hasVariants && selectedVariant && (
              <p className="text-sm mt-4">
                {stock > 0 ? (
                  <span className="text-green-500">
                    {stock} items available
                  </span>
                ) : (
                  <span className="text-red-400">
                    Out of Stock
                  </span>
                )}
              </p>
            )}

            {/* Quantity */}
            <div className="mt-10">

              <p className="text-xs uppercase tracking-widest mb-5">
                Quantity
              </p>

              <div className="flex items-center border border-white/20 w-fit">

                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!isInStock || quantity <= 1}
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  className="p-3 hover:text-[#d6bd91] disabled:opacity-40"
                >
                  <Minus size={16} />
                </button>

                <span className="px-5 text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!isInStock || quantity >= stock}
                  onClick={() =>
                    setQuantity((q) => Math.min(stock, q + 1))
                  }
                  className="p-3 hover:text-[#d6bd91] disabled:opacity-40"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={
                hasVariants
                  ? totalStock <= 0
                  : !isInStock
              }
              className="mt-10 w-full bg-[#d6bd91] text-black py-5 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] hover:bg-white transition disabled:bg-gray-600 disabled:text-gray-300 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={18} />

              {totalStock <= 0
                ? "Out of Stock"
                : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-28 border-t border-white/10 pt-16">

          <div className="text-center mb-14">

            <p className="text-[#d6bd91] text-xs tracking-[0.35em] uppercase mb-4">
              Customer Feedback
            </p>

            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl">
              Reviews & Ratings
            </h2>

            <div className="flex justify-center items-center gap-3 mt-6">
              {renderStars(averageRating, 21)}

              <span className="text-[#d6bd91] text-lg">
                {averageRating.toFixed(1)}
              </span>

              <span className="text-gray-500 text-sm">
                ({totalReviews} reviews)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">

            {/* Review List */}
            <div>

              <h3 className="font-['Cormorant_Garamond'] text-3xl mb-8">
                Customer Reviews
              </h3>

              {reviewsLoading ? (
                <p className="text-gray-500 text-sm">
                  Loading reviews...
                </p>
              ) : reviews.length === 0 ? (
                <div className="border border-white/10 p-8 text-center">

                  <Star
                    size={30}
                    className="text-[#d6bd91] mx-auto mb-4"
                  />

                  <p className="text-gray-300">
                    No reviews yet.
                  </p>

                  <p className="text-gray-500 text-sm mt-2">
                    Be the first to review this product.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">

                  {reviews.map((review) => (
                    <div
                      key={review._id}
                      className="border-b border-white/10 pb-6"
                    >
                      <div className="flex justify-between items-start gap-4">

                        <div>
                          <p className="text-white text-sm font-medium">
                            {review.user?.fullName || "Customer"}
                          </p>

                          <p className="text-gray-500 text-xs mt-2">
                            {new Date(
                              review.createdAt
                            ).toLocaleDateString("en-LK", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>

                        {renderStars(review.rating, 15)}
                      </div>

                      <p className="text-gray-400 text-sm leading-7 mt-4">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Review Form */}
            <div>

              <h3 className="font-['Cormorant_Garamond'] text-3xl mb-8">
                Write a Review
              </h3>

              {!token ? (
                <div className="border border-white/10 p-8">

                  <p className="text-gray-400 text-sm mb-5">
                    Please sign in to share your experience with this product.
                  </p>

                  <Link
                    to="/login"
                    className="inline-block bg-[#d6bd91] text-black px-7 py-3 text-xs tracking-widest uppercase hover:bg-white transition"
                  >
                    Sign In
                  </Link>
                </div>
              ) : hasReviewed ? (
                <div className="border border-white/10 p-8">

                  <Star
                    size={28}
                    className="fill-[#d6bd91] text-[#d6bd91] mb-4"
                  />

                  <p className="text-[#d6bd91]">
                    Thank you for your review!
                  </p>

                  <p className="text-gray-500 text-sm mt-2">
                    You have already reviewed this product.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitReview}
                  className="border border-white/10 p-7 md:p-9"
                >

                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-4">
                    Your Rating
                  </label>

                  <div className="flex gap-2 mb-8">

                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5`}
                        className="transition hover:scale-110"
                      >
                        <Star
                          size={30}
                          className={
                            star <= rating
                              ? "fill-[#d6bd91] text-[#d6bd91]"
                              : "text-gray-600"
                          }
                        />
                      </button>
                    ))}
                  </div>

                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-4">
                    Your Review
                  </label>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    rows={5}
                    maxLength={1000}
                    required
                    className="w-full bg-[#151515] border border-white/10 p-4 text-sm text-white outline-none focus:border-[#d6bd91] resize-none placeholder:text-gray-600"
                  />

                  <p className="text-gray-600 text-xs text-right mt-2">
                    {comment.length}/1000
                  </p>

                  {reviewError && (
                    <p className="text-red-400 text-sm mt-4">
                      {reviewError}
                    </p>
                  )}

                  {reviewMessage && (
                    <p className="text-green-500 text-sm mt-4">
                      {reviewMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="mt-6 w-full bg-[#d6bd91] text-black py-4 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] hover:bg-white transition disabled:opacity-50"
                  >
                    <Send size={16} />

                    {submittingReview
                      ? "Submitting..."
                      : "Submit Review"}
                  </button>

                  <p className="text-gray-600 text-xs mt-5 leading-6">
                    Only customers who have received this product can submit a review.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
