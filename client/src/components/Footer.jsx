import { Link } from "react-router-dom";
import { ShoppingBag, Sparkles } from "lucide-react";

export default function Footer() {
  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/products" },
    { name: "Collections", path: "/collections" },
  ];

  const supportLinks = [
    { name: "About Us", path: "/about" },
    { name: "Contact Us", path: "/contact" },
    { name: "AI Stylist", path: "/ai-stylist" },
  ];

  return (
    <footer className="border-t border-[#d6bd91]/25 bg-[#0b0b0b] text-white">

      {/* Main Footer */}
      <div className="mx-auto max-w-5xl px-6 py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr] md:gap-12">

          {/* Brand */}
          <div className="text-center sm:col-span-2 md:col-span-1 md:text-left">
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-[#d6bd91]"
            >
              <ShoppingBag size={27} />

              <span className="font-serif text-3xl tracking-widest">
                FASHORA
              </span>
            </Link>

            <p className="mx-auto max-w-xs text-sm leading-7 text-gray-400 md:mx-0">
              Discover modern fashion, timeless essentials
              and stylish accessories at FASHORA.
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center md:text-left">
            <h3 className="mb-4 font-serif text-xl text-[#d6bd91]">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-400 transition-colors duration-200 hover:text-[#d6bd91]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="text-center md:text-left">
            <h3 className="mb-4 font-serif text-xl text-[#d6bd91]">
              Support
            </h3>

            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 transition-colors duration-200 hover:text-[#d6bd91]"
                  >
                    {link.name === "AI Stylist" && (
                      <Sparkles
                        size={15}
                        className="text-[#d6bd91]"
                      />
                    )}

                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-[#d6bd91]/20">
        <p className="px-6 py-4 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} FASHORA. All rights reserved.
        </p>
      </div>

    </footer>
  );
}