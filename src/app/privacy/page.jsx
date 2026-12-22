export const metadata = {
  title: "Privacy Policy — BiblioDrop",
  description: "BiblioDrop privacy practices for reader accounts, deliveries, and payments.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm space-y-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          BiblioDrop collects only the information necessary to authenticate your account, coordinate doorstep book deliveries, and verify Stripe Checkout payments. Private contact details, delivery addresses, and payment records are restricted to authorized account owners, assigned librarians, and platform administrators.
        </p>
      </div>
    </div>
  );
}
