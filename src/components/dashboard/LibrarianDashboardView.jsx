"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { addNewBook, toggleBookPublish, deleteBookListing, updateBookDetails } from "@/lib/api/books";
import { updateDeliveryStatus, markDeliveryReturned } from "@/lib/api/deliveries";

const categories = [
  "Fiction",
  "Sci-Fi",
  "Academic",
  "Mystery",
  "Non-Fiction",
  "History",
  "Self-Help",
  "Fantasy",
  "Children",
];

export default function LibrarianDashboardView({
  overview,
  books = [],
  deliveries = [],
  currentUser,
  initialTab = "overview",
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(initialTab);

  // Add Book Form state
  const [newBook, setNewBook] = useState({
    title: "",
    author: currentUser?.name || "",
    description: "",
    deliveryFee: "3.99",
    category: "Fiction",
    coverImage: "",
    libraryName: currentUser?.libraryName || "Community Library",
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmittingBook, setIsSubmittingBook] = useState(false);

  // Manage Inventory state
  const [inventory, setInventory] = useState(books);
  const [togglingBookId, setTogglingBookId] = useState(null);

  // Edit Book state
  const [editingBook, setEditingBook] = useState(null);
  const [isUpdatingBook, setIsUpdatingBook] = useState(false);

  // Manage Deliveries state
  const [deliveryList, setDeliveryList] = useState(deliveries);
  const [updatingDeliveryId, setUpdatingDeliveryId] = useState(null);

  const stats = [
    {
      title: "Total Books Listed",
      value: inventory.length,
      icon: "📚",
      color: "from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
      desc: "In library catalog",
    },
    {
      title: "Total Earnings",
      value: `$${Number(overview?.totalEarnings || 0).toFixed(2)}`,
      icon: "💰",
      color: "from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
      desc: "From completed deliveries",
    },
    {
      title: "Active Pending Requests",
      value: deliveryList.filter((d) => d.status === "Pending").length,
      icon: "⏳",
      color: "from-rose-500/10 to-red-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
      desc: "Awaiting packaging & dispatch",
    },
  ];

  const chartData = Array.isArray(overview?.monthlyData) ? overview.monthlyData : [];

  // imgBB Image Upload Handler
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      if (!apiKey) {
        throw new Error("imgBB API key not configured");
      }
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data?.data?.url) {
        setNewBook((prev) => ({ ...prev, coverImage: data.data.url }));
        toast.success("Cover image uploaded via imgBB!");
      } else {
        throw new Error(data?.error?.message || "Upload failed");
      }
    } catch {
      const preview = URL.createObjectURL(file);
      setNewBook((prev) => ({ ...prev, coverImage: preview }));
      toast.info("Using local preview image for book cover.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Submit Add Book (Strictly Pending Approval)
  const handleAddBookSubmit = async (e) => {
    e.preventDefault();
    if (!newBook.title.trim() || !newBook.description.trim()) {
      toast.warning("Title and description are required.");
      return;
    }

    setIsSubmittingBook(true);
    try {
      const res = await addNewBook({
        ...newBook,
        deliveryFee: parseFloat(newBook.deliveryFee) || 3.99,
        coverImage:
          newBook.coverImage.trim() ||
          "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
      });

      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to add book");
        return;
      }

      if (res?.book) {
        setInventory((prev) => [res.book, ...prev]);
      }

      toast.success(
        "🎉 Book submitted! Initial status is 'Pending Approval'. It will appear on Browse page once approved by Admin."
      );

      setNewBook({
        title: "",
        author: currentUser?.name || "",
        description: "",
        deliveryFee: "3.99",
        category: "Fiction",
        coverImage: "",
        libraryName: currentUser?.libraryName || "Community Library",
      });

      setActiveTab("inventory");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Failed to add book");
    } finally {
      setIsSubmittingBook(false);
    }
  };

  // Toggle Publish / Unpublish (Strict constraint on Pending Approval)
  const handleTogglePublish = async (bookItem) => {
    if (bookItem.status === "Pending Approval") {
      toast.warning(
        "Librarians cannot publish a 'Pending Approval' book. Admin approval is strictly required."
      );
      return;
    }

    setTogglingBookId(bookItem._id);
    try {
      const res = await toggleBookPublish(bookItem._id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to toggle status");
      } else {
        const updatedStatus = res.newStatus || (bookItem.status === "Published" ? "Unpublished" : "Published");
        setInventory((prev) =>
          prev.map((b) => (b._id === bookItem._id ? { ...b, status: updatedStatus } : b))
        );
        toast.success(`Book status toggled to ${updatedStatus}!`);
      }
    } catch (err) {
      toast.error(err.message || "Failed to toggle status");
    } finally {
      setTogglingBookId(null);
    }
  };

  // Delete Book
  const handleDeleteBook = async (id) => {
    if (!confirm("Are you sure you want to delete this book listing?")) return;
    try {
      const res = await deleteBookListing(id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete book");
        return;
      }
      setInventory((prev) => prev.filter((b) => b._id !== id));
      toast.success("Book deleted successfully.");
    } catch {
      toast.error("Failed to delete book");
    }
  };

  // Edit Book Form Submit
  const handleSaveEditBook = async (e) => {
    e.preventDefault();
    if (!editingBook) return;
    setIsUpdatingBook(true);
    try {
      const res = await updateBookDetails(editingBook._id, {
        title: editingBook.title,
        author: editingBook.author,
        description: editingBook.description,
        deliveryFee: parseFloat(editingBook.deliveryFee),
        category: editingBook.category,
        coverImage: editingBook.coverImage,
      });

      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update book");
        return;
      }

      setInventory((prev) =>
        prev.map((b) => (b._id === editingBook._id ? { ...b, ...editingBook } : b))
      );
      toast.success("Book updated successfully!");
      setEditingBook(null);
    } catch {
      toast.error("Failed to update book");
    } finally {
      setIsUpdatingBook(false);
    }
  };

  // Update Delivery Status (Pending -> Dispatched -> Delivered)
  const handleUpdateStatus = async (deliveryId, newStatus) => {
    setUpdatingDeliveryId(deliveryId);
    try {
      const res = await updateDeliveryStatus(deliveryId, newStatus);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update delivery status");
        return;
      }
      setDeliveryList((prev) =>
        prev.map((d) => (d._id === deliveryId ? { ...d, status: newStatus } : d))
      );
      toast.success(`Delivery status updated to ${newStatus}!`);
    } catch {
      toast.error("Failed to update delivery status");
    } finally {
      setUpdatingDeliveryId(null);
    }
  };

  // Mark Delivered book as Returned (restores book availability)
  const handleMarkReturned = async (deliveryId) => {
    setUpdatingDeliveryId(deliveryId);
    try {
      const res = await markDeliveryReturned(deliveryId);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to mark book as returned");
        return;
      }
      setDeliveryList((prev) =>
        prev.map((d) => (d._id === deliveryId ? { ...d, status: "Returned" } : d))
      );
      toast.success("Book marked as Returned and is now Available again!");
    } catch {
      toast.error("Failed to mark book as returned");
    } finally {
      setUpdatingDeliveryId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Librarian & Provider Studio
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Manage your library collection, add new books with imgBB hosting, and update doorstep delivery dispatches.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          {[
            { id: "overview", label: "Overview", icon: "📊" },
            { id: "add-book", label: "Add Book", icon: "➕" },
            { id: "inventory", label: `Inventory (${inventory.length})`, icon: "📚" },
            { id: "deliveries", label: `Deliveries (${deliveryList.length})`, icon: "🚚" },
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
                  Monthly Delivery Earnings & Circulation
                </h3>
                <p className="text-xs text-slate-400">Total revenue generated through doorstep fees</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/50">
                Librarian Payouts
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  <Bar dataKey="earnings" fill="#10b981" radius={[8, 8, 0, 0]} name="Earnings ($)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mini-list of Most Requested Books */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Most Requested Books in Your Inventory
            </h3>

            {overview?.mostRequested && overview.mostRequested.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {overview.mostRequested.map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950"
                  >
                    <img
                      src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                      alt={b.title}
                      className="h-14 w-11 rounded-lg object-cover"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {b.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {b.category || "Fiction"} • Fee: ${b.deliveryFee || b.price}
                      </p>
                      <span className="text-[10px] font-bold text-emerald-600">
                        {b.requestCount || 0} delivery requests
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center">
                No delivery requests recorded yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: ADD BOOK FORM ── */}
      {activeTab === "add-book" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              List a New Book in Circulation
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              <strong>Notice:</strong> When submitted, its initial status is strictly set to <strong>&quot;Pending Approval&quot;</strong> and it will not appear on the public Browse page until an Admin approves it.
            </p>
          </div>

          <form onSubmit={handleAddBookSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Book Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sapiens: A Brief History of Humankind"
                value={newBook.title}
                onChange={(e) => setNewBook((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Author *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Yuval Noah Harari"
                  value={newBook.author}
                  onChange={(e) => setNewBook((p) => ({ ...p, author: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category *
                </label>
                <select
                  value={newBook.category}
                  onChange={(e) => setNewBook((p) => ({ ...p, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Delivery Fee ($) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  required
                  placeholder="3.99"
                  value={newBook.deliveryFee}
                  onChange={(e) => setNewBook((p) => ({ ...p, deliveryFee: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Library / Provider Stacks
                </label>
                <input
                  type="text"
                  placeholder="e.g. Beacon Hill Community Library"
                  value={newBook.libraryName}
                  onChange={(e) => setNewBook((p) => ({ ...p, libraryName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Book Cover Image (imgBB Upload or URL) *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or upload via imgBB"
                  value={newBook.coverImage}
                  onChange={(e) => setNewBook((p) => ({ ...p, coverImage: e.target.value }))}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
                <label className="cursor-pointer shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition">
                  {isUploadingImage ? "Uploading..." : "Upload Cover"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {newBook.coverImage && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={newBook.coverImage}
                    alt="Cover preview"
                    className="h-12 w-9 rounded object-cover border border-emerald-500"
                  />
                  <span className="text-xs text-emerald-600 font-medium">Cover ready</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Description & Synopsis *
              </label>
              <textarea
                required
                rows={4}
                placeholder="Detailed summary, topics covered, book edition, or physical condition notes..."
                value={newBook.description}
                onChange={(e) => setNewBook((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingBook}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-xs font-bold text-white shadow-md hover:opacity-95 transition disabled:opacity-50"
            >
              {isSubmittingBook ? "Submitting for Approval..." : "Submit Book (Pending Approval)"}
            </button>
          </form>
        </div>
      )}

      {/* ── TAB 3: MANAGE INVENTORY ── */}
      {activeTab === "inventory" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Library Inventory Management
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                View status (Pending Approval, Published, Unpublished) and control publishing availability.
              </p>
            </div>

            <button
              onClick={() => setActiveTab("add-book")}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-sm transition w-fit"
            >
              + Add New Book
            </button>
          </div>

          {/* Edit Book Modal */}
          {editingBook && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                  Edit Book Listing
                </h4>
                <form onSubmit={handleSaveEditBook} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editingBook.title}
                      onChange={(e) => setEditingBook((p) => ({ ...p, title: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Author
                      </label>
                      <input
                        type="text"
                        value={editingBook.author || ""}
                        onChange={(e) => setEditingBook((p) => ({ ...p, author: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Delivery Fee ($)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={editingBook.deliveryFee || editingBook.price || 3.99}
                        onChange={(e) => setEditingBook((p) => ({ ...p, deliveryFee: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editingBook.description || editingBook.shortDescription || ""}
                      onChange={(e) => setEditingBook((p) => ({ ...p, description: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingBook(null)}
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdatingBook}
                      className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      {isUpdatingBook ? "Saving..." : "Save Updates"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {inventory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Book</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Fee</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Publish Power</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {inventory.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                            alt={b.title}
                            className="h-10 w-8 rounded object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                              {b.title}
                            </p>
                            <p className="text-[10px] text-slate-400">{b.author || b.writerName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {b.category || b.genre || "Fiction"}
                      </td>
                      <td className="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(b.deliveryFee || b.price || 3.99).toFixed(2)}
                      </td>
                      <td className="py-3 px-3">
                        {b.status === "Published" ? (
                          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-bold">
                            Published
                          </span>
                        ) : b.status === "Pending Approval" ? (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-2 py-0.5 text-[10px] font-bold">
                            Pending Approval
                          </span>
                        ) : b.status === "Rejected" ? (
                          <div>
                            <span className="rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 px-2 py-0.5 text-[10px] font-bold">
                              Rejected
                            </span>
                            {b.rejectionReason && (
                              <p className="text-[10px] text-rose-500 mt-1 max-w-[160px] truncate" title={b.rejectionReason}>
                                {b.rejectionReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 text-[10px] font-bold">
                            Unpublished
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {/* Publishing Power: Cannot publish Pending Approval or Rejected. Can toggle Published <-> Unpublished */}
                        {b.status === "Pending Approval" ? (
                          <span className="text-[10px] text-amber-600 font-semibold italic">
                            Awaiting Admin
                          </span>
                        ) : b.status === "Rejected" ? (
                          <span className="text-[10px] text-rose-500 font-semibold italic">
                            Admin Rejected
                          </span>
                        ) : (
                          <button
                            onClick={() => handleTogglePublish(b)}
                            disabled={togglingBookId === b._id}
                            className={`rounded-xl px-2.5 py-1 text-[11px] font-bold border transition ${b.status === "Published"
                                ? "border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100"
                                : "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100"
                              }`}
                          >
                            {b.status === "Published" ? "Toggle Unpublished" : "Toggle Published"}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingBook(b)}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteBook(b._id)}
                            className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-8">
              No books listed in your inventory yet. Add your first book above!
            </p>
          )}
        </div>
      )}

      {/* ── TAB 4: MANAGE DELIVERIES ── */}
      {activeTab === "deliveries" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Manage Doorstep Deliveries ({deliveryList.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Advance delivery requests from <strong>Pending</strong> → <strong>Dispatched</strong> → <strong>Delivered</strong>.
            </p>
          </div>

          {deliveryList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Client Name</th>
                    <th className="py-3 px-3">Book Title</th>
                    <th className="py-3 px-3">Delivery Address</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Current Status</th>
                    <th className="py-3 px-3 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {deliveryList.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-800 dark:text-slate-200">
                          {d.userName || "Reader Client"}
                        </p>
                        <p className="text-[10px] text-slate-400">{d.userEmail}</p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {d.bookTitle}
                      </td>
                      <td className="py-3 px-3 text-slate-500 max-w-xs truncate">
                        {d.deliveryAddress || "Standard Courier Delivery"}
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {new Date(d.requestDate || d.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3">
                        {d.status === "Returned" ? (
                          <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 text-[10px] font-bold">
                            ↩ Returned
                          </span>
                        ) : d.status === "Delivered" ? (
                          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-bold">
                            ✓ Delivered
                          </span>
                        ) : d.status === "Dispatched" ? (
                          <span className="rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-400 px-2 py-0.5 text-[10px] font-bold">
                            🚚 Dispatched
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-2 py-0.5 text-[10px] font-bold">
                            ⏳ Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {d.status === "Pending" && (
                            <button
                              onClick={() => handleUpdateStatus(d._id, "Dispatched")}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white px-2.5 py-1 text-[11px] font-bold shadow-sm"
                            >
                              Dispatch 🚚
                            </button>
                          )}

                          {d.status === "Dispatched" && (
                            <button
                              onClick={() => handleUpdateStatus(d._id, "Delivered")}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-bold shadow-sm"
                            >
                              Mark Delivered ✓
                            </button>
                          )}

                          {d.status === "Delivered" && (
                            <button
                              onClick={() => handleMarkReturned(d._id)}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-slate-700 hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold shadow-sm"
                            >
                              Mark Returned ↩
                            </button>
                          )}

                          {d.status === "Returned" && (
                            <span className="text-[10px] text-slate-400 font-medium">
                              Book Returned
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-8">
              No delivery requests for your books yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
