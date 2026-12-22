"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { toggleBookStatus, deleteBook } from "@/lib/actions/book";
import { submitBookReview } from "@/lib/api/reviews";
import { addToWishlist, removeFromWishlist } from "@/lib/api/wishlist";

export default function BookDetailsView({
  book,
  currentUser,
  userRole,
  isOwner,
  canReview,
  hasReviewed,
  existingReview,
  reviews = [],
  initialWishlisted = false,
}) {
  const router = useRouter();
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [isSubmittingDelivery, setIsSubmittingDelivery] = useState(false);

  // Wishlist state
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  // Review form state
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Librarian action states
  const [isTogglingPublish, setIsTogglingPublish] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isCheckedOut = book.availability === "Checked Out";
  const fee = Number(book.deliveryFee || book.price || 3.99).toFixed(2);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get("payment");
    if (paymentState === "cancelled") {
      toast.info("Stripe Checkout was cancelled. No charge was made.");
    } else if (paymentState === "error") {
      toast.error(params.get("message") || "Payment could not be initiated.");
    }
  }, []);

  // Initiate Stripe Checkout via Next.js proxy -> Express backend
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/auth/signin?redirect=/books/${book._id}`);
      return;
    }
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 5) {
      toast.warning("Please enter a complete doorstep delivery address (at least 5 characters).");
      return;
    }
    if (!deliveryPhone.trim() || deliveryPhone.trim().length < 5) {
      toast.warning("Please enter a valid contact phone number.");
      return;
    }

    setIsSubmittingDelivery(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book._id,
          deliveryAddress: deliveryAddress.trim(),
          deliveryPhone: deliveryPhone.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 && data?.redirect) {
        router.push(data.redirect);
        return;
      }

      if (!res.ok || !data?.url) {
        toast.error(data?.message || "Failed to start Stripe Checkout.");
        setIsSubmittingDelivery(false);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || "Network error while initiating payment.");
      setIsSubmittingDelivery(false);
    }
  };

  // Wishlist toggle
  const handleToggleWishlist = async () => {
    if (!currentUser) {
      toast.info("Please log in to save books to your wishlist.");
      router.push(`/auth/signin?redirect=/books/${book._id}`);
      return;
    }

    setIsWishlistLoading(true);
    try {
      if (isWishlisted) {
        const res = await removeFromWishlist(book._id);
        if (!res || res.error || res.ok === false) {
          toast.error(res?.message || "Failed to remove from wishlist.");
          return;
        }
        setIsWishlisted(false);
        toast.info("Removed from your wishlist.");
      } else {
        const res = await addToWishlist(book._id);
        if (!res || res.error || res.ok === false) {
          toast.error(res?.message || "Failed to add to wishlist.");
          return;
        }
        setIsWishlisted(true);
        toast.success("Saved to your wishlist! 💖");
      }
    } catch {
      toast.error("Failed to update wishlist.");
    } finally {
      setIsWishlistLoading(false);
    }
  };

  // Toggle Publish (Librarian/Admin)
  const handleTogglePublish = async () => {
    setIsTogglingPublish(true);
    try {
      const res = await toggleBookStatus(book._id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to toggle status");
      } else {
        toast.success(`Book listing is now ${res?.newStatus || "updated"}!`);
        router.refresh();
      }
    } catch (err) {
      toast.error(err.message || "Failed to toggle status");
    } finally {
      setIsTogglingPublish(false);
    }
  };

  // Delete Book (Librarian/Admin)
  const handleDeleteBook = async () => {
    if (!confirm("Are you sure you want to permanently delete this book listing?")) return;
    setIsDeleting(true);
    try {
      const res = await deleteBook(book._id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete book");
        setIsDeleting(false);
        return;
      }
      toast.success("Book listing deleted successfully.");
      router.push(userRole === "admin" ? "/dashboard/admin/books" : "/dashboard/librarian/inventory");
    } catch (err) {
      toast.error(err.message || "Failed to delete book");
      setIsDeleting(false);
    }
  };

  // Submit Verified Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.info("Please sign in to submit a review.");
      return;
    }

    if (!comment.trim()) {
      toast.warning("Please share your reading feedback.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await submitBookReview({
        bookId: book._id,
        rating: Number(rating),
        comment: comment.trim(),
      });

      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Only verified readers who received this book can leave a review.");
      } else {
        toast.success("Verified reader review published! ⭐");
        router.refresh();
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* ── Main Book Overview Card ── */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-colors">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left Column: Book Cover */}
          <div className="lg:col-span-5 relative bg-slate-100 dark:bg-slate-800 aspect-[3/4] lg:aspect-auto min-h-[420px] flex items-center justify-center overflow-hidden">
            <img
              src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
              alt={book.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:hidden" />

            {/* Badges on Cover */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                {book.category || book.genre || "Fiction"}
              </span>

              {isCheckedOut ? (
                <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                  Checked Out
                </span>
              ) : (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                  Available for Delivery
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Book Details & Actions */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {book.libraryName || "Community Library Partner"}
                </span>

                {book.rating > 0 && (
                  <span className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                    ★ {Number(book.rating).toFixed(1)} / 5.0
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {book.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Author: <strong className="text-slate-900 dark:text-white">{book.author || book.writerName || "Unknown Author"}</strong>
              </p>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h4>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {book.description || book.shortDescription || "No detailed description provided."}
                </p>
              </div>

              {/* Delivery Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <p className="text-slate-400 font-medium">Doorstep Fee</p>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                    ${fee}
                  </p>
                </div>

                <div>
                  <p className="text-slate-400 font-medium">Availability</p>
                  <p className={`font-bold mt-1 ${isCheckedOut ? "text-rose-500" : "text-emerald-500"}`}>
                    {isCheckedOut ? "Unavailable" : "In Stock"}
                  </p>
                </div>

                <div>
                  <p className="text-slate-400 font-medium">Listing Status</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 mt-1 capitalize">
                    {book.status || "Published"}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions: Request Delivery or Librarian Controls */}
            <div className="space-y-4 pt-2">
              {isOwner ? (
                // ── Librarian Owner Controls ──
                <div className="rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    <span>👑</span>
                    <span>You are the Librarian / Provider of this book</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/librarian/edit/${book._id}`}
                      className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-bold hover:opacity-90 transition"
                    >
                      ✏️ Edit Listing
                    </Link>

                    <button
                      type="button"
                      onClick={handleTogglePublish}
                      disabled={isTogglingPublish}
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition disabled:opacity-50"
                    >
                      {book.status === "Published" ? "Unpublish Book" : "Publish Book"}
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteBook}
                      disabled={isDeleting}
                      className="rounded-xl bg-rose-600 text-white px-4 py-2 text-xs font-bold hover:bg-rose-700 transition disabled:opacity-50"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ) : (
                // ── Reader Request Delivery Action ──
                <div className="flex flex-col sm:flex-row items-stretch gap-3">
                  <button
                    type="button"
                    disabled={isCheckedOut}
                    onClick={() => {
                      if (!currentUser) {
                        router.push(`/auth/signin?redirect=/books/${book._id}`);
                      } else {
                        setIsDeliveryModalOpen(true);
                      }
                    }}
                    id="request-delivery-btn"
                    className={`flex-1 flex h-13 items-center justify-center rounded-2xl font-bold text-white shadow-lg transition text-sm sm:text-base ${isCheckedOut
                        ? "bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed shadow-none"
                        : "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:opacity-95 shadow-emerald-500/20 active:scale-[0.99]"
                      }`}
                  >
                    {isCheckedOut ? "Currently Checked Out" : `Request Doorstep Delivery — $${fee}`}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    disabled={isWishlistLoading}
                    className={`flex h-13 w-13 items-center justify-center rounded-2xl border transition ${isWishlisted
                        ? "border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-600"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                      }`}
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <span className="text-xl">{isWishlisted ? "❤️" : "🤍"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Delivery Request Modal ── */}
      {isDeliveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🚚</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Doorstep Delivery Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDeliveryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="mt-5 space-y-4">
              <input type="hidden" name="bookId" value={book._id} />

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Book Title
                </label>
                <input
                  type="text"
                  disabled
                  value={book.title}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Delivery Address *
                </label>
                <textarea
                  required
                  name="deliveryAddress"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Apartment, Street Address, City, Postal Code"
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  name="deliveryPhone"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 p-3.5 text-xs text-emerald-800 dark:text-emerald-300">
                <p className="flex justify-between font-medium">
                  <span>Flat Delivery Fee:</span>
                  <span className="font-bold">${fee}</span>
                </p>
                <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                  Secured with Stripe payment processing. Status automatically becomes <strong>Pending Delivery</strong>.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeliveryModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDelivery}
                  className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95 transition disabled:opacity-50"
                >
                  {isSubmittingDelivery ? "Redirecting to Stripe..." : "Proceed to Stripe Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Verified Reader Reviews Section (CHALLENGE REQUIREMENT) ── */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm transition-colors space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 mb-1.5">
              <span>🛡️</span> Verified Reader Community
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Reader Reviews ({reviews.length})
            </h2>
          </div>

          {book.rating > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 px-4 py-2 rounded-2xl w-fit">
              <span className="text-xl text-amber-500">★</span>
              <div>
                <p className="text-sm font-black text-amber-600 dark:text-amber-400 leading-none">
                  {Number(book.rating).toFixed(1)} / 5.0
                </p>
                <p className="text-[10px] text-amber-500 font-medium">Average Rating</p>
              </div>
            </div>
          )}
        </div>

        {/* Verified Review Submission Form or Eligibility Notice */}
        {canReview ? (
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
                ✓
              </span>
              <div>
                <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                  {hasReviewed ? "Update Your Verified Reader Review" : "Leave a Verified Reader Review"}
                </h4>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  Your delivery for this book was completed with status <strong>Delivered</strong>.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-transform hover:scale-125 ${star <= rating ? "text-amber-400" : "text-slate-300 dark:text-slate-700"
                        }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                    {rating} of 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Your Feedback / Comment *
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on the book quality, condition, and reading experience..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition disabled:opacity-50"
              >
                {isSubmittingReview ? "Submitting..." : hasReviewed ? "Update Review" : "Submit Verified Review"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="text-xl">🔒</span>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200">
                Verified Reviews Only
              </p>
              <p className="mt-0.5 leading-relaxed">
                To maintain authentic and spam-free circulation reviews, only readers who have received doorstep delivery with status <strong>Delivered</strong> for this specific book can leave comments and ratings.
              </p>
            </div>
          </div>
        )}

        {/* Existing Reviews List */}
        <div className="space-y-4 pt-2">
          {reviews.length > 0 ? (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 p-4 sm:p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      {rev.userAvatar ? (
                        <img src={rev.userAvatar} alt={rev.userName} className="h-full w-full object-cover" />
                      ) : (
                        <span>{(rev.userName?.[0] || "R").toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {rev.userName}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        ✓ Verified Reader Delivery
                      </span>
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center text-amber-400 text-xs font-bold">
                    {"★".repeat(rev.rating)}
                    {"☆".repeat(Math.max(0, 5 - rev.rating))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                  {rev.comment}
                </p>

                <p className="text-[10px] text-slate-400 pl-10">
                  {new Date(rev.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            ))
          ) : (
            <p className="text-center text-xs text-slate-400 py-6">
              No reviews yet. Be the first reader to borrow this book and leave a review!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
