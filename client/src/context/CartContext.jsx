
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext();

const CART_KEY = "fashora-cart";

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

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Add product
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

  // Remove product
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
