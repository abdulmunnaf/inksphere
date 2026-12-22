"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function BookCard({ book }) {
  if (!book) return null;

  const isCheckedOut = book.availability === "Checked Out";
  const fee = book.deliveryFee || book.price || 3.99;
  const category = book.category || book.genre || "General";
  const author = book.author || book.writerName || "Unknown Author";
  const cover = book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80";

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="h-full flex flex-col"
    >
      <Link
        href={`/books/${book._id}`}
        className="group relative flex flex-col h-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300"
      >
        {/* Book Cover Image with Uniform Aspect Ratio */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src={cover}
            alt={book.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Top Badges */}
          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {category}
            </span>

            {/* Availability Status Badge */}
            {isCheckedOut ? (
              <span className="rounded-full bg-rose-600/90 border border-rose-400/40 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur-md">
                Checked Out
              </span>
            ) : (
              <span className="rounded-full bg-emerald-600/90 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur-md">
                Available
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex flex-1 flex-col p-4 justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-400">
              <span className="truncate">{book.libraryName || "Community Library"}</span>
              {book.rating > 0 && (
                <span className="flex items-center gap-0.5 text-amber-500 font-bold shrink-0">
                  ★ {Number(book.rating).toFixed(1)}
                </span>
              )}
            </div>

            <h3 className="line-clamp-1 text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {book.title}
            </h3>

            <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              by <span className="font-medium text-slate-700 dark:text-slate-300">{author}</span>
            </p>
          </div>

          {/* Delivery Fee & Action Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Delivery Fee
              </p>
              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                ${Number(fee).toFixed(2)}
              </p>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
              <span>View</span>
              <svg className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// Aliases for compatibility
export const EbookCard = BookCard;