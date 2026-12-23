import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Gem, Heart } from "lucide-react";

const values = [
  {
    icon: Gem,
    title: "Quality First",
    description:
      "Curated fashion pieces selected with quality, comfort and style in mind.",
  },
  {
    icon: Sparkles,
    title: "Modern Fashion",
    description:
      "Discover contemporary trends and timeless essentials for every occasion.",
  },
  {
    icon: Heart,
    title: "Customer Focused",
    description:
      "We aim to make your fashion shopping experience simple and enjoyable.",
  },
];

export default function About() {
  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white">
      {/* Hero Section */}
      <section className="border-b border-[#d6bd91]/20 px-6 py-24 text-center md:py-32">
        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#d6bd91]">
          Our Story
        </p>

        <h1 className="mb-6 font-serif text-5xl text-[#d6bd91] md:text-7xl">
          About FASHORA
        </h1>

        <div className="mx-auto mb-6 h-px w-20 bg-[#d6bd91]" />

        <p className="mx-auto max-w-2xl text-base leading-8 text-gray-400 md:text-lg">
          Fashion is more than what you wear. It is a way to express
          who you are. At FASHORA, we bring style, confidence and
          modern fashion together.
        </p>
      </section>

      {/* Brand Introduction */}
      <section className="mx-auto max-w-5xl px-6 py-16 text-center md:py-24">
        <h2 className="mb-5 font-serif text-3xl text-[#d6bd91] md:text-4xl">
          Who We Are
        </h2>

        <p className="leading-8 text-gray-400">
          FASHORA is a modern online fashion platform offering a
          carefully curated selection of women's fashion, men's
          fashion, footwear and accessories. Our goal is to bring
          a premium shopping experience to every customer.
        </p>
      </section>

      {/* Our Values */}
      <section className="border-y border-[#d6bd91]/20 bg-[#111111] px-6 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center font-serif text-3xl text-[#d6bd91] md:text-4xl">
            Our Values
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-xl border border-[#d6bd91]/20 bg-[#0b0b0b] p-8 text-center transition hover:border-[#d6bd91]"
              >
                <Icon
                  size={36}
                  className="mx-auto mb-5 text-[#d6bd91]"
                />

                <h3 className="mb-3 font-serif text-2xl text-[#d6bd91]">
                  {title}
                </h3>

                <p className="leading-7 text-gray-400">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Shop Button */}
      <section className="px-6 py-20 text-center">
        <h2 className="mb-4 font-serif text-3xl text-[#d6bd91]">
          Discover Your Style
        </h2>

        <p className="mb-7 text-gray-400">
          Explore our latest fashion collections.
        </p>

        <Link
          to="/products"
          className="inline-flex items-center gap-3 rounded-lg bg-[#d6bd91] px-7 py-3 font-semibold text-black transition hover:bg-[#e5cda5]"
        >
          Shop Collection
          <ArrowRight size={19} />
        </Link>
      </section>
    </main>
  );
}