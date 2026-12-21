
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useCart } from "../context/CartContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function FeaturedProducts() {
  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Fetch real products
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

        setProducts(availableProducts.slice(0, 4));
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add to cart
  const handleAddToCart = (product) => {
    const result = addToCart({
      ...product,
      id: product._id,
      image: product.image,
      selectedColor: "",
      selectedSize: "",
      stock: Number(product.stock),
      quantity: 1,
    });

    setMessage(
      result?.message || "Unable to add product."
    );
  };

  // Toggle wishlist
  const handleWishlist = async (productId) => {
    if (processingId) return;

    setProcessingId(productId);
    setMessage("");

    try {
      const alreadySaved = isInWishlist(productId);

      const result = alreadySaved
        ? await removeFromWishlist(productId)
        : await addToWishlist(productId);

      setMessage(
        result?.message || "Unable to update wishlist."
      );
    } catch (err) {
      setMessage("Unable to update wishlist.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="bg-[#0b0b0b] text-white px-6 md:px-10 py-24">
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <p className="text-[#d6bd91] uppercase tracking-[0.3em] text-xs mb-4">
              Carefully Selected
            </p>

            <h2 className="font-['Cormorant_Garamond'] text-5xl md:text-6xl">
              Featured Products
            </h2>

            <p className="text-gray-500 text-sm mt-4">
              Discover pieces selected for your personal style.
            </p>
          </div>

          <Link
            to="/products"
            className="hidden md:flex items-center gap-3 text-xs uppercase tracking-widest border-b border-[#d6bd91] pb-2 hover:text-[#d6bd91] transition"
          >
            View All Products
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Feedback Message */}
        {message && (
          <p className="text-center text-[#d6bd91] text-sm mb-6">
            {message}
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-24">
            <LoaderCircle
              size={30}
              className="text-[#d6bd91] animate-spin"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-16">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Products */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

            {products.map((product) => {
              const productId = product._id;
              const saved = isInWishlist(productId);
              const isProcessing = processingId === productId;

              const hasVariants =
                Array.isArray(product.variants) &&
                product.variants.length > 0;

              return (
                <div key={productId} className="group">

                  {/* Product Image */}
                  <div className="relative h-[360px] overflow-hidden bg-[#171717]">

                    <Link
                      to={`/products/${productId}`}
                      className="block w-full h-full"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    </Link>

                    {/* Wishlist */}
                    <button
                      type="button"
                      onClick={() => handleWishlist(productId)}
                      disabled={isProcessing}
                      aria-label={
                        saved
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-black/70 backdrop-blur-sm flex items-center justify-center border border-white/10 hover:border-[#d6bd91] transition disabled:opacity-50"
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
                              : "text-white hover:text-red-400"
                          }
                        />
                      )}
                    </button>

                    {/* Product Label */}
                    <span className="absolute top-4 left-4 bg-[#d6bd91] text-black text-[9px] tracking-widest px-3 py-2">
                      {product.isAvailable !== false
                        ? "AVAILABLE"
                        : "OUT OF STOCK"}
                    </span>

                    {/* View / Add to Cart */}
                    <div className="absolute bottom-0 left-0 right-0 flex">

                      <Link
                        to={`/products/${productId}`}
                        className="w-full bg-[#d6bd91] text-black py-4 flex items-center justify-center gap-2 text-xs uppercase tracking-widest translate-y-full group-hover:translate-y-0 transition duration-300"
                      >
                        <ShoppingBag size={16} />
                        {hasVariants ? "Choose Options" : "View Product"}
                      </Link>

                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="pt-5">
                    <p className="text-gray-500 text-xs mb-2 uppercase tracking-wider">
                      {product.category}
                    </p>

                    <Link to={`/products/${productId}`}>
                      <h3 className="font-['Cormorant_Garamond'] text-2xl hover:text-[#d6bd91] transition">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-[#d6bd91] mt-3 text-sm">
                      LKR{" "}
                      {Number(product.price || 0).toLocaleString("en-LK")}
                    </p>

                    <p className="text-gray-500 text-xs mt-2">
                      {Number(product.stock)} items available
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20">
            <p className="font-['Cormorant_Garamond'] text-3xl">
              No Featured Products
            </p>
            <p className="text-gray-500 text-sm mt-3">
              Available products will appear here.
            </p>
          </div>
        )}

        {/* Mobile View All */}
        <div className="mt-12 text-center md:hidden">
          <Link
            to="/products"
            className="inline-flex items-center gap-3 border border-[#d6bd91] text-[#d6bd91] px-7 py-4 text-xs uppercase tracking-widest"
          >
            View All Products
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
}
