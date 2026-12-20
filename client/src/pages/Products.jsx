
import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Heart,
  X,
  RotateCcw,
} from "lucide-react";
import { useCart } from "../context/CartContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const categories = ["All", "Women", "Men", "Shoes", "Accessories"];

export default function Products() {
  const [searchParams] = useSearchParams();

  const {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useCart();

  const categoryFromUrl = searchParams.get("category");

  const initialCategory = categories.includes(categoryFromUrl)
    ? categoryFromUrl
    : "All";

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] =
    useState(initialCategory);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Filters are visible when the page first loads
  const [showFilters, setShowFilters] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Failed to load products.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid product data received.");
        }

        setProducts(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Update category when URL changes
  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Get available colors
  const availableColors = useMemo(() => {
    const colors = products.flatMap((product) => [
      ...(Array.isArray(product.colors) ? product.colors : []),
      ...(Array.isArray(product.variants)
        ? product.variants.map((variant) => variant.color)
        : []),
    ]);

    return [
      ...new Set(
        colors
          .filter(Boolean)
          .map((color) => String(color).trim())
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const productName = String(product.name || "").toLowerCase();
      const description = String(product.description || "").toLowerCase();
      const searchTerm = search.trim().toLowerCase();

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        productName.includes(searchTerm) ||
        description.includes(searchTerm);

      const price = Number(product.price) || 0;

      const matchesMinPrice =
        minPrice === "" || price >= Number(minPrice);

      const matchesMaxPrice =
        maxPrice === "" || price <= Number(maxPrice);

      const productColors = [
        ...(Array.isArray(product.colors) ? product.colors : []),
        ...(Array.isArray(product.variants)
          ? product.variants.map((variant) => variant.color)
          : []),
      ].map((color) => String(color || "").trim().toLowerCase());

      const matchesColor =
        !selectedColor ||
        productColors.includes(selectedColor.trim().toLowerCase());

      const matchesStock =
        !inStockOnly ||
        (Number(product.stock) > 0 && product.isAvailable !== false);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesColor &&
        matchesStock
      );
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return result;
  }, [
    products,
    selectedCategory,
    search,
    sort,
    minPrice,
    maxPrice,
    selectedColor,
    inStockOnly,
  ]);

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
    setSelectedColor("");
    setInStockOnly(false);
  };

  const hasActiveFilters =
    search !== "" ||
    selectedCategory !== "All" ||
    sort !== "default" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    selectedColor !== "" ||
    inStockOnly;

  // Toggle wishlist
  const handleWishlist = async (productId) => {
    if (processingId) return;

    setProcessingId(productId);
    setWishlistMessage("");

    try {
      const alreadySaved = isInWishlist(productId);

      const result = alreadySaved
        ? await removeFromWishlist(productId)
        : await addToWishlist(productId);

      setWishlistMessage(
        result?.message || "Something went wrong."
      );

      if (result?.success) {
        setTimeout(() => setWishlistMessage(""), 2500);
      }
    } catch (err) {
      setWishlistMessage("Unable to update wishlist.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white px-6 md:px-10 py-16">
      <div className="max-w-7xl mx-auto">

        {/* Page Heading */}
        <div className="text-center mb-14">
          <p className="text-[#d6bd91] text-xs tracking-[0.3em] uppercase mb-4">
            Explore Our Collection
          </p>

          <h1 className="font-['Cormorant_Garamond'] text-5xl md:text-7xl">
            {selectedCategory === "All"
              ? "All Products"
              : selectedCategory}
          </h1>

          <p className="text-gray-400 text-sm mt-4">
            Discover pieces that define your personal style.
          </p>
        </div>

        {/* Wishlist Message */}
        {wishlistMessage && (
          <div className="text-center mb-6">
            <p className="text-[#d6bd91] text-sm">
              {wishlistMessage}
            </p>
          </div>
        )}

        {/* Search and Sorting */}
        <div className="flex flex-col md:flex-row gap-5 justify-between mb-8">

          {/* Search */}
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#151515] border border-white/10 pl-12 pr-10 py-3 text-sm outline-none focus:border-[#d6bd91] transition"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal
              size={18}
              className="text-[#d6bd91]"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-[#151515] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#d6bd91]"
            >
              <option value="default">Default Sorting</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-3 text-xs uppercase tracking-widest border transition ${
                selectedCategory === category
                  ? "bg-[#d6bd91] text-black border-[#d6bd91]"
                  : "border-white/15 text-gray-300 hover:border-[#d6bd91] hover:text-[#d6bd91]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        <div className="mb-10 border border-white/10 bg-[#111111]">

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between px-5 py-4 text-sm hover:text-[#d6bd91] transition"
          >
            <span className="flex items-center gap-3">
              <SlidersHorizontal
                size={18}
                className="text-[#d6bd91]"
              />
              Advanced Filters
            </span>

            <span className="text-[#d6bd91] text-xs">
              {showFilters ? "− Close" : "+ Open"}
            </span>
          </button>

          {showFilters && (
            <div className="border-t border-white/10 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

              {/* Minimum Price */}
              <div>
                <label className="block text-xs text-gray-400 mb-3 uppercase tracking-wider">
                  Minimum Price (LKR)
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Minimum price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-[#1b1b1b] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#d6bd91]"
                />
              </div>

              {/* Maximum Price */}
              <div>
                <label className="block text-xs text-gray-400 mb-3 uppercase tracking-wider">
                  Maximum Price (LKR)
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Maximum price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-[#1b1b1b] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#d6bd91]"
                />
              </div>

              {/* Color Filter */}
              <div>
                <label className="block text-xs text-gray-400 mb-3 uppercase tracking-wider">
                  Filter by Color
                </label>

                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full bg-[#1b1b1b] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#d6bd91]"
                >
                  <option value="">All Colors</option>

                  {availableColors.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stock Filter */}
              <div>
                <label className="block text-xs text-gray-400 mb-3 uppercase tracking-wider">
                  Availability
                </label>

                <label className="flex items-center gap-3 bg-[#1b1b1b] border border-white/10 px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#d6bd91] w-4 h-4"
                  />

                  <span className="text-sm text-gray-300">
                    In Stock Only
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-24">
            <p className="text-[#d6bd91] text-sm tracking-widest uppercase">
              Loading Collection...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="text-center py-24">
            <h3 className="font-['Cormorant_Garamond'] text-3xl">
              Unable to Load Products
            </h3>

            <p className="text-red-400 text-sm mt-3">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-6 border border-[#d6bd91] text-[#d6bd91] px-6 py-3 text-xs uppercase tracking-widest"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products */}
        {!loading && !error && (
          <>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <p className="text-gray-400 text-xs">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-xs text-[#d6bd91] hover:text-white transition"
                >
                  <RotateCcw size={14} />
                  Clear All Filters
                </button>
              )}
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {filteredProducts.map((product) => {
                  const saved = isInWishlist(product._id);

                  return (
                    <div key={product._id} className="group">

                      {/* Product Image */}
                      <div className="relative h-[360px] overflow-hidden bg-[#171717]">
                        <Link to={`/products/${product._id}`}>
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                          />
                        </Link>

                        {/* Wishlist Button */}
                        <button
                          type="button"
                          onClick={() => handleWishlist(product._id)}
                          disabled={processingId === product._id}
                          aria-label={
                            saved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-black/70 backdrop-blur-sm flex items-center justify-center border border-white/10 hover:border-[#d6bd91] transition disabled:opacity-50"
                        >
                          <Heart
                            size={20}
                            className={
                              saved
                                ? "fill-red-500 text-red-500"
                                : "text-white hover:text-red-400"
                            }
                          />
                        </button>

                        {/* View Product */}
                        <Link
                          to={`/products/${product._id}`}
                          className="absolute bottom-0 left-0 right-0 bg-[#d6bd91] text-black py-4 flex items-center justify-center gap-2 text-xs uppercase tracking-widest translate-y-full group-hover:translate-y-0 transition duration-300"
                        >
                          <ShoppingBag size={16} />
                          View Product
                        </Link>
                      </div>

                      {/* Product Details */}
                      <div className="pt-5">
                        <p className="text-gray-500 text-xs mb-2">
                          {product.category}
                        </p>

                        <h3 className="font-['Cormorant_Garamond'] text-2xl">
                          {product.name}
                        </h3>

                        <p className="text-[#d6bd91] mt-2 text-sm">
                          LKR {Number(product.price || 0).toLocaleString("en-LK")}
                        </p>

                        <p className="text-gray-500 text-xs mt-2">
                          {Number(product.stock) > 0 && product.isAvailable !== false
                            ? `${product.stock} items available`
                            : "Out of Stock"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-24">
                <h3 className="font-['Cormorant_Garamond'] text-3xl">
                  No Products Found
                </h3>

                <p className="text-gray-400 text-sm mt-3">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 inline-flex items-center gap-2 border border-[#d6bd91] text-[#d6bd91] px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#d6bd91] hover:text-black transition"
                >
                  <RotateCcw size={14} />
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
