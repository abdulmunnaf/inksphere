import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-4 transition-colors">
      <div className="relative mb-6 select-none">
        <span className="text-6xl animate-bounce inline-block">📚</span>
        <div className="absolute -top-2 -right-3 bg-rose-600 text-white text-xs font-black px-2 py-0.5 rounded-full rotate-12 shadow-md">
          404
        </div>
      </div>

      <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white text-center leading-tight">
        Book Not Found on the Shelf
      </h1>
      <p className="mt-3 text-slate-500 dark:text-slate-400 text-center max-w-sm text-sm leading-relaxed">
        The page or book drop you are looking for may have been circulation-archived, moved, or doesn&apos;t exist.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
        <Link
          href="/"
          className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl shadow-md hover:opacity-95 transition"
        >
          Return to Home
        </Link>
        <Link
          href="/books"
          className="px-6 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl border border-slate-200 dark:border-slate-800 transition"
        >
          Browse Library Books
        </Link>
      </div>
    </div>
  );
}