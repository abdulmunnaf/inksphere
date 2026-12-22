"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const categories = [
  {
    name: "Fiction",
    icon: "📖",
    description: "Novels, timeless classics, and contemporary narratives.",
    color: "from-blue-500/10 to-indigo-500/10 hover:border-blue-500/50",
    badge: "Bestsellers",
  },
  {
    name: "Sci-Fi",
    icon: "🚀",
    description: "Futuristic sagas, space exploration, and cyber adventures.",
    color: "from-purple-500/10 to-pink-500/10 hover:border-purple-500/50",
    badge: "Trending",
  },
  {
    name: "Academic",
    icon: "🎓",
    description: "Textbooks, engineering, mathematics, and scholarly journals.",
    color: "from-emerald-500/10 to-teal-500/10 hover:border-emerald-500/50",
    badge: "Students Choice",
  },
  {
    name: "Mystery",
    icon: "🔍",
    description: "Whodunits, psychological thrillers, and detective chronicles.",
    color: "from-amber-500/10 to-orange-500/10 hover:border-amber-500/50",
    badge: "Thrilling",
  },
  {
    name: "Non-Fiction",
    icon: "🧠",
    description: "Biographies, business strategy, philosophy, and real-world wisdom.",
    color: "from-cyan-500/10 to-blue-500/10 hover:border-cyan-500/50",
    badge: "Insightful",
  },
  {
    name: "History",
    icon: "🏛️",
    description: "Ancient civilizations, modern warfare, and historical memoirs.",
    color: "from-rose-500/10 to-red-500/10 hover:border-rose-500/50",
    badge: "Archives",
  },
  {
    name: "Self-Help",
    icon: "🌱",
    description: "Habit formation, mindfulness, productivity, and personal mastery.",
    color: "from-lime-500/10 to-emerald-500/10 hover:border-lime-500/50",
    badge: "Transformative",
  },
  {
    name: "Fantasy",
    icon: "⚔️",
    description: "Mythical realms, epic hero journeys, and magical universes.",
    color: "from-violet-500/10 to-indigo-500/10 hover:border-violet-500/50",
    badge: "Epic Reads",
  },
];

export default function PopularCategories() {
  return (
    <section id="popular-categories" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50/50 dark:bg-slate-900/30 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2 border border-emerald-200/60 dark:border-emerald-800/40">
            <span>🏷️</span> Curated Library Stacks
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Popular Categories
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Explore diverse book collections available for doorstep delivery, sorted by your favorite reading subjects.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              whileHover={{ y: -5 }}
            >
              <Link
                href={`/books?category=${encodeURIComponent(cat.name)}`}
                className={`group flex flex-col justify-between h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-lg transition-all duration-300 ${cat.color}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{cat.icon}</span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {cat.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {cat.name}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>Browse {cat.name}</span>
                  <svg className="h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const GenresSection = PopularCategories;