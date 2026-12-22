"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const slides = [
  {
    id: 1,
    tagline: "Your Local Library, Delivered",
    title: "Borrow Rare Books & Bestsellers Directly to Your Doorstep",
    subtitle:
      "BiblioDrop bridges avid readers, students, and researchers with local libraries and independent providers. Request delivery with low flat fees and zero commute hassles.",
    ctaText: "Browse Books",
    ctaLink: "/books",
    secondaryText: "Become a Librarian",
    secondaryLink: "/auth/signup?role=librarian",
    badge: "✦ Trusted by 50+ Local Libraries",
    bgGradient: "from-emerald-950/80 via-slate-900/90 to-teal-950/80",
    image:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1400&q=80",
    stats: [
      { label: "Community Books", val: "15,000+" },
      { label: "Avg Delivery", val: "24-48 hrs" },
      { label: "Verified Reviews", val: "99.4%" },
    ],
  },
  {
    id: 2,
    tagline: "Your Local Library, Delivered",
    title: "Empowering Independent Readers & Academic Students",
    subtitle:
      "From rare classic literature and fiction to essential academic textbooks. Find the exact book you need and have it safely dispatched in pristine condition.",
    ctaText: "Browse Books",
    ctaLink: "/books",
    secondaryText: "Explore Categories",
    secondaryLink: "/#popular-categories",
    badge: "✦ Flat Rate Doorstep Delivery",
    bgGradient: "from-slate-950/90 via-teal-950/80 to-emerald-950/90",
    image:
      "https://images.unsplash.com/photo-1507842229451-9f79b6345ec4?auto=format&fit=crop&w=1400&q=80",
    stats: [
      { label: "Active Libraries", val: "120+" },
      { label: "Happy Readers", val: "8,500+" },
      { label: "Stripe Secured", val: "100%" },
    ],
  },
  {
    id: 3,
    tagline: "Your Local Library, Delivered",
    title: "Verified Reader Reviews & Transparent Circulation",
    subtitle:
      "Only readers who have received doorstep delivery can leave verified reviews. Real ratings, real feedback, and an authentic community of fellow book lovers.",
    ctaText: "Browse Books",
    ctaLink: "/books",
    secondaryText: "How It Works",
    secondaryLink: "/#how-it-works",
    badge: "✦ 100% Verified Community",
    bgGradient: "from-cyan-950/80 via-slate-900/90 to-emerald-950/80",
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=80",
    stats: [
      { label: "Deliveries Made", val: "4,200+" },
      { label: "Book Categories", val: "18+" },
      { label: "Reader Rating", val: "4.9 ★" },
    ],
  },
];

export default function Banner() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white min-h-[620px] sm:min-h-[680px] lg:min-h-[720px] flex items-center">
      {/* Background Slides with AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover object-center filter brightness-[0.38] contrast-[1.05]"
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${slide.bgGradient}`} />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/40 to-slate-950" />
        </motion.div>
      </AnimatePresence>

      {/* Decorative Glow Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" />

      {/* Slide Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-3xl">
          {/* Animated Tagline Badge */}
          <motion.div
            key={`badge-${slide.id}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 backdrop-blur-md mb-6"
          >
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-emerald-300">
              {slide.tagline}
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            key={`title-${slide.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12]"
          >
            {slide.title}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            key={`sub-${slide.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal"
          >
            {slide.subtitle}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            key={`cta-${slide.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
          >
            <Link
              href={slide.ctaLink}
              id="hero-browse-books-btn"
              className="flex h-13 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-8 font-bold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110 active:scale-[0.98] transition-all text-base"
            >
              <span>{slide.ctaText}</span>
              <svg
                className="ml-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </Link>

            <Link
              href={slide.secondaryLink}
              className="flex h-13 items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-6 font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-all text-base"
            >
              {slide.secondaryText}
            </Link>
          </motion.div>

          {/* Quick Stats Strip */}
          <motion.div
            key={`stats-${slide.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-lg"
          >
            {slide.stats.map((st, i) => (
              <div key={i}>
                <p className="text-xl sm:text-2xl font-black text-white">{st.val}</p>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{st.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Carousel Navigation Controls */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2">
        <button
          onClick={() =>
            setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
          }
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/40 text-white backdrop-blur-md hover:bg-white/20 transition"
          aria-label="Previous slide"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex items-center gap-1.5 px-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                currentSlide === i ? "w-6 bg-emerald-400" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>

        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/40 text-white backdrop-blur-md hover:bg-white/20 transition"
          aria-label="Next slide"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}