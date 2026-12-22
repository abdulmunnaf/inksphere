"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const categories = [
  "All Categories",
  "Fiction",
  "Sci-Fi",
  "Academic",
  "Mystery",
  "Non-Fiction",
  "History",
  "Self-Help",
  "Fantasy",
];

export default function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || searchParams.get("genre") || "All Categories");
  const [availability, setAvailability] = useState(searchParams.get("availability") || "All");
  const [minFee, setMinFee] = useState(searchParams.get("minFee") || searchParams.get("minPrice") || "");
  const [maxFee, setMaxFee] = useState(searchParams.get("maxFee") || searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const updateParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value && value !== "All Categories" && value !== "All") {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      params.delete("page");
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, pathname, router]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      updateParams({ search });
    }, 450);
    return () => clearTimeout(timer);
  }, [search, updateParams]);

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setCategory(val);
    updateParams({ category: val, genre: val });
  };

  const handleAvailabilityChange = (e) => {
    const val = e.target.value;
    setAvailability(val);
    updateParams({ availability: val });
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    setSort(val);
    updateParams({ sort: val });
  };

  const handleFeeApply = () => {
    updateParams({ minFee, maxFee });
  };

  const handleReset = () => {
    setSearch("");
    setCategory("All Categories");
    setAvailability("All");
    setMinFee("");
    setMaxFee("");
    setSort("newest");
    router.push(pathname);
  };

  const hasFilters = Boolean(
    search ||
      (category && category !== "All Categories") ||
      (availability && availability !== "All") ||
      minFee ||
      maxFee ||
      sort !== "newest"
  );

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm transition-colors space-y-4">
      {/* Top Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative sm:col-span-2 lg:col-span-2">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books by title or author..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 py-2.5 pl-11 pr-4 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={category}
            onChange={handleCategoryChange}
            className="w-full appearance-none rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2.5 pr-8 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 transition"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-white dark:bg-slate-900">
                {c}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Availability Filter */}
        <div className="relative">
          <select
            value={availability}
            onChange={handleAvailabilityChange}
            className="w-full appearance-none rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2.5 pr-8 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 transition"
          >
            <option value="All" className="bg-white dark:bg-slate-900">All Availability</option>
            <option value="Available" className="bg-white dark:bg-slate-900">🟢 Available Now</option>
            <option value="Checked Out" className="bg-white dark:bg-slate-900">🔴 Checked Out</option>
          </select>
          <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sort}
            onChange={handleSortChange}
            className="w-full appearance-none rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-4 py-2.5 pr-8 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 transition"
          >
            <option value="newest" className="bg-white dark:bg-slate-900">Newest Added</option>
            <option value="fee-asc" className="bg-white dark:bg-slate-900">Delivery Fee: Low to High</option>
            <option value="fee-desc" className="bg-white dark:bg-slate-900">Delivery Fee: High to Low</option>
            <option value="rating" className="bg-white dark:bg-slate-900">Highest Rated</option>
            <option value="popular" className="bg-white dark:bg-slate-900">Most Requested</option>
          </select>
          <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Bottom Fee Range & Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Delivery Fee ($):</span>
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="Min"
            value={minFee}
            onChange={(e) => setMinFee(e.target.value)}
            className="w-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-2 py-1.5 text-center text-xs outline-none focus:border-emerald-500 text-slate-800 dark:text-slate-200"
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="Max"
            value={maxFee}
            onChange={(e) => setMaxFee(e.target.value)}
            className="w-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-2 py-1.5 text-center text-xs outline-none focus:border-emerald-500 text-slate-800 dark:text-slate-200"
          />
          <button
            type="button"
            onClick={handleFeeApply}
            className="rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 transition"
          >
            Apply
          </button>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400 hover:underline"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
}