
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext();

const CART_KEY = "fashora-cart";
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get a consistent variant identity
const getColor = (item) => item.selectedColor || "";
const getSize = (item) => item.selectedSize || "";

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to load cart:", error);
      return [];
    }
  });

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Get authentication token
  const getToken = () => localStorage.getItem("token");

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Fetch wishlist from backend
  const fetchWishlist = async () => {
    const token = getToken();

    if (!token) {
      setWishlist([]);
      return;
    }

    try {
      setWishlistLoading(true);

      const response = await fetch(`${API_URL}/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load wishlist");
      }

      setWishlist(data.wishlist || []);
    } catch (error) {
      console.error("Wishlist loading error:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  // Load wishlist when provider mounts
  useEffect(() => {
    if (getToken()) {
      fetchWishlist();
    }
  }, []);

  // Add product to wishlist
  const addToWishlist = async (productId) => {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Please login to add products to your wishlist.",
      };
    }

    try {
      const response = await fetch(`${API_URL}/wishlist/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add to wishlist");
      }

      await fetchWishlist();

      return {
        success: true,
        message: data.message || "Added to wishlist!",
      };
    } catch (error) {
      console.error("Add wishlist error:", error);

      return {
        success: false,
        message: error.message || "Failed to add to wishlist.",
      };
    }
  };

  // Remove product from wishlist
  const removeFromWishlist = async (productId) => {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Please login first.",
      };
    }

    try {
      const response = await fetch(
        `${API_URL}/wishlist/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove product");
      }

      await fetchWishlist();

      return {
        success: true,
        message: data.message || "Removed from wishlist!",
      };
    } catch (error) {
      console.error("Remove wishlist error:", error);

      return {
        success: false,
        message: error.message || "Failed to remove product.",
      };
    }
  };

  // Check whether product is in wishlist
  const isInWishlist = (productId) => {
    return wishlist.some(
      (item) => (item._id || item.id) === productId
    );
  };

  // Add product to cart
  const addToCart = (product) => {
    const stock = Number(product.stock);
    const requestedQuantity = Number(product.quantity);

    if (
      !Number.isFinite(stock) ||
      stock <= 0 ||
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1
    ) {
      return {
        success: false,
        message: "This product is currently unavailable.",
      };
    }

    const existingProduct = cartItems.find(
      (item) =>
        item.id === product.id &&
        getColor(item) === getColor(product) &&
        getSize(item) === getSize(product)
    );

    const currentQuantity = existingProduct
      ? Number(existingProduct.quantity) || 0
      : 0;

    const newQuantity = currentQuantity + requestedQuantity;

    if (newQuantity > stock) {
      return {
        success: false,
        message: `Only ${stock} items are available. You already have ${currentQuantity} in your cart.`,
      };
    }

    if (existingProduct) {
      setCartItems((previousItems) =>
        previousItems.map((item) =>
          item.id === product.id &&
          getColor(item) === getColor(product) &&
          getSize(item) === getSize(product)
            ? { ...item, quantity: newQuantity, stock }
            : item
        )
      );
    } else {
      setCartItems((previousItems) => [
        ...previousItems,
        {
          ...product,
          selectedColor: getColor(product),
          selectedSize: getSize(product),
          quantity: requestedQuantity,
        },
      ]);
    }

    return {
      success: true,
      message: "Product added to cart successfully!",
    };
  };

  // Remove product from cart
  const removeFromCart = (
    productId,
    selectedColor = "",
    selectedSize = ""
  ) => {
    setCartItems((previousItems) =>
      previousItems.filter(
        (item) =>
          !(
            item.id === productId &&
            getColor(item) === selectedColor &&
            getSize(item) === selectedSize
          )
      )
    );
  };

  // Update quantity
  const updateQuantity = (
    productId,
    selectedColor = "",
    selectedSize = "",
    quantity
  ) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    setCartItems((previousItems) =>
      previousItems.map((item) => {
        if (
          item.id === productId &&
          getColor(item) === selectedColor &&
          getSize(item) === selectedSize
        ) {
          const stock = Number(item.stock);

          if (!Number.isFinite(stock) || stock <= 0) {
            return item;
          }

          return {
            ...item,
            quantity: Math.min(quantity, stock),
          };
        }

        return item;
      })
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  // Cart total
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,

        // Wishlist
        wishlist,
        wishlistLoading,
        fetchWishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
