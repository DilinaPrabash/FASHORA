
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
    description: "An elegant look for your evening",
    message: "Suggest a stylish outfit for a date night.",
  },
  {
    icon: Sparkles,
    title: "Casual Style",
    description: "Comfortable everyday fashion",
    message: "Suggest a comfortable and stylish casual outfit.",
  },
  {
    icon: Heart,
    title: "Special Occasion",
    description: "Make your special day memorable",
    message: "Suggest an elegant outfit for a special occasion.",
  },
];

export default function AIFashionStylist() {
  const { addToCart } = useCart();

  // Customer preference
  const [selectedGender, setSelectedGender] = useState(null);

  // Chat messages
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cartFeedback, setCartFeedback] = useState({});

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  // Welcome messages
  const welcomeMessages = {
    Women:
      "Welcome to FASHORA AI Fashion Stylist! ✨\n\nLet's discover your perfect look. I'll help you explore beautiful women's fashion and matching unisex pieces from our collection. What occasion are we styling for?",

    Men:
      "Welcome to FASHORA AI Fashion Stylist! ✨\n\nLet's discover your perfect look. I'll help you explore stylish men's fashion and matching unisex pieces from our collection. What occasion are we styling for?",

    All:
      "Welcome to FASHORA AI Fashion Stylist! ✨\n\nLet's explore the world of FASHORA together. I'll recommend styles from our entire collection. What kind of look are you searching for?",
  };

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
      { role: "user", content: message },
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
          data.message || "Unable to get a response. Please try again."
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

  // Reset conversation but keep preference
  const resetChat = () => {
    if (loading || !selectedGender) return;

    const resetMessages = {
      Women:
        "Hello again! ✨ Let's create another beautiful look. What are we styling today?",

      Men:
        "Hello again! ✨ Let's create another stylish look. What are we styling today?",

      All:
        "Hello again! ✨ Let's discover another amazing look from FASHORA. What are we styling today?",
    };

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

  // Format AI response
  const formatMessage = (content) => {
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

  // Get available sizes
  const getAvailableSizes = (product) => {
    if (!Array.isArray(product.sizes)) return [];

    return product.sizes.filter(
      (size) =>
        typeof size === "string" &&
        size.trim() !== "" &&
        !/^none$/i.test(size.trim())
    );
  };

  // Add product to cart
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

  // Premium product card
  const ProductCard = ({ product }) => {
    const sizes = getAvailableSizes(product);
    const selectedSize = selectedSizes[product.id] || "";
    const feedback = cartFeedback[product.id];

    const stock = Number(product.stock) || 0;
    const isAvailable = stock > 0;

    return (
      <article className="group bg-[#151515] border border-white/10 rounded-2xl overflow-hidden hover:border-[#d6bd91]/50 transition-all duration-500 hover:-translate-y-1">

        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#202020]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag
                size={40}
                className="text-[#d6bd91]/40"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

          <span
            className={`absolute top-4 left-4 text-[9px] uppercase tracking-[0.18em] px-3 py-2 rounded-full backdrop-blur-md ${
              isAvailable
                ? "bg-black/70 text-green-400 border border-green-400/20"
                : "bg-black/70 text-red-400 border border-red-400/20"
            }`}
          >
            {isAvailable ? "● In Stock" : "● Out of Stock"}
          </span>

          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/80">
              FASHORA Selection
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[9px] text-[#d6bd91] uppercase tracking-[0.22em]">
              {product.category}
            </span>

            <Star
              size={13}
              className="text-[#d6bd91]/60"
            />
          </div>

          <h3 className="text-white text-base font-medium leading-6 min-h-12">
            {product.name}
          </h3>

          <p className="text-[#d6bd91] font-semibold text-lg mt-2">
            LKR {Number(product.price).toLocaleString("en-LK")}
          </p>

          <div className="h-px bg-white/10 my-4" />

          {/* Sizes */}
          {sizes.length > 0 ? (
            <div>
              <p className="text-[9px] text-gray-400 uppercase tracking-[0.2em] mb-3">
                Select Your Size
              </p>

              <div className="flex flex-wrap gap-2">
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
                    className={`min-w-10 h-10 px-3 rounded-lg border text-xs transition-all duration-200 disabled:opacity-40 ${
                      selectedSize === size
                        ? "bg-[#d6bd91] text-black border-[#d6bd91]"
                        : "bg-transparent border-white/15 text-gray-300 hover:border-[#d6bd91] hover:text-[#d6bd91]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[10px] text-gray-400">
              Size: <span className="text-white">One Size</span>
            </p>
          )}

          {/* Stock */}
          <p className="text-[10px] text-gray-500 mt-4">
            {stock > 0
              ? `${stock} items available`
              : "Currently unavailable"}
          </p>

          {/* Cart button */}
          <button
            type="button"
            onClick={() => handleAddToCart(product)}
            disabled={!isAvailable}
            className="w-full mt-4 py-3.5 px-3 rounded-lg bg-[#d6bd91] text-black text-[10px] uppercase tracking-[0.17em] font-semibold flex items-center justify-center gap-2 hover:bg-white transition-all duration-300 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={15} />
            {isAvailable ? "Add to Cart" : "Out of Stock"}
            {isAvailable && <ArrowRight size={14} />}
          </button>

          {/* Feedback */}
          {feedback?.message && (
            <p
              className={`text-[10px] mt-3 text-center ${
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

      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute w-72 h-72 bg-[#d6bd91]/5 blur-[100px] rounded-full -top-32 left-1/2 -translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-5 md:px-10 py-14 md:py-20 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full border border-[#d6bd91]/40 bg-[#d6bd91]/10 flex items-center justify-center shadow-[0_0_40px_rgba(214,189,145,0.08)]">
              <Sparkles size={29} className="text-[#d6bd91]" />
            </div>
          </div>

          <p className="text-[#d6bd91] text-[10px] md:text-xs tracking-[0.4em] uppercase mb-4">
            Your Personal Fashion Experience
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-wide">
            AI Fashion{" "}
            <span className="text-[#d6bd91]">Stylist</span>
          </h1>

          <p className="text-gray-400 mt-5 text-sm md:text-base max-w-xl mx-auto leading-7">
            Discover your personal style with intelligent fashion
            recommendations curated from the FASHORA collection.
          </p>

          <div className="flex items-center justify-center gap-3 mt-7">
            <span className="h-px w-10 bg-[#d6bd91]/40" />
            <span className="text-[#d6bd91]/70 text-[9px] uppercase tracking-[0.3em]">
              Style begins with you
            </span>
            <span className="h-px w-10 bg-[#d6bd91]/40" />
          </div>
        </div>
      </section>

      {/* Chat */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#111111] shadow-[0_20px_80px_rgba(0,0,0,0.35)]">

          {/* Chat Header */}
          <div className="flex items-center justify-between px-5 md:px-7 py-5 border-b border-white/10 bg-[#151515]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                <Bot className="text-[#d6bd91]" size={22} />
              </div>

              <div>
                <h2 className="font-medium text-white text-sm">
                  FASHORA Stylist
                </h2>

                <div className="flex items-center gap-2 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />

                  <span className="text-[10px] text-gray-500 tracking-wide">
                    AI Assistant
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">

              {selectedGender && (
                <button
                  type="button"
                  onClick={changePreference}
                  disabled={loading}
                  className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-gray-400 hover:text-[#d6bd91] transition disabled:opacity-40"
                >
                  <Sparkles size={14} />
                  <span className="hidden sm:inline">
                    Change Style
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={resetChat}
                disabled={loading || !selectedGender}
                className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-gray-400 hover:text-[#d6bd91] transition disabled:opacity-40"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            </div>
          </div>

          {/* Message Area */}
          <div className="h-[500px] md:h-[620px] overflow-y-auto p-4 sm:p-6 md:p-8 space-y-7">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-9 h-9 shrink-0 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                    <Bot size={18} className="text-[#d6bd91]" />
                  </div>
                )}

                <div
                  className={
                    message.role === "assistant"
                      ? "flex-1 min-w-0"
                      : "max-w-[85%] md:max-w-[75%]"
                  }
                >
                  <div
                    className={`px-4 sm:px-5 py-4 rounded-2xl text-sm leading-7 ${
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
                      <div className="mt-7">
                        <div className="flex items-center justify-between mb-5">
                          <div>
                            <div className="flex items-center gap-2">
                              <Sparkles
                                size={16}
                                className="text-[#d6bd91]"
                              />

                              <h3 className="text-xs text-[#d6bd91] uppercase tracking-[0.2em]">
                                Recommended for you
                              </h3>
                            </div>

                            <p className="text-[10px] text-gray-500 mt-2">
                              Handpicked from the FASHORA collection
                            </p>
                          </div>

                          <span className="text-[10px] text-gray-500 border border-white/10 px-3 py-1.5 rounded-full">
                            {message.products.length}{" "}
                            {message.products.length === 1
                              ? "Item"
                              : "Items"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  <div className="w-9 h-9 shrink-0 rounded-full bg-white/10 border border-white/10 flex items-center justify-center">
                    <User size={17} className="text-gray-300" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/20 flex items-center justify-center">
                  <Bot size={18} className="text-[#d6bd91]" />
                </div>

                <div className="bg-[#1a1a1a] border border-white/5 px-5 py-4 rounded-2xl flex items-center gap-3">
                  <LoaderCircle
                    size={17}
                    className="animate-spin text-[#d6bd91]"
                  />

                  <span className="text-xs text-gray-400">
                    Creating your perfect look...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {selectedGender && messages.length === 1 && (
            <div className="px-5 md:px-8 pb-7">
              <p className="text-[9px] uppercase tracking-[0.25em] text-gray-500 mb-4">
                Explore your style
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.title}
                      onClick={() => sendMessage(item.message)}
                      disabled={loading}
                      className="group flex items-start gap-3 p-4 text-left rounded-xl border border-white/10 bg-[#171717] hover:border-[#d6bd91]/40 hover:bg-[#d6bd91]/5 transition-all duration-300 disabled:opacity-40"
                    >
                      <div className="w-9 h-9 shrink-0 rounded-lg bg-[#d6bd91]/10 flex items-center justify-center">
                        <Icon
                          size={17}
                          className="text-[#d6bd91]"
                        />
                      </div>

                      <div>
                        <p className="text-xs text-gray-200 group-hover:text-[#d6bd91] transition">
                          {item.title}
                        </p>

                        <p className="text-[10px] text-gray-500 mt-1 leading-5">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 md:p-6 border-t border-white/10 bg-[#151515]">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-3"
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
                className="flex-1 min-w-0 bg-[#202020] border border-white/10 rounded-xl px-4 py-4 text-sm text-white placeholder-gray-500 outline-none focus:border-[#d6bd91]/60 transition disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading || !selectedGender}
                className="w-12 h-12 shrink-0 rounded-xl bg-[#d6bd91] text-black flex items-center justify-center hover:bg-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>

            <p className="text-center text-[9px] text-gray-600 mt-3 tracking-wide">
              AI-powered personal styling · FASHORA
            </p>
          </div>
        </div>
      </main>

      {/* Welcome Selection Modal */}
      {!selectedGender && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#111111] border border-[#d6bd91]/30 rounded-3xl overflow-hidden shadow-[0_20px_100px_rgba(0,0,0,0.8)] my-auto">

            {/* Decorative Background */}
            <div className="absolute w-72 h-72 bg-[#d6bd91]/10 blur-[100px] rounded-full -top-32 left-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="relative p-6 sm:p-10">

              {/* Logo */}
              <div className="text-center mb-8">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[0.2em] text-[#d6bd91]">
                  FASHORA
                </h2>

                <p className="text-[9px] tracking-[0.4em] text-gray-500 mt-2">
                  AI FASHION STYLIST
                </p>
              </div>

              {/* Welcome Text */}
              <div className="text-center mb-8">
                <Sparkles
                  size={24}
                  className="text-[#d6bd91] mx-auto mb-4"
                />

                <h1 className="text-2xl sm:text-3xl text-white font-medium">
                  Discover Your Style
                </h1>

                <p className="text-gray-400 text-sm mt-3 leading-6 max-w-md mx-auto">
                  Let's create something beautiful together.
                  Who are we styling today?
                </p>
              </div>

              {/* Gender Options */}
              <div className="grid grid-cols-2 gap-4">

                {/* Women */}
                <button
                  type="button"
                  onClick={() => selectGender("Women")}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#382b2c] to-[#171313] p-5 sm:p-8 text-center hover:border-[#d6bd91] hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/30 flex items-center justify-center group-hover:bg-[#d6bd91]/20 transition">
                    <Venus
                      size={34}
                      className="text-[#d6bd91]"
                    />
                  </div>

                  <h3 className="text-white text-lg font-medium mt-5 tracking-widest">
                    WOMEN
                  </h3>

                  <p className="text-gray-400 text-[10px] sm:text-xs mt-2">
                    Explore Women's Fashion
                  </p>

                  <ArrowRight
                    size={16}
                    className="text-[#d6bd91] mx-auto mt-5 opacity-0 group-hover:opacity-100 transition"
                  />
                </button>

                {/* Men */}
                <button
                  type="button"
                  onClick={() => selectGender("Men")}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#252e38] to-[#12171c] p-5 sm:p-8 text-center hover:border-[#d6bd91] hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#d6bd91]/10 border border-[#d6bd91]/30 flex items-center justify-center group-hover:bg-[#d6bd91]/20 transition">
                    <Mars
                      size={34}
                      className="text-[#d6bd91]"
                    />
                  </div>

                  <h3 className="text-white text-lg font-medium mt-5 tracking-widest">
                    MEN
                  </h3>

                  <p className="text-gray-400 text-[10px] sm:text-xs mt-2">
                    Explore Men's Fashion
                  </p>

                  <ArrowRight
                    size={16}
                    className="text-[#d6bd91] mx-auto mt-5 opacity-0 group-hover:opacity-100 transition"
                  />
                </button>
              </div>

              {/* Explore All */}
              <button
                type="button"
                onClick={() => selectGender("All")}
                className="w-full mt-4 py-4 rounded-xl border border-[#d6bd91]/40 bg-[#d6bd91]/5 text-[#d6bd91] hover:bg-[#d6bd91] hover:text-black transition-all duration-300"
              >
                <span className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.2em]">
                  <Globe2 size={16} />
                  EXPLORE ALL COLLECTIONS
                </span>
              </button>

              <p className="text-center text-[9px] text-gray-600 mt-6 tracking-wider">
                YOUR STYLE. YOUR CHOICE. YOUR FASHORA.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
