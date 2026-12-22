import Link from "next/link";

export const metadata = {
  title: "Payment Cancelled — BiblioDrop",
  description: "Your Stripe Checkout session was cancelled. No charge was made.",
};

export default async function PaymentCancelPage({ searchParams }) {
  const params = await searchParams;
  const bookId = typeof params?.bookId === "string" ? params.bookId.trim() : "";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors">
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
          <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-8 py-10 text-center text-white">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur">
              🛑
            </div>
            <h1 className="mt-4 text-2xl sm:text-3xl font-black">Payment Cancelled</h1>
            <p className="mt-2 text-sm text-slate-200">
              Your Stripe Checkout session was cancelled. No payment was processed and no delivery was created.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You can return to the book page to retry your doorstep delivery request whenever you are ready.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {bookId ? (
                <Link
                  href={`/books/${bookId}`}
                  className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:opacity-95 transition"
                >
                  Return to Book & Retry
                </Link>
              ) : (
                <Link
                  href="/books"
                  className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:opacity-95 transition"
                >
                  Browse Books
                </Link>
              )}

              <Link
                href="/dashboard/user"
                className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
