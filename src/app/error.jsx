"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }) {
  return (
    <div className="min-h-[75vh] bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-4 text-center transition-colors">
      <div className="max-w-md rounded-3xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-900 p-8 shadow-xl space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-3xl">
          ⚠️
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Something Went Wrong
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {error?.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset?.()}
            className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
