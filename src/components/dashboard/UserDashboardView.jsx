"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { updateBookReview, deleteBookReview } from "@/lib/api/reviews";
import { removeFromWishlist } from "@/lib/api/wishlist";

export default function UserDashboardView({
  overview,
  deliveries = [],
  readingList = [],
  reviews = [],
  wishlist = [],
  initialTab = "overview",
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [deliveryPage, setDeliveryPage] = useState(1);
  const deliveriesPerPage = 8;

  // Reviews management state
  const [reviewList, setReviewList] = useState(reviews);
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [isUpdatingReview, setIsUpdatingReview] = useState(false);

  // Wishlist state
  const [wishlistItems, setWishlistItems] = useState(wishlist);

  const stats = [
    {
      title: "Total Books Read",
      value: overview?.totalRead || 0,
      icon: "📚",
      color: "from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
      desc: "Delivered & completed titles",
    },
    {
      title: "Pending Deliveries",
      value: overview?.pendingDeliveries || 0,
      icon: "🚚",
      color: "from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
      desc: "In transit or awaiting dispatch",
    },
    {
      title: "Total Spent on Fees",
      value: `$${Number(overview?.totalSpent || 0).toFixed(2)}`,
      icon: "💳",
      color: "from-cyan-500/10 to-blue-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400",
      desc: "Doorstep delivery courier charges",
    },
  ];

  const chartData = Array.isArray(overview?.monthlyData) ? overview.monthlyData : [];

  // Edit Review
  const handleStartEditReview = (rev) => {
    setEditingReview(rev);
    setEditRating(rev.rating || 5);
    setEditComment(rev.comment || "");
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!editingReview) return;
    if (!editComment.trim()) {
      toast.warning("Review comment cannot be empty.");
      return;
    }
    setIsUpdatingReview(true);
    try {
      const res = await updateBookReview(editingReview._id, {
        rating: editRating,
        comment: editComment.trim(),
      });
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update review");
        return;
      }
      setReviewList((prev) =>
        prev.map((r) =>
          r._id === editingReview._id
            ? { ...r, rating: editRating, comment: editComment.trim() }
            : r
        )
      );
      toast.success("Review updated successfully!");
      setEditingReview(null);
    } catch {
      toast.error("Failed to update review");
    } finally {
      setIsUpdatingReview(false);
    }
  };

  // Delete Review
  const handleDeleteReview = async (id) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    try {
      const res = await deleteBookReview(id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete review");
        return;
      }
      setReviewList((prev) => prev.filter((r) => r._id !== id));
      toast.success("Review removed.");
    } catch {
      toast.error("Failed to delete review");
    }
  };

  // Remove Wishlist
  const handleRemoveWishlist = async (bookId) => {
    try {
      const res = await removeFromWishlist(bookId);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to remove item.");
        return;
      }
      setWishlistItems((prev) => prev.filter((b) => b._id !== bookId));
      toast.info("Removed from wishlist.");
    } catch {
      toast.error("Failed to remove item.");
    }
  };

  const getStatusBadge = (status) => {
    if (status === "Returned") {
      return (
        <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 px-2.5 py-0.5 text-[11px] font-bold">
          ↩ Returned
        </span>
      );
    }
    if (status === "Delivered") {
      return (
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
          ✓ Delivered
        </span>
      );
    }
    if (status === "Dispatched") {
      return (
        <span className="rounded-full bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-800 px-2.5 py-0.5 text-[11px] font-bold">
          🚚 Dispatched
        </span>
      );
    }
    return (
      <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
        ⏳ Pending
      </span>
    );
  };

  const totalDeliveryPages = Math.max(1, Math.ceil(deliveries.length / deliveriesPerPage));
  const paginatedDeliveries = deliveries.slice(
    (deliveryPage - 1) * deliveriesPerPage,
    deliveryPage * deliveriesPerPage
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Reader Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Monitor your book deliveries, reading list, verified reviews, and saved titles.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          {[
            { id: "overview", label: "Overview", icon: "📊" },
            { id: "deliveries", label: `Deliveries (${deliveries.length})`, icon: "🚚" },
            { id: "reading-list", label: `Reading List (${readingList.length})`, icon: "📚" },
            { id: "reviews", label: `My Reviews (${reviewList.length})`, icon: "⭐" },
            { id: "wishlist", label: `Wishlist (${wishlistItems.length})`, icon: "🤍" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${activeTab === tab.id
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── TAB 1: OVERVIEW ── */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {stats.map((st, i) => (
              <div
                key={i}
                className={`rounded-3xl border p-6 bg-gradient-to-br ${st.color} shadow-sm space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{st.icon}</span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                    {st.value}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {st.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Recharts Analytics Chart */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Monthly Delivery Spending & Activity
                </h3>
                <p className="text-xs text-slate-400">Doorstep delivery fee expenditures over time</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200/50">
                Stripe Verified
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderRadius: "12px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#spendGradient)"
                    name="Spent ($)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Deliveries Snippet */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Delivery Requests
              </h3>
              <button
                onClick={() => setActiveTab("deliveries")}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                View all ({deliveries.length}) →
              </button>
            </div>

            {deliveries.length > 0 ? (
              <div className="space-y-3">
                {deliveries.slice(0, 3).map((d) => (
                  <div
                    key={d._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🚚</span>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {d.bookTitle}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Fee: ${Number(d.deliveryFee || 3.99).toFixed(2)} • Requested:{" "}
                          {new Date(d.requestDate || d.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div>{getStatusBadge(d.status)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                No delivery requests placed yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: DELIVERY HISTORY ── */}
      {activeTab === "deliveries" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Doorstep Delivery History
            </h3>
            <span className="text-xs text-slate-400">{deliveries.length} total orders</span>
          </div>

          {deliveries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Book Title</th>
                    <th className="py-3 px-3">Delivery Fee</th>
                    <th className="py-3 px-3">Request Date</th>
                    <th className="py-3 px-3">Delivery Status</th>
                    <th className="py-3 px-3">Transaction ID</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedDeliveries.map((del) => (
                    <tr key={del._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                        {del.bookTitle}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(del.deliveryFee || 3.99).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400">
                        {new Date(del.requestDate || del.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-3">{getStatusBadge(del.status)}</td>
                      <td className="py-3.5 px-3 text-slate-400 font-mono text-[10px]">
                        {del.transactionId || `tx_${del._id?.slice(-8)}`}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          href={`/books/${del.bookId}`}
                          className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          View Book →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {totalDeliveryPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-400">
                    Page {deliveryPage} of {totalDeliveryPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={deliveryPage <= 1}
                      onClick={() => setDeliveryPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={deliveryPage >= totalDeliveryPages}
                      onClick={() => setDeliveryPage((p) => Math.min(totalDeliveryPages, p + 1))}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              <p>You haven&apos;t requested any book deliveries yet.</p>
              <Link
                href="/books"
                className="mt-3 inline-block font-bold text-emerald-600 hover:underline"
              >
                Browse Books Catalog →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: MY READING LIST ── */}
      {activeTab === "reading-list" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Reading List (Delivered Books)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Gallery view of books that have been successfully delivered to your doorstep.
            </p>
          </div>

          {readingList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {readingList.map((b) => (
                <Link
                  key={b._id}
                  href={`/books/${b._id}`}
                  className="group flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950 p-2.5 hover:shadow-md transition"
                >
                  <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                    <img
                      src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                      alt={b.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                  </div>
                  <div className="pt-2">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-emerald-500">
                      {b.title}
                    </p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">
                      {b.author || b.writerName}
                    </p>
                    <span className="mt-1.5 inline-block text-[10px] font-bold text-emerald-600">
                      Completed Delivery ✓
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              <p>No books in your completed reading list yet.</p>
              <p className="mt-1 text-slate-400">
                Books will automatically show here once marked <strong>Delivered</strong> by the librarian.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: MY REVIEWS ── */}
      {activeTab === "reviews" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Verified Reader Reviews ({reviewList.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage, edit, or delete the reviews you have left for books you borrowed.
            </p>
          </div>

          {/* Edit Review Modal */}
          {editingReview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  Edit Your Review
                </h4>
                <form onSubmit={handleSaveReview} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Rating
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEditRating(st)}
                          className={`text-2xl ${st <= editRating ? "text-amber-400" : "text-slate-300 dark:text-slate-700"
                            }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Comment
                    </label>
                    <textarea
                      rows={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingReview(null)}
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdatingReview}
                      className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      {isUpdatingReview ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {reviewList.length > 0 ? (
            <div className="space-y-4">
              {reviewList.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-400 font-bold text-xs">
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(Math.max(0, 5 - rev.rating))}
                      </span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        ✓ Verified Delivery Review
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      &quot;{rev.comment}&quot;
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Reviewed on: {new Date(rev.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleStartEditReview(rev)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteReview(rev._id)}
                      className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-6">
              You haven&apos;t written any book reviews yet.
            </p>
          )}
        </div>
      )}

      {/* ── TAB 5: WISHLIST ── */}
      {activeTab === "wishlist" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Personal Wishlist ({wishlistItems.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Books you have saved to borrow and request for doorstep delivery later.
            </p>
          </div>

          {wishlistItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {wishlistItems.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950 p-3 shadow-sm justify-between"
                >
                  <Link href={`/books/${b._id}`} className="group">
                    <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                        alt={b.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <div className="pt-2">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-emerald-500">
                        {b.title}
                      </p>
                      <p className="text-[10px] text-slate-400 line-clamp-1">
                        {b.author || b.writerName}
                      </p>
                      <p className="text-xs font-black text-emerald-600 mt-1">
                        ${Number(b.deliveryFee || b.price || 3.99).toFixed(2)}
                      </p>
                    </div>
                  </Link>

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <Link
                      href={`/books/${b._id}`}
                      className="font-bold text-emerald-600 hover:underline"
                    >
                      Request →
                    </Link>
                    <button
                      onClick={() => handleRemoveWishlist(b._id)}
                      className="text-rose-500 hover:underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              <p>Your wishlist is currently empty.</p>
              <Link
                href="/books"
                className="mt-2 inline-block font-bold text-emerald-600 hover:underline"
              >
                Find books to save →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
