import { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Bot,
  User,
  RotateCcw,
  Shirt,
  Heart,
  LoaderCircle,
  ShoppingBag,
  Check,
  ArrowRight,
  Star,
  Venus,
  Mars,
  Globe2,
} from "lucide-react";

import { useCart } from "../context/CartContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const suggestions = [
  {
    icon: Shirt,
    title: "Date Night",
    description: "An elegant evening look",
    message: "Suggest a stylish outfit for a date night.",
  },
  {
    icon: Sparkles,
    title: "Casual Style",
    description: "Everyday fashion",
    message: "Suggest a comfortable and stylish casual outfit.",
  },
  {
    icon: Heart,
    title: "Special Occasion",
    description: "A memorable look",
    message: "Suggest an elegant outfit for a special occasion.",
  },
];

const welcomeMessages = {
  Women:
    "Welcome to FASHORA AI Fashion Stylist! ✨\n\nI'll help you explore women's fashion and matching unisex pieces. What occasion are we styling for?",

  Men:
    "Welcome to FASHORA AI Fashion Stylist! ✨\n\nI'll help you explore men's fashion and matching unisex pieces. What occasion are we styling for?",

  All:
    "Welcome to FASHORA AI Fashion Stylist! ✨\n\nLet's explore the entire FASHORA collection. What kind of look are you searching for?",
};

const resetMessages = {
  Women:
    "Hello again! ✨ Let's create another beautiful look. What are we styling today?",

  Men:
    "Hello again! ✨ Let's create another stylish look. What are we styling today?",

  All:
    "Hello again! ✨ Let's discover another amazing look. What are we styling today?",
};

const getAvailableSizes = (product) => {
  if (!Array.isArray(product.sizes)) return [];

  return product.sizes.filter(
    (size) =>
      typeof size === "string" &&
      size.trim() !== "" &&
      !/^none$/i.test(size.trim())
  );
};

const formatMessage = (content = "") => {
  return content.split("\n").map((line, index) => {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      return <div key={index} className="h-2" />;
    }

    const formattedLine = trimmedLine.replace(
      /\*\*(.*?)\*\*/g,
      "$1"
    );

    if (
      trimmedLine.startsWith("* ") ||
      trimmedLine.startsWith("- ")
    ) {
      return (
        <div key={index} className="flex gap-2 ml-2 my-1">
          <span className="text-[#d6bd91]">•</span>
          <span>{formattedLine.slice(2)}</span>
        </div>
      );
    }

    return <p key={index}>{formattedLine}</p>;
  });
};

export default function AIFashionStylist() {
  const { addToCart } = useCart();

  const [selectedGender, setSelectedGender] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cartFeedback, setCartFeedback] = useState({});

  const chatAreaRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll only inside the chat window
  useEffect(() => {
    const chatArea = chatAreaRef.current;

    if (!chatArea) return;

    chatArea.scrollTo({
      top: chatArea.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Select customer preference
  const selectGender = (gender) => {
    setSelectedGender(gender);

    setMessages([
      {
        role: "assistant",
        content: welcomeMessages[gender],
        products: [],
      },
    ]);

    setInput("");
    setSelectedSizes({});
    setCartFeedback({});
  };

  // Change customer preference
  const changePreference = () => {
    if (loading) return;

    setSelectedGender(null);
    setMessages([]);
    setInput("");
    setSelectedSizes({});
    setCartFeedback({});
  };

  // Send message to AI
  const sendMessage = async (customMessage) => {
    const message = (customMessage || input).trim();

    if (!message || loading || !selectedGender) return;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: message,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          gender: selectedGender,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to get a response."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
          products: Array.isArray(data.products)
            ? data.products
            : [],
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "I'm sorry! Our fashion assistant is temporarily unavailable. Please try again in a moment.",
          products: [],
        },
      ]);

      console.error("AI Stylist Error:", error);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // Start a new conversation
  const resetChat = () => {
    if (loading || !selectedGender) return;

    setMessages([
      {
        role: "assistant",
        content: resetMessages[selectedGender],
        products: [],
      },
    ]);

    setInput("");
    setSelectedSizes({});
    setCartFeedback({});
  };

  // Add recommended product to cart
  const handleAddToCart = (product) => {
    const sizes = getAvailableSizes(product);

    const selectedSize = sizes.length
      ? selectedSizes[product.id] || ""
      : "One Size";

    if (sizes.length > 0 && !selectedSize) {
      setCartFeedback((previous) => ({
        ...previous,
        [product.id]: {
          type: "error",
          message: "Please select a size first.",
        },
      }));

      return;
    }

    const result = addToCart({
      ...product,
      id: product.id,
      selectedSize,
      quantity: 1,
    });

    setCartFeedback((previous) => ({
      ...previous,
      [product.id]: {
        type: result?.success ? "success" : "error",
        message: result?.success
          ? "Added to your cart!"
          : result?.message || "Unable to add this product.",
      },
    }));
  };

  // Compact premium product card
  const ProductCard = ({ product }) => {
    const sizes = getAvailableSizes(product);
    const selectedSize = selectedSizes[product.id] || "";
    const feedback = cartFeedback[product.id];

    const stock = Number(product.stock) || 0;
    const isAvailable = stock > 0;

    return (
      <article className="group bg-[#181818] border border-white/10 rounded-xl overflow-hidden hover:border-[#d6bd91]/50 transition-all duration-300">
        {/* Product Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[#202020]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag
                size={32}
                className="text-[#d6bd91]/40"
              />
            </div>
          )}

          <span
            className={`absolute top-2 left-2 text-[10px] px-2.5 py-1 rounded-full backdrop-blur-md ${
              isAvailable
                ? "bg-black/75 text-green-400"
                : "bg-black/75 text-red-400"
            }`}
          >
            {isAvailable ? "● In Stock" : "● Out of Stock"}
          </span>
        </div>

        {/* Product Details */}
        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-[#d6bd91] uppercase tracking-widest">
              {product.category}
            </span>

            <Star
              size={13}
              className="text-[#d6bd91]/60"
            />
          </div>

          <h3 className="text-white text-sm font-medium leading-5">
            {product.name}
          </h3>

          <p className="text-[#d6bd91] font-semibold text-base mt-1">
            LKR {Number(product.price).toLocaleString("en-LK")}
          </p>

          <div className="h-px bg-white/10 my-3" />

          {/* Size Selection */}
          {sizes.length > 0 ? (
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">
                Select Size
              </p>

              <div className="flex flex-wrap gap-1.5">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => {
                      setSelectedSizes((previous) => ({
                        ...previous,
                        [product.id]: size,
                      }));

                      setCartFeedback((previous) => ({
                        ...previous,
                        [product.id]: null,
                      }));
                    }}
                    className={`min-w-8 h-8 px-2 rounded-md border text-xs transition disabled:opacity-40 ${
                      selectedSize === size
                        ? "bg-[#d6bd91] text-black border-[#d6bd91]"
                        : "border-white/15 text-gray-300 hover:border-[#d6bd91]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400">
              Size: <span className="text-white">One Size</span>
            </p>
          )}

          <p className="text-[11px] text-gray-500 mt-3">
            {stock > 0
              ? `${stock} items available`
              : "Currently unavailable"}
          </p>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={() => handleAddToCart(product)}
            disabled={!isAvailable}
            className="w-full mt-3 py-2.5 px-3 rounded-lg bg-[#d6bd91] text-black text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:bg-white transition disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={14} />
            {isAvailable ? "Add to Cart" : "Out of Stock"}
            {isAvailable && <ArrowRight size={14} />}
          </button>

          {feedback?.message && (
            <p
              className={`text-xs mt-2 text-center ${
                feedback.type === "success"
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {feedback.type === "success" && (
                <Check size={12} className="inline mr-1" />
              )}
              {feedback.message}
            </p>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white">
      {/* Compact Page Header */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute w-56 h-56 bg-[#d6bd91]/5 blur-[90px] rounded-full -top-24 left-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-5 py-7 md:py-9 text-center">
          <div className="flex justify-center mb-3">
            <div className="w-11 h-11 rounded-full border border-[#d6bd91]/30 bg-[#d6bd91]/10 flex items-center justify-center">
              <Sparkles
                size={22}
                className="text-[#d6bd91]"
              />
            </div>
          </div>

          <p className="text-[#d6bd91] text-[10px] tracking-[0.3em] uppercase mb-2">
            Personal Fashion Experience
          </p>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-wide">
            AI Fashion{" "}
            <span className="text-[#d6bd91]">Stylist</span>
          </h1>

          <p className="text-gray-400 mt-2 text-sm max-w-lg mx-auto leading-6">
            Discover your personal style with intelligent
            recommendations from the FASHORA collection.
          </p>
        </div>
      </section>

      {/* Chat Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 md:py-7">
        <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#111111] shadow-[0_15px_50px_rgba(0,0,0,0.3)]">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 px-4 md:px-5 py-3 border-b border-white/10 bg-[#151515]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                <Bot
                  className="text-[#d6bd91]"
                  size={20}
                />
              </div>

              <div>
                <h2 className="font-medium text-white text-sm">
                  FASHORA Stylist
                </h2>

                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />

                  <span className="text-[10px] text-gray-400">
                    AI Assistant
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {selectedGender && (
                <button
                  type="button"
                  onClick={changePreference}
                  disabled={loading}
                  title="Change Style"
                  aria-label="Change Style"
                  className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-400 hover:text-[#d6bd91] transition disabled:opacity-40"
                >
                  <Sparkles size={15} />
                  <span className="hidden sm:inline">
                    Change Style
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={resetChat}
                disabled={loading || !selectedGender}
                title="New Chat"
                aria-label="New Chat"
                className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-400 hover:text-[#d6bd91] transition disabled:opacity-40"
              >
                <RotateCcw size={15} />
                <span className="hidden sm:inline">
                  New Chat
                </span>
              </button>
            </div>
          </div>

          {/* Compact Scrollable Message Area */}
          <div
            ref={chatAreaRef}
            className="h-[320px] sm:h-[360px] md:h-[400px] overflow-y-auto overscroll-contain p-4 md:p-5 space-y-5"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-2.5 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                    <Bot
                      size={16}
                      className="text-[#d6bd91]"
                    />
                  </div>
                )}

                <div
                  className={
                    message.role === "assistant"
                      ? "flex-1 min-w-0"
                      : "max-w-[85%] md:max-w-[75%]"
                  }
                >
                  {/* Message Bubble */}
                  <div
                    className={`px-4 py-3 rounded-xl text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-[#d6bd91] text-black rounded-br-sm"
                        : "bg-[#1a1a1a] border border-white/5 text-gray-300 rounded-bl-sm"
                    }`}
                  >
                    <div className="space-y-1">
                      {formatMessage(message.content)}
                    </div>
                  </div>

                  {/* Product Recommendations */}
                  {message.role === "assistant" &&
                    message.products?.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <Sparkles
                                size={15}
                                className="text-[#d6bd91]"
                              />

                              <h3 className="text-xs text-[#d6bd91] uppercase tracking-wider">
                                Recommended for you
                              </h3>
                            </div>

                            <p className="text-[10px] text-gray-500 mt-1">
                              From the FASHORA collection
                            </p>
                          </div>

                          <span className="text-[10px] text-gray-400 border border-white/10 px-2.5 py-1 rounded-full">
                            {message.products.length}{" "}
                            {message.products.length === 1
                              ? "Item"
                              : "Items"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {message.products.map((product) => (
                            <ProductCard
                              key={product.id}
                              product={product}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                </div>

                {message.role === "user" && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-white/10 border border-white/10 flex items-center justify-center">
                    <User
                      size={16}
                      className="text-gray-300"
                    />
                  </div>
                )}
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                  <Bot
                    size={16}
                    className="text-[#d6bd91]"
                  />
                </div>

                <div className="bg-[#1a1a1a] border border-white/5 px-4 py-3 rounded-xl flex items-center gap-2">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-[#d6bd91]"
                  />

                  <span className="text-xs text-gray-400">
                    Creating your perfect look...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggestions */}
          {selectedGender && messages.length === 1 && (
            <div className="px-4 md:px-5 pb-4">
              <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">
                Explore your style
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.title}
                      onClick={() => sendMessage(item.message)}
                      disabled={loading}
                      className="group flex items-center gap-2.5 p-3 text-left rounded-xl border border-white/10 bg-[#171717] hover:border-[#d6bd91]/40 hover:bg-[#d6bd91]/5 transition-all duration-300 disabled:opacity-40"
                    >
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-[#d6bd91]/10 flex items-center justify-center">
                        <Icon
                          size={16}
                          className="text-[#d6bd91]"
                        />
                      </div>

                      <div>
                        <p className="text-xs text-gray-200 group-hover:text-[#d6bd91] transition">
                          {item.title}
                        </p>

                        <p className="text-[10px] text-gray-500 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Compact Input */}
          <div className="p-3 md:p-4 border-t border-white/10 bg-[#151515]">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={
                  selectedGender
                    ? "Ask me about your perfect outfit..."
                    : "Choose your style to get started..."
                }
                maxLength={500}
                disabled={loading || !selectedGender}
                className="flex-1 min-w-0 bg-[#202020] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-[#d6bd91]/60 transition disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading || !selectedGender}
                className="w-11 h-11 shrink-0 rounded-xl bg-[#d6bd91] text-black flex items-center justify-center hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                <Send size={17} />
              </button>
            </form>

            <p className="text-center text-[10px] text-gray-500 mt-2">
              AI-powered personal styling · FASHORA
            </p>
          </div>
        </div>
      </main>

      {/* Style Selection Modal */}
      {!selectedGender && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#111111] border border-[#d6bd91]/30 rounded-2xl overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.8)] my-auto">
            <div className="absolute w-48 h-48 bg-[#d6bd91]/10 blur-[80px] rounded-full -top-24 left-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="relative p-5 sm:p-7">
              {/* Logo */}
              <div className="text-center mb-5">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[0.2em] text-[#d6bd91]">
                  FASHORA
                </h2>

                <p className="text-[9px] tracking-[0.3em] text-gray-500 mt-1">
                  AI FASHION STYLIST
                </p>
              </div>

              {/* Welcome */}
              <div className="text-center mb-5">
                <Sparkles
                  size={20}
                  className="text-[#d6bd91] mx-auto mb-2"
                />

                <h1 className="text-xl sm:text-2xl text-white font-medium">
                  Discover Your Style
                </h1>

                <p className="text-gray-400 text-sm mt-2 leading-5">
                  Let's create something beautiful together.
                  <br />
                  Who are we styling today?
                </p>
              </div>

              {/* Style Options */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => selectGender("Women")}
                  className="group rounded-xl border border-white/10 bg-gradient-to-br from-[#382b2c] to-[#171313] p-4 sm:p-5 text-center hover:border-[#d6bd91] transition-all duration-300"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/30 flex items-center justify-center">
                    <Venus
                      size={25}
                      className="text-[#d6bd91]"
                    />
                  </div>

                  <h3 className="text-white text-sm font-medium mt-3 tracking-widest">
                    WOMEN
                  </h3>

                  <p className="text-gray-400 text-[10px] sm:text-xs mt-1">
                    Women's Fashion
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectGender("Men")}
                  className="group rounded-xl border border-white/10 bg-gradient-to-br from-[#252e38] to-[#12171c] p-4 sm:p-5 text-center hover:border-[#d6bd91] transition-all duration-300"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/30 flex items-center justify-center">
                    <Mars
                      size={25}
                      className="text-[#d6bd91]"
                    />
                  </div>

                  <h3 className="text-white text-sm font-medium mt-3 tracking-widest">
                    MEN
                  </h3>

                  <p className="text-gray-400 text-[10px] sm:text-xs mt-1">
                    Men's Fashion
                  </p>
                </button>
              </div>

              {/* Explore All */}
              <button
                type="button"
                onClick={() => selectGender("All")}
                className="w-full mt-3 py-3 rounded-xl border border-[#d6bd91]/40 bg-[#d6bd91]/5 text-[#d6bd91] hover:bg-[#d6bd91] hover:text-black transition-all duration-300"
              >
                <span className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider">
                  <Globe2 size={15} />
                  EXPLORE ALL COLLECTIONS
                </span>
              </button>

              <p className="text-center text-[9px] text-gray-600 mt-4 tracking-wider">
                YOUR STYLE. YOUR CHOICE. YOUR FASHORA.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}