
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
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const suggestions = [
  {
    icon: Shirt,
    title: "Date Night Outfit",
    message: "Suggest a stylish outfit for a date night.",
  },
  {
    icon: Sparkles,
    title: "Casual Style",
    message: "Suggest a comfortable and stylish casual outfit.",
  },
  {
    icon: Heart,
    title: "Special Occasion",
    message: "Suggest an elegant outfit for a special occasion.",
  },
];

export default function AIFashionStylist() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! Welcome to FASHORA AI Fashion Stylist. ✨\n\nI'm here to help you discover your perfect style. Tell me what occasion you're dressing for, your preferred fashion style, or what kind of outfit you're looking for.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (customMessage) => {
    const message = (customMessage || input).trim();

    if (!message || loading) return;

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
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "I'm sorry! Something went wrong while connecting to our fashion assistant. Please try again in a moment.",
        },
      ]);

      console.error("AI Stylist Error:", error);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const resetChat = () => {
    if (loading) return;

    setMessages([
      {
        role: "assistant",
        content:
          "Hello again! ✨ What look are we creating today? Tell me your style and I'll help you find the perfect outfit from FASHORA.",
      },
    ]);

    setInput("");
  };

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

      if (trimmedLine.startsWith("* ") || trimmedLine.startsWith("- ")) {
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

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white">
      {/* Header */}
      <section className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-10 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-full border border-[#d6bd91]/40 bg-[#d6bd91]/10 flex items-center justify-center">
              <Sparkles size={27} className="text-[#d6bd91]" />
            </div>
          </div>

          <p className="text-[#d6bd91] text-xs tracking-[0.35em] uppercase mb-3">
            Personal Fashion Experience
          </p>

          <h1 className="text-4xl md:text-5xl font-semibold tracking-wide">
            AI Fashion <span className="text-[#d6bd91]">Stylist</span>
          </h1>

          <p className="text-gray-400 mt-4 text-sm md:text-base max-w-xl mx-auto">
            Discover your personal style with intelligent fashion
            recommendations from the FASHORA collection.
          </p>
        </div>
      </section>

      {/* Chat Area */}
      <main className="max-w-5xl mx-auto px-4 md:px-8 py-8">
        <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#111111] shadow-2xl">

          {/* Chat Header */}
          <div className="flex items-center justify-between px-5 md:px-7 py-5 border-b border-white/10 bg-[#151515]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#d6bd91]/15 flex items-center justify-center">
                <Bot className="text-[#d6bd91]" size={23} />
              </div>

              <div>
                <h2 className="font-medium text-white">
                  FASHORA Stylist
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-400">
                    AI Assistant
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={resetChat}
              disabled={loading}
              className="flex items-center gap-2 text-xs text-gray-400 hover:text-[#d6bd91] transition disabled:opacity-40"
            >
              <RotateCcw size={15} />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>

          {/* Messages */}
          <div className="h-[480px] md:h-[540px] overflow-y-auto p-5 md:p-8 space-y-6">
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
                  <div className="w-9 h-9 shrink-0 rounded-full bg-[#d6bd91]/15 flex items-center justify-center">
                    <Bot size={19} className="text-[#d6bd91]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] md:max-w-[78%] px-4 py-4 rounded-2xl text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-[#d6bd91] text-black rounded-br-sm"
                      : "bg-[#1d1d1d] border border-white/5 text-gray-200 rounded-bl-sm"
                  }`}
                >
                  <div className="space-y-1">
                    {formatMessage(message.content)}
                  </div>
                </div>

                {message.role === "user" && (
                  <div className="w-9 h-9 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                    <User size={18} className="text-gray-300" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#d6bd91]/15 flex items-center justify-center">
                  <Bot size={19} className="text-[#d6bd91]" />
                </div>

                <div className="bg-[#1d1d1d] border border-white/5 px-5 py-4 rounded-2xl flex items-center gap-3">
                  <LoaderCircle
                    size={17}
                    className="animate-spin text-[#d6bd91]"
                  />
                  <span className="text-sm text-gray-400">
                    Creating your perfect look...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="px-5 md:px-8 pb-6">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-3">
                Try asking
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      onClick={() => sendMessage(item.message)}
                      disabled={loading}
                      className="flex items-center gap-3 p-3 text-left rounded-xl border border-white/10 bg-[#171717] hover:border-[#d6bd91]/50 hover:bg-[#d6bd91]/5 transition disabled:opacity-40"
                    >
                      <Icon
                        size={18}
                        className="text-[#d6bd91] shrink-0"
                      />
                      <span className="text-xs text-gray-300">
                        {item.title}
                      </span>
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
                placeholder="Ask me about your perfect outfit..."
                maxLength={500}
                disabled={loading}
                className="flex-1 min-w-0 bg-[#202020] border border-white/10 rounded-xl px-4 py-4 text-sm text-white placeholder-gray-500 outline-none focus:border-[#d6bd91]/60 transition disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-12 h-12 shrink-0 rounded-xl bg-[#d6bd91] text-black flex items-center justify-center hover:bg-[#c5a979] transition disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                <Send size={19} />
              </button>
            </form>

            <p className="text-center text-[10px] text-gray-600 mt-3">
              AI-powered fashion suggestions • FASHORA
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
