
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const slides = [
  {
    eyebrow: "THE NEW COLLECTION — 2026",
    title: "Define Your",
    accent: "Own Style.",
    description:
      "Discover timeless fashion, explore your identity and experience a new way to express your personal style.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2000&q=85",
    alt: "Elegant women's luxury fashion editorial",
  },
  {
    eyebrow: "MODERN MENSWEAR — 2026",
    title: "Confidence in",
    accent: "Every Detail.",
    description:
      "Discover refined essentials and timeless pieces designed to make every moment your own.",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=2000&q=85",
    alt: "Modern men's fashion editorial",
  },
  {
    eyebrow: "THE ART OF EVERYDAY STYLE",
    title: "Make Every",
    accent: "Look Count.",
    description:
      "From statement pieces to everyday essentials, find the style that speaks for you.",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2000&q=85",
    alt: "Contemporary fashion street style editorial",
  },
];

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlide = slides[currentIndex];

  // Automatic slider - changes every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Navigation
  const nextSlide = () => {
    setCurrentIndex((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setCurrentIndex(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  return (
    <main className="bg-[#0b0b0b] text-white">

      <style>
        {`
          @keyframes heroFadeUp {
            from {
              opacity: 0;
              transform: translateY(22px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .hero-fade-up {
            animation: heroFadeUp 0.8s ease-out both;
          }

          @media (prefers-reduced-motion: reduce) {
            .hero-fade-up {
              animation: none;
            }
          }
        `}
      </style>

      <section
        className="relative min-h-[650px] h-[calc(100svh-96px)] max-h-[900px] flex items-center overflow-hidden bg-[#0b0b0b]"
        aria-label="FASHORA featured fashion collections"
      >

        {/* Background Images */}
        {slides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            draggable="false"
            loading={index === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-[1200ms] ease-in-out ${
              currentIndex === index
                ? "opacity-65 scale-100"
                : "opacity-0 scale-110"
            }`}
            aria-hidden={currentIndex !== index}
          />
        ))}

        {/* Dark Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/65 to-black/10" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 py-24">

          <div
            key={currentIndex}
            className="max-w-2xl hero-fade-up"
          >

            <p className="text-[#d6bd91] uppercase tracking-[0.3em] md:tracking-[0.35em] text-[10px] md:text-xs mb-6">
              {currentSlide.eyebrow}
            </p>

            <h1 className="font-['Cormorant_Garamond'] text-6xl sm:text-7xl md:text-8xl lg:text-9xl leading-[0.88] tracking-tight">
              {currentSlide.title}

              <span className="block italic text-[#d6bd91] mt-2">
                {currentSlide.accent}
              </span>
            </h1>

            <p className="text-gray-300 max-w-md mt-7 leading-7 text-sm md:text-base">
              {currentSlide.description}
            </p>

            <Link
              to="/collections"
              className="mt-10 w-fit bg-[#d6bd91] text-black px-7 md:px-8 py-4 flex items-center gap-4 text-[10px] md:text-xs uppercase tracking-[0.2em] font-medium hover:bg-white hover:gap-6 transition-all duration-300"
            >
              Explore Collection
              <ArrowRight size={17} />
            </Link>

          </div>
        </div>

        {/* Previous / Next Buttons */}
        <div className="absolute z-20 right-6 md:right-12 bottom-24 md:bottom-28 flex items-center gap-3">

          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous slide"
            className="w-11 h-11 md:w-12 md:h-12 border border-white/30 text-white flex items-center justify-center hover:bg-[#d6bd91] hover:text-black hover:border-[#d6bd91] transition-all duration-300"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="w-11 h-11 md:w-12 md:h-12 border border-white/30 text-white flex items-center justify-center hover:bg-[#d6bd91] hover:text-black hover:border-[#d6bd91] transition-all duration-300"
          >
            <ChevronRight size={21} />
          </button>

        </div>

        {/* Slide Indicators */}
        <div className="absolute z-20 left-6 md:left-10 bottom-9 flex items-center gap-5">

          {slides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={currentIndex === index ? "true" : undefined}
              className="flex items-center gap-2 group"
            >

              <span
                className={`h-[2px] transition-all duration-500 ${
                  currentIndex === index
                    ? "w-12 bg-[#d6bd91]"
                    : "w-6 bg-white/40 group-hover:bg-white"
                }`}
              />

              <span
                className={`text-[10px] tracking-widest transition-colors ${
                  currentIndex === index
                    ? "text-[#d6bd91]"
                    : "text-white/50"
                }`}
              >
                0{index + 1}
              </span>

            </button>
          ))}

        </div>

        {/* Slide Counter */}
        <div className="absolute z-20 right-7 md:right-12 bottom-10 text-xs tracking-[0.2em] text-white/60">
          <span className="text-[#d6bd91]">
            0{currentIndex + 1}
          </span>
          {" / 03"}
        </div>

      </section>

    </main>
  );
}
