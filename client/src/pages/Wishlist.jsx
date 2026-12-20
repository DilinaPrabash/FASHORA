
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Wishlist() {
  const {
    wishlist,
    wishlistLoading,
    removeFromWishlist,
    addToCart,
  } = useCart();

  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");

  // Remove product
  const handleRemove = async (productId) => {
    if (processingId) return;

    setProcessingId(productId);
    setMessage("");

    const result = await removeFromWishlist(productId);

    setMessage(result.message);
    setProcessingId(null);
  };

  // Add product to cart
  const handleAddToCart = (product) => {
    if (product.variants?.length > 0 || product.sizes?.length > 0) {
      window.location.href = `/products/${product._id}`;
      return;
    }

    const result = addToCart({
      ...product,
      id: product._id,
      selectedColor: "",
      selectedSize: "",
      quantity: 1,
      stock: Number(product.stock),
    });

    setMessage(result.message);

    if (result.success) {
      setTimeout(() => setMessage(""), 2500);
    }
  };

  // Loading
  if (wishlistLoading) {
    return (
      <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
        <p className="text-[#d6bd91] text-sm tracking-widest uppercase">
          Loading Wishlist...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white px-6 md:px-10 py-16">
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-[#d6bd91] text-xs tracking-[0.3em] uppercase mb-4">
            Your Personal Collection
          </p>

          <h1 className="font-['Cormorant_Garamond'] text-5xl md:text-7xl">
            My Wishlist
          </h1>

          <p className="text-gray-400 text-sm mt-4">
            Keep the pieces you love close.
          </p>

          <p className="text-[#d6bd91] text-xs mt-5">
            {wishlist.length} Saved Products
          </p>
        </div>

        {/* Message */}
        {message && (
          <p className="text-center text-[#d6bd91] text-sm mb-8">
            {message}
          </p>
        )}

        {/* Empty Wishlist */}
        {wishlist.length === 0 ? (
          <div className="text-center py-20 border border-white/10">
            <Heart
              size={48}
              strokeWidth={1}
              className="text-[#d6bd91] mx-auto mb-6"
            />

            <h2 className="font-['Cormorant_Garamond'] text-4xl">
              Your Wishlist is Empty
            </h2>

            <p className="text-gray-400 text-sm mt-4">
              Discover something beautiful and save your favourites.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-3 mt-8 bg-[#d6bd91] text-black px-8 py-4 text-xs uppercase tracking-widest hover:bg-white transition"
            >
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            {/* Wishlist Products */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">

              {wishlist.map((product) => {
                const outOfStock =
                  product.stock <= 0 ||
                  product.isAvailable === false;

                return (
                  <div key={product._id} className="group">

                    {/* Product Image */}
                    <div className="relative h-[360px] overflow-hidden bg-[#171717]">

                      <Link to={`/products/${product._id}`}>
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      </Link>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemove(product._id)}
                        disabled={processingId === product._id}
                        aria-label="Remove from wishlist"
                        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-black/75 backdrop-blur-sm flex items-center justify-center border border-white/10 hover:border-red-500 transition disabled:opacity-50"
                      >
                        <Trash2
                          size={18}
                          className="text-red-400"
                        />
                      </button>

                      {/* Out of Stock */}
                      {outOfStock && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/75 text-white text-center py-3 text-xs uppercase tracking-widest">
                          Out of Stock
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="pt-5">

                      <p className="text-gray-500 text-xs mb-2">
                        {product.category}
                      </p>

                      <Link to={`/products/${product._id}`}>
                        <h3 className="font-['Cormorant_Garamond'] text-2xl hover:text-[#d6bd91] transition">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="text-[#d6bd91] mt-2 text-sm">
                        LKR {Number(product.price).toLocaleString("en-LK")}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={outOfStock}
                        className="mt-5 w-full bg-[#d6bd91] text-black py-4 flex items-center justify-center gap-3 text-xs uppercase tracking-widest hover:bg-white transition disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                      >
                        <ShoppingBag size={16} />

                        {outOfStock
                          ? "Out of Stock"
                          : product.variants?.length > 0 ||
                            product.sizes?.length > 0
                          ? "Select Options"
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Continue Shopping */}
        <div className="mt-16 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-[#d6bd91] text-sm transition"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
