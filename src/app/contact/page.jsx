import Link from "next/link";

export const metadata = {
  title: "Contact Support — BiblioDrop",
  description: "Get in touch with the BiblioDrop support team for delivery or library inquiries.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm space-y-6">
          <div>
            <span className="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Support Center
            </span>
            <h1 className="mt-3 text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Contact BiblioDrop Support
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Need help with an active doorstep delivery, librarian onboarding, or payment verification? Reach out to our team.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
              <p className="font-bold text-slate-800 dark:text-slate-200">Reader Support</p>
              <p className="text-slate-500 dark:text-slate-400">support@bibliodrop.local</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
              <p className="font-bold text-slate-800 dark:text-slate-200">Library Partnerships</p>
              <p className="text-slate-500 dark:text-slate-400">libraries@bibliodrop.local</p>
            </div>
          </div>

          <Link
            href="/books"
            className="inline-flex rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
          >
            Back to Books
          </Link>
        </div>
      </div>
    </div>
  );
}
