export const metadata = {
  title: "Terms of Service — BiblioDrop",
  description: "Terms of service for BiblioDrop readers, librarians, and deliveries.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm space-y-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Terms of Service</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          All doorstep book deliveries require verified Stripe Checkout payment prior to dispatch. Books must be returned in good condition when the lending period concludes. Reviews may only be submitted by readers with a completed delivery for the corresponding title.
        </p>
      </div>
    </div>
  );
}
