"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const medals = ["🥇", "🥈", "🥉"];

const fallbackLibrarians = [
  {
    _id: "lib-1",
    name: "Eleanor Vance",
    libraryName: "Beacon Hill Community Library",
    completedDeliveries: 48,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
  },
  {
    _id: "lib-2",
    name: "Marcus Thorne",
    libraryName: "Metropolis Central Archives",
    completedDeliveries: 36,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
  },
  {
    _id: "lib-3",
    name: "Sophia Chen",
    libraryName: "Greenwood Academic Stacks",
    completedDeliveries: 29,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
  },
];

export default function TopLibrarians({ writers = [], librarians = [] }) {
  const data = (librarians && librarians.length > 0)
    ? librarians
    : (writers && writers.length > 0)
      ? writers
      : fallbackLibrarians;

  const top3 = data.slice(0, 3);

  return (
    <section id="top-librarians" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2 border border-emerald-200/60 dark:border-emerald-800/40">
            <span>🏆</span> Community Champions
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Top Librarians & Providers
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Recognizing local librarians and independent collection curators with the most completed doorstep deliveries.
          </p>
        </motion.div>

        {/* 3 Top Librarians Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {top3.map((lib, i) => (
            <motion.div
              key={lib._id || i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              whileHover={{ y: -6 }}
              className="relative flex flex-col items-center text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-6 shadow-sm hover:shadow-xl transition-all"
            >
              {/* Medal Indicator */}
              <span className="absolute top-4 right-4 text-2xl">{medals[i]}</span>

              {/* Avatar */}
              <div className="relative mb-4">
                <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl overflow-hidden ring-4 ring-emerald-500/20 shadow-md">
                  <img
                    src={lib.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"}
                    alt={lib.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Name & Library */}
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lib.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                {lib.libraryName || "Community Library Curator"}
              </p>

              {/* Stats Strip */}
              <div className="mt-5 w-full grid grid-cols-2 gap-2 border-t border-slate-200/60 dark:border-slate-800/80 pt-4">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Deliveries</p>
                  <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                    {lib.completedDeliveries ?? lib.totalSales ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Rating</p>
                  <p className="text-base font-black text-amber-500">
                    {lib.rating || 4.9} ★
                  </p>
                </div>
              </div>

              <Link
                href={`/books?librarianId=${lib._id}`}
                className="mt-4 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                View collection →
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Backward compatibility alias
export const TopWriters = TopLibrarians;
