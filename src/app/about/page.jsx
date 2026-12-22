import Link from "next/link";

export const metadata = {
  title: "About BiblioDrop — Doorstep Library Delivery",
  description: "Learn how BiblioDrop connects readers with local libraries and book curators.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm space-y-4">
          <span className="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            About BiblioDrop
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Connecting Readers with Local Library Collections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            BiblioDrop is an online book delivery management platform designed to make physical library collections accessible right at your doorstep. Partner librarians curate and list titles, administrators verify catalog quality, and readers can request fast, Stripe-secured doorstep delivery with verified reader reviews.
          </p>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href="/books"
              className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
            >
              Browse Books
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
