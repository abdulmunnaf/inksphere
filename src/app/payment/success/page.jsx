import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserSession, getUserToken } from "@/lib/core/session";

const rawBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";
const baseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

export const metadata = {
  title: "Payment Verification — BiblioDrop",
  description: "Verify your Stripe Checkout payment and doorstep book delivery confirmation.",
};

export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const sessionId = typeof params?.session_id === "string" ? params.session_id.trim() : "";

  if (!sessionId || !sessionId.startsWith("cs_")) {
    return redirect("/books");
  }

  const [user, token] = await Promise.all([getUserSession(), getUserToken()]);

  if (!user || !token) {
    return redirect(`/auth/signin?redirect=${encodeURIComponent(`/payment/success?session_id=${sessionId}`)}`);
  }

  let payment = null;
  let delivery = null;
  let verificationState = "pending"; // "confirmed" | "pending" | "error"
  let errorMessage = "";

  try {
    // 1. Check backend payment & delivery status (populated by Stripe Webhook)
    const statusRes = await fetch(`${baseUrl}/api/payments/session/${encodeURIComponent(sessionId)}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (statusRes.status === 403) {
      verificationState = "error";
      errorMessage = "This payment session belongs to a different account.";
    } else if (statusRes.ok) {
      const statusData = await statusRes.json();
      payment = statusData?.payment || null;
      delivery = statusData?.delivery || null;
    }

    // 2. If webhook has not created the delivery yet, ask backend to verify directly with Stripe API
    if (verificationState !== "error" && !delivery) {
      const fulfillRes = await fetch(`${baseUrl}/api/deliveries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sessionId }),
        cache: "no-store",
      });

      const fulfillData = await fulfillRes.json().catch(() => ({}));

      if (fulfillRes.ok && fulfillData?.delivery) {
        delivery = fulfillData.delivery;
        verificationState = "confirmed";
      } else if (fulfillRes.status === 402) {
        verificationState = "pending";
        errorMessage =
          fulfillData?.message ||
          "Your payment is still being processed by Stripe. Please refresh in a few seconds.";
      } else if (fulfillRes.status >= 400) {
        verificationState = "error";
        errorMessage = fulfillData?.message || "Unable to verify payment with Stripe.";
      }
    } else if (delivery) {
      verificationState = "confirmed";
    }
  } catch (err) {
    console.error("Payment verification error:", err);
    verificationState = "error";
    errorMessage = "Could not connect to the verification server. Please check your dashboard.";
  }

  const bookTitle = delivery?.bookTitle || payment?.bookTitle || "Selected Book";
  const deliveryFee = Number(delivery?.deliveryFee ?? payment?.amount ?? 0).toFixed(2);
  const transactionId =
    delivery?.transactionId || payment?.paymentIntentId || payment?.stripeSessionId || sessionId;
  const bookId = delivery?.bookId || payment?.bookId;

  if (verificationState === "error") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors">
        <div className="mx-auto max-w-xl">
          <div className="overflow-hidden rounded-3xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-900 shadow-xl">
            <div className="bg-gradient-to-r from-rose-600 to-orange-600 px-8 py-10 text-center text-white">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur">
                ⚠️
              </div>
              <h1 className="mt-4 text-2xl sm:text-3xl font-black">Payment Verification Failed</h1>
              <p className="mt-2 text-sm text-rose-100">
                We could not confirm a completed payment for this checkout session.
              </p>
            </div>
            <div className="p-6 sm:p-8 space-y-5 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">{errorMessage}</p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {bookId && (
                  <Link
                    href={`/books/${bookId}`}
                    className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:opacity-95 transition"
                  >
                    Retry Payment
                  </Link>
                )}
                <Link
                  href="/dashboard/user/deliveries"
                  className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Check My Deliveries
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (verificationState === "pending") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors">
        <div className="mx-auto max-w-xl">
          <div className="overflow-hidden rounded-3xl border border-amber-200 dark:border-amber-900/50 bg-white dark:bg-slate-900 shadow-xl">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-10 text-center text-white">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur">
                ⏳
              </div>
              <h1 className="mt-4 text-2xl sm:text-3xl font-black">Payment Processing</h1>
              <p className="mt-2 text-sm text-amber-50">
                Waiting for Stripe to confirm your payment before creating the delivery.
              </p>
            </div>
            <div className="p-6 sm:p-8 space-y-5 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {errorMessage || "If you just completed checkout, click refresh below to re-check status."}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={`/payment/success?session_id=${encodeURIComponent(sessionId)}`}
                  className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:opacity-95 transition"
                >
                  Refresh Verification Status
                </Link>
                <Link
                  href="/books"
                  className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Browse Books
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors">
      <div className="mx-auto max-w-2xl">
        <div className="overflow-hidden rounded-3xl border border-emerald-100 dark:border-emerald-900/40 bg-white dark:bg-slate-900 shadow-[0_20px_80px_rgba(16,185,129,0.12)]">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-8 py-10 text-center text-white">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-4xl backdrop-blur shadow-inner">
              🚚
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight">Payment Verified & Delivery Confirmed! 🎉</h1>

            <p className="mt-2 text-emerald-100 font-medium">
              Your Stripe payment has been verified and your doorstep book delivery is scheduled.
            </p>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-5 text-center border border-slate-100 dark:border-slate-800 space-y-1.5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Verified Confirmation Details</p>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {bookTitle}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Verified Fee: <span className="font-semibold text-emerald-600 dark:text-emerald-400">${deliveryFee}</span> • Status:{" "}
                <span className="font-bold text-amber-600 dark:text-amber-400">{delivery?.status || "Pending"}</span>
              </p>
              <p className="text-xs text-slate-400 font-mono break-all">
                Transaction: {transactionId}
              </p>
              {delivery?.deliveryAddress && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Delivering to: <span className="font-medium text-slate-700 dark:text-slate-300">{delivery.deliveryAddress}</span>
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-5">
              <h3 className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">Next Steps in Delivery</h3>
              <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-400">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-200 dark:bg-emerald-800 text-[10px] font-bold">1</span>
                  <span>Order status set to <strong>Pending</strong> — the provider has received your request.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-200 dark:bg-emerald-800 text-[10px] font-bold">2</span>
                  <span>Once packaged, status updates to <strong>Dispatched</strong> with carrier info.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-200 dark:bg-emerald-800 text-[10px] font-bold">3</span>
                  <span>Upon <strong>Delivered</strong> status, you can leave a verified reader review!</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row pt-2">
              <Link
                href="/dashboard/user/deliveries"
                className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:opacity-95 transition"
              >
                View My Deliveries
              </Link>

              <Link
                href="/books"
                className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Browse More Books
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
          BiblioDrop • Connecting Readers with Local Library Collections
        </p>
      </div>
    </div>
  );
}
