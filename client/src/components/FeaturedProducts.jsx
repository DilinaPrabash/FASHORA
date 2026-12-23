import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight, LoaderCircle } from "lucide-react";
import { useCart } from "../context/CartContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function FeaturedProducts() {
  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to load featured products.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid product data.");
        }

        const availableProducts = data.filter(
          (product) =>
            Number(product.stock) > 0 &&
            product.isAvailable !== false
        );

        // Select one product from each category
        const categories = [
          "Men",
          "Women",
          "Shoes",
          "Accessories",
        ];

        const featured = categories
          .map((category) =>
            availableProducts.find(
              (product) => product.category === category
            )
          )
          .filter(Boolean);

        // Prevent duplicate products
        const selectedIds = new Set(
          featured.map((product) => product._id)
        );

        // Fill remaining slots if a category is unavailable
        for (const product of availableProducts) {
          if (featured.length === 4) break;

          if (!selectedIds.has(product._id)) {
            featured.push(product);
            selectedIds.add(product._id);
          }
        }

        setProducts(featured);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleWishlist = async (productId) => {
    if (processingId) return;

    setProcessingId(productId);
    setMessage("");

    try {
      const saved = isInWishlist(productId);

      const result = saved
        ? await removeFromWishlist(productId)
        : await addToWishlist(productId);

      setMessage(result?.message || "Wishlist updated.");
    } catch {
      setMessage("Unable to update wishlist.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="bg-[#0b0b0b] text-white px-5 md:px-10 py-16 md:py-24">
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="text-center mb-12">
          <p className="text-[#d6bd91] uppercase tracking-[0.3em] text-xs mb-4">
            Carefully Selected
          </p>

          <h2 className="font-['Cormorant_Garamond'] text-5xl md:text-6xl">
            Featured Products
          </h2>

          <p className="text-gray-400 text-sm mt-4">
            Discover pieces selected for your personal style.
          </p>
        </div>

        {/* Wishlist Feedback */}
        {message && (
          <p
            role="status"
            className="text-center text-[#d6bd91] text-sm mb-6"
          >
            {message}
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={32}
              className="text-[#d6bd91] animate-spin"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="text-center text-red-400 py-12">
            {error}
          </p>
        )}

        {/* Featured Product Cards */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {products.map((product) => {
              const productId = product._id;
              const saved = isInWishlist(productId);
              const isProcessing = processingId === productId;

              return (
                <article
                  key={productId}
                  className="group relative overflow-hidden rounded-xl border border-[#d6bd91]/35 bg-[#171717] transition-all duration-500 hover:border-[#d6bd91] hover:shadow-[0_0_25px_rgba(214,189,145,0.15)]"
                >

                  {/* Full Image Card */}
                  <Link
                    to={`/products/${productId}`}
                    className="relative block aspect-[3/4] overflow-hidden"
                  >

                    {/* Product Image */}
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Bottom Gradient Only */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

                    {/* Product Details */}
                    <div className="absolute bottom-0 left-0 right-0 p-5">

                      <p className="text-[#d6bd91] uppercase tracking-[0.2em] text-[10px] mb-2">
                        {product.category}
                      </p>

                      <h3 className="font-['Cormorant_Garamond'] text-3xl leading-tight text-white">
                        {product.name}
                      </h3>

                      <p className="text-[#d6bd91] text-base font-medium mt-2">
                        LKR{" "}
                        {Number(product.price || 0).toLocaleString("en-LK")}
                      </p>

                      <div className="mt-4 flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-white">
                        <span className="border-b border-[#d6bd91] pb-1">
                          View Product
                        </span>

                        <ArrowRight
                          size={15}
                          className="text-[#d6bd91] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </div>

                    </div>
                  </Link>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={() => handleWishlist(productId)}
                    disabled={isProcessing}
                    aria-label={
                      saved
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    aria-pressed={saved}
                    className="absolute top-4 right-4 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-black/70 border border-[#d6bd91]/40 hover:border-[#d6bd91] transition-colors disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <LoaderCircle
                        size={18}
                        className="animate-spin text-[#d6bd91]"
                      />
                    ) : (
                      <Heart
                        size={19}
                        className={
                          saved
                            ? "fill-red-500 text-red-500"
                            : "text-white"
                        }
                      />
                    )}
                  </button>

                </article>
              );
            })}

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="text-center py-16">
            <p className="font-['Cormorant_Garamond'] text-3xl">
              No Featured Products
            </p>

            <p className="text-gray-400 text-sm mt-3">
              Available products will appear here.
            </p>
          </div>
        )}

        {/* View All Products */}
        <div className="flex justify-center mt-12">
          <Link
            to="/products"
            className="inline-flex items-center gap-3 border border-[#d6bd91] text-[#d6bd91] px-7 py-4 rounded-lg text-xs uppercase tracking-widest hover:bg-[#d6bd91] hover:text-black transition-colors duration-300"
          >
            View All Products
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </section>
  );
}