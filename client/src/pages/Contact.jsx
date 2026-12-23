import { useState, useEffect } from "react";
import {
  Mail,
  MessageCircle,
  Send,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message failed.");
      }

      setToast({ type: "success", message: data.message });
      setForm(initialForm);
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#d6bd91]/30 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]";

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white">
      {toast && (
        <div className="fixed right-4 top-20 z-50 flex max-w-sm items-center gap-3 rounded-lg border border-[#d6bd91] bg-[#171717] p-4 shadow-xl">
          {toast.type === "success" ? (
            <CheckCircle className="text-green-400" />
          ) : (
            <AlertCircle className="text-red-400" />
          )}

          <span>{toast.message}</span>

          <button onClick={() => setToast(null)} aria-label="Close">
            <X size={18} />
          </button>
        </div>
      )}

      <section className="border-b border-[#d6bd91]/20 px-6 py-20 text-center">
        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#d6bd91]">
          Get in Touch
        </p>

        <h1 className="mb-4 font-serif text-5xl text-[#d6bd91] md:text-7xl">
          Contact Us
        </h1>

        <p className="text-gray-400">
          Have a question? We'd love to hear from you.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
        <div className="space-y-6">
          <h2 className="font-serif text-3xl text-[#d6bd91]">
            Let's Connect
          </h2>

          <p className="leading-7 text-gray-400">
            Contact us about products, orders or general
            inquiries. We're here to help.
          </p>

          <div className="flex items-center gap-3 text-[#d6bd91]">
            <MessageCircle size={24} />
            Customer Support
          </div>

          <div className="flex items-center gap-3 text-[#d6bd91]">
            <Mail size={24} />
            Send us a message
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-[#d6bd91]/20 bg-[#111111] p-6 md:col-span-2 md:p-8"
        >
          <h2 className="font-serif text-3xl text-[#d6bd91]">
            Send a Message
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <input
              className={inputClass}
              name="name"
              placeholder="Your Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              className={inputClass}
              type="email"
              name="email"
              placeholder="Your Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <input
            className={inputClass}
            name="subject"
            placeholder="Subject"
            value={form.subject}
            onChange={handleChange}
            required
          />

          <textarea
            className={inputClass}
            name="message"
            placeholder="Your Message"
            rows={6}
            value={form.message}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-3 rounded-lg bg-[#d6bd91] px-7 py-3 font-semibold text-black transition hover:bg-[#e5cda5] disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Message"}
            <Send size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}