"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  approveBookAdmin,
  rejectBookAdmin,
  deleteBookListing,
  toggleBookPublish,
} from "@/lib/api/books";
import {
  updateUserRoleAdmin,
  deleteUserAdmin,
  banUserAdmin,
} from "@/lib/api/dashboards";
import {
  updateDeliveryStatus,
  markDeliveryReturned,
} from "@/lib/api/deliveries";

const PIE_COLORS = [
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#84cc16",
  "#f97316",
];

const PAGE_SIZE = 10;

export default function AdminDashboardView({
  overview,
  pendingBooks = [],
  users = [],
  allBooks = [],
  deliveries = [],
  transactions = [],
  initialTab = "overview",
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Approval Queue State
  const [queue, setQueue] = useState(pendingBooks);
  const [approvingId, setApprovingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);

  // Users State + Search/Filter/Pagination
  const [userList, setUserList] = useState(users);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userPage, setUserPage] = useState(1);

  // Books State + Search/Filter/Pagination
  const [bookList, setBookList] = useState(allBooks);
  const [togglingBookId, setTogglingBookId] = useState(null);
  const [bookSearch, setBookSearch] = useState("");
  const [bookStatusFilter, setBookStatusFilter] = useState("all");
  const [bookPage, setBookPage] = useState(1);

  // Deliveries State + Filter/Pagination
  const [deliveryList, setDeliveryList] = useState(deliveries);
  const [updatingDeliveryId, setUpdatingDeliveryId] = useState(null);
  const [deliveryStatusFilter, setDeliveryStatusFilter] = useState("all");
  const [deliveryPage, setDeliveryPage] = useState(1);

  // Transactions Search/Pagination
  const [txSearch, setTxSearch] = useState("");
  const [txPage, setTxPage] = useState(1);

  const stats = [
    {
      title: "Total Registered Users",
      value: overview?.totalUsers ?? userList.length,
      icon: "👥",
      color: "from-blue-500/10 to-indigo-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
      desc: "Readers, librarians & administrators",
    },
    {
      title: "Total Books in Stacks",
      value: overview?.totalBooks ?? bookList.length,
      icon: "📚",
      color: "from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
      desc: "Across all partner collections",
    },
    {
      title: "Total Deliveries",
      value: overview?.totalDeliveries ?? deliveryList.length,
      icon: "🚚",
      color: "from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
      desc: `${overview?.completedDeliveries ?? deliveryList.filter((d) => d.status === "Delivered" || d.status === "Returned").length} completed`,
    },
    {
      title: "Verified Revenue",
      value: `$${Number(overview?.totalRevenue || 0).toFixed(2)}`,
      icon: "💳",
      color: "from-purple-500/10 to-pink-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400",
      desc: "Paid Stripe transactions only",
    },
  ];

  const categoryData = Array.isArray(overview?.categoryData) ? overview.categoryData : [];
  const monthlyData = Array.isArray(overview?.monthlyData) ? overview.monthlyData : [];

  // 1. Approve / Reject / Delete Book in Queue
  const handleApproveBook = async (id) => {
    setApprovingId(id);
    try {
      const res = await approveBookAdmin(id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to approve book.");
        return;
      }
      setQueue((prev) => prev.filter((b) => b._id !== id));
      setBookList((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: "Published", rejectionReason: undefined } : b))
      );
      toast.success("✅ Book approved and published to public catalog!");
    } catch {
      toast.error("Failed to approve book.");
    } finally {
      setApprovingId(null);
    }
  };

  const handleRejectBook = async (id) => {
    const reason = prompt("Optional rejection feedback for the librarian:", "Please provide a clearer description or valid cover image.");
    if (reason === null) return;
    setRejectingId(id);
    try {
      const res = await rejectBookAdmin(id, reason);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to reject book.");
        return;
      }
      setQueue((prev) => prev.filter((b) => b._id !== id));
      setBookList((prev) =>
        prev.map((b) =>
          b._id === id ? { ...b, status: "Rejected", rejectionReason: res.rejectionReason || reason } : b
        )
      );
      toast.info("Book submission rejected with feedback.");
    } catch {
      toast.error("Failed to reject book.");
    } finally {
      setRejectingId(null);
    }
  };

  const handleDeleteQueueBook = async (id) => {
    if (!confirm("Are you sure you want to permanently delete this book submission?")) return;
    try {
      const res = await deleteBookListing(id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete book.");
        return;
      }
      setQueue((prev) => prev.filter((b) => b._id !== id));
      setBookList((prev) => prev.filter((b) => b._id !== id));
      toast.info("Book submission deleted.");
    } catch {
      toast.error("Failed to delete book.");
    }
  };

  // 2. User Role / Ban / Delete
  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUserId(userId);
    try {
      const res = await updateUserRoleAdmin(userId, newRole);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update user role.");
        return;
      }
      setUserList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`User role updated to ${newRole}!`);
    } catch {
      toast.error("Failed to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleBan = async (user) => {
    const nextBan = !user.banned;
    try {
      const res = await banUserAdmin(user._id, nextBan);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update ban status.");
        return;
      }
      setUserList((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, banned: nextBan } : u))
      );
      toast.info(`User ${nextBan ? "banned" : "unbanned"} successfully.`);
    } catch {
      toast.error("Failed to update ban status.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user account?")) return;
    try {
      const res = await deleteUserAdmin(userId);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete user.");
        return;
      }
      setUserList((prev) => prev.filter((u) => u._id !== userId));
      toast.success("User deleted.");
    } catch {
      toast.error("Failed to delete user.");
    }
  };

  // 3. Admin Manage All Books
  const handleAdminTogglePublish = async (book) => {
    setTogglingBookId(book._id);
    try {
      const res = await toggleBookPublish(book._id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to toggle status.");
        return;
      }
      const updatedStatus = res?.newStatus || (book.status === "Published" ? "Unpublished" : "Published");
      setBookList((prev) =>
        prev.map((b) => (b._id === book._id ? { ...b, status: updatedStatus } : b))
      );
      toast.success(`Book status set to ${updatedStatus}!`);
    } catch {
      toast.error("Failed to toggle status.");
    } finally {
      setTogglingBookId(null);
    }
  };

  const handleAdminDeleteBook = async (id) => {
    if (!confirm("Admin Action: Permanently delete this book listing?")) return;
    try {
      const res = await deleteBookListing(id);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to delete book.");
        return;
      }
      setBookList((prev) => prev.filter((b) => b._id !== id));
      setQueue((prev) => prev.filter((b) => b._id !== id));
      toast.success("Book listing permanently deleted.");
    } catch {
      toast.error("Failed to delete book.");
    }
  };

  // 4. Admin Delivery Status Updates
  const handleAdminUpdateDeliveryStatus = async (deliveryId, newStatus) => {
    setUpdatingDeliveryId(deliveryId);
    try {
      const res = await updateDeliveryStatus(deliveryId, newStatus);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update delivery status.");
        return;
      }
      setDeliveryList((prev) =>
        prev.map((d) => (d._id === deliveryId ? { ...d, status: newStatus } : d))
      );
      toast.success(`Delivery updated to ${newStatus}!`);
    } catch {
      toast.error("Failed to update delivery status.");
    } finally {
      setUpdatingDeliveryId(null);
    }
  };

  const handleAdminMarkReturned = async (deliveryId) => {
    setUpdatingDeliveryId(deliveryId);
    try {
      const res = await markDeliveryReturned(deliveryId);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to mark book returned.");
        return;
      }
      setDeliveryList((prev) =>
        prev.map((d) => (d._id === deliveryId ? { ...d, status: "Returned" } : d))
      );
      toast.success("Book marked Returned & Available!");
    } catch {
      toast.error("Failed to mark book returned.");
    } finally {
      setUpdatingDeliveryId(null);
    }
  };

  // Filtered & Paginated Lists
  const filteredUsers = userList.filter((u) => {
    const matchesSearch =
      !userSearch.trim() ||
      (u.name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === "all" || (u.role || "user").toLowerCase() === userRoleFilter;
    return matchesSearch && matchesRole;
  });
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = filteredUsers.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);

  const filteredBooks = bookList.filter((b) => {
    const matchesSearch =
      !bookSearch.trim() ||
      (b.title || "").toLowerCase().includes(bookSearch.toLowerCase()) ||
      (b.author || b.writerName || "").toLowerCase().includes(bookSearch.toLowerCase());
    const matchesStatus = bookStatusFilter === "all" || b.status === bookStatusFilter;
    return matchesSearch && matchesStatus;
  });
  const totalBookPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
  const paginatedBooks = filteredBooks.slice((bookPage - 1) * PAGE_SIZE, bookPage * PAGE_SIZE);

  const filteredDeliveries = deliveryList.filter((d) => {
    return deliveryStatusFilter === "all" || d.status === deliveryStatusFilter;
  });
  const totalDeliveryPages = Math.max(1, Math.ceil(filteredDeliveries.length / PAGE_SIZE));
  const paginatedDeliveries = filteredDeliveries.slice(
    (deliveryPage - 1) * PAGE_SIZE,
    deliveryPage * PAGE_SIZE
  );

  const filteredTx = transactions.filter((t) => {
    if (!txSearch.trim()) return true;
    const q = txSearch.toLowerCase();
    return (
      (t.transactionId || "").toLowerCase().includes(q) ||
      (t.userEmail || "").toLowerCase().includes(q) ||
      (t.bookTitle || "").toLowerCase().includes(q)
    );
  });
  const totalTxPages = Math.max(1, Math.ceil(filteredTx.length / PAGE_SIZE));
  const paginatedTx = filteredTx.slice((txPage - 1) * PAGE_SIZE, txPage * PAGE_SIZE);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 dark:bg-purple-950/60 px-3 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 mb-1">
            <span>🛡️</span> Master Administrator
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Admin Oversight Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Platform governance, book queue approvals, role assignments, deliveries & verified transactions.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          {[
            { id: "overview", label: "Overview", icon: "📊" },
            { id: "queue", label: `Approval Queue (${queue.length})`, icon: "⏳" },
            { id: "users", label: `Users (${userList.length})`, icon: "👥" },
            { id: "books", label: `All Books (${bookList.length})`, icon: "📚" },
            { id: "deliveries", label: `Deliveries (${deliveryList.length})`, icon: "🚚" },
            { id: "transactions", label: `Transactions (${transactions.length})`, icon: "💳" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${activeTab === tab.id
                  ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {stats.map((st, i) => (
              <div
                key={i}
                className={`rounded-3xl border p-5 bg-gradient-to-br ${st.color} shadow-sm space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl">{st.icon}</span>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {st.value}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {st.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Books by Category Distribution
                </h3>
                <p className="text-xs text-slate-400">Library inventory spread across reading genres</p>
              </div>

              {categoryData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          borderRadius: "12px",
                          border: "none",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                  No category data available yet.
                </div>
              )}
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Monthly Revenue & Delivery Volume
                  </h3>
                  <p className="text-xs text-slate-400">Verified Stripe revenue and fulfilled deliveries</p>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-200/50">
                  Realtime DB
                </span>
              </div>

              {monthlyData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      <Bar dataKey="revenue" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Revenue ($)" />
                      <Bar dataKey="deliveries" fill="#10b981" radius={[6, 6, 0, 0]} name="Deliveries" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                  No monthly revenue data recorded yet.
                </div>
              )}
            </div>
          </div>

          {queue.length > 0 && (
            <div className="rounded-3xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⏳</span>
                <div>
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    {queue.length} Books Pending Admin Review & Approval
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Librarians have submitted new inventory that requires your verification before being published.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("queue")}
                className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-xs font-bold shadow-sm transition shrink-0"
              >
                Review Queue →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: BOOK APPROVAL QUEUE ── */}
      {activeTab === "queue" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Book Approval Queue ({queue.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review books marked as <strong>Pending Approval</strong>. Approve to publish, reject with feedback, or delete.
            </p>
          </div>

          {queue.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Book Info</th>
                    <th className="py-3 px-3">Librarian / Provider</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Delivery Fee</th>
                    <th className="py-3 px-3">Submission Date</th>
                    <th className="py-3 px-3 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {queue.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                            alt={b.title}
                            className="h-10 w-8 rounded object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200">{b.title}</p>
                            <p className="text-[10px] text-slate-400">by {b.author || b.writerName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          {b.librarianName || "Local Librarian"}
                        </p>
                        <p className="text-[10px] text-slate-400">{b.librarianEmail}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {b.category || b.genre || "General"}
                      </td>
                      <td className="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(b.deliveryFee ?? b.price ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleApproveBook(b._id)}
                            disabled={approvingId === b._id}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold shadow-sm transition disabled:opacity-50"
                          >
                            {approvingId === b._id ? "Approving..." : "Approve ✓"}
                          </button>
                          <button
                            onClick={() => handleRejectBook(b._id)}
                            disabled={rejectingId === b._id}
                            className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400 px-3 py-1.5 text-xs font-bold hover:bg-amber-100 transition disabled:opacity-50"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleDeleteQueueBook(b._id)}
                            className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 px-3 py-1.5 text-xs font-bold hover:bg-rose-100 transition"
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
            <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
              <span className="text-3xl">✨</span>
              <p className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-300">All caught up!</p>
              <p className="text-xs text-slate-400">No books currently pending approval.</p>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: MANAGE USERS ── */}
      {activeTab === "users" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Manage Platform Users ({filteredUsers.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Change roles (Admin, Librarian, User), ban/unban, or delete accounts.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Search name or email..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-purple-500"
              />
              <select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value);
                  setUserPage(1);
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none"
              >
                <option value="all">All Roles</option>
                <option value="user">User</option>
                <option value="librarian">Librarian</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-3">User Profile</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Current Role</th>
                  <th className="py-3 px-3">Change Role</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                          {u.image ? (
                            <img src={u.image} alt={u.name} className="h-full w-full object-cover" />
                          ) : (
                            <span>{(u.name?.[0] || "U").toUpperCase()}</span>
                          )}
                        </div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400 font-mono">{u.email}</td>
                    <td className="py-3 px-3">
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 text-[10px] font-bold uppercase">
                        {u.role || "user"}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={u.role || "user"}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        disabled={updatingUserId === u._id}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs outline-none focus:border-purple-500"
                      >
                        <option value="user">User (Reader)</option>
                        <option value="librarian">Librarian</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      {u.banned ? (
                        <span className="rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 px-2 py-0.5 text-[10px] font-bold">
                          Banned
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-bold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleBan(u)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                        >
                          {u.banned ? "Unban" : "Ban"}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-2 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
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

          {totalUserPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400">Page {userPage} of {totalUserPages}</span>
              <div className="flex gap-2">
                <button
                  disabled={userPage <= 1}
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={userPage >= totalUserPages}
                  onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: MANAGE ALL BOOKS ── */}
      {activeTab === "books" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Manage All Books Platform-Wide ({filteredBooks.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Search, filter, edit, publish/unpublish, or delete any listing.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Search title or author..."
                value={bookSearch}
                onChange={(e) => {
                  setBookSearch(e.target.value);
                  setBookPage(1);
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-purple-500"
              />
              <select
                value={bookStatusFilter}
                onChange={(e) => {
                  setBookStatusFilter(e.target.value);
                  setBookPage(1);
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="Published">Published</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Unpublished">Unpublished</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-3">Title & Cover</th>
                  <th className="py-3 px-3">Author</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Fee</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Admin Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedBooks.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={b.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"}
                          alt={b.title}
                          className="h-10 w-8 rounded object-cover shrink-0"
                        />
                        <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                          {b.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{b.author || b.writerName}</td>
                    <td className="py-3 px-3 text-slate-500">{b.category || b.genre || "Fiction"}</td>
                    <td className="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                      ${Number(b.deliveryFee ?? b.price ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold">
                        {b.status || "Published"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/librarian/edit/${b._id}`}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleAdminTogglePublish(b)}
                          disabled={togglingBookId === b._id}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                        >
                          {b.status === "Published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          onClick={() => handleAdminDeleteBook(b._id)}
                          className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 px-2.5 py-1 text-[11px] font-semibold hover:bg-rose-100"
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

          {totalBookPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400">Page {bookPage} of {totalBookPages}</span>
              <div className="flex gap-2">
                <button
                  disabled={bookPage <= 1}
                  onClick={() => setBookPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={bookPage >= totalBookPages}
                  onClick={() => setBookPage((p) => Math.min(totalBookPages, p + 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 5: MANAGE ALL DELIVERIES ── */}
      {activeTab === "deliveries" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Platform Delivery Management ({filteredDeliveries.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Oversee doorstep deliveries across all librarians and enforce valid status transitions.
              </p>
            </div>

            <select
              value={deliveryStatusFilter}
              onChange={(e) => {
                setDeliveryStatusFilter(e.target.value);
                setDeliveryPage(1);
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none w-fit"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Delivered">Delivered</option>
              <option value="Returned">Returned</option>
            </select>
          </div>

          {paginatedDeliveries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Book</th>
                    <th className="py-3 px-3">Reader</th>
                    <th className="py-3 px-3">Fee</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedDeliveries.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-200">{d.bookTitle}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{d.userName || "Reader"}</p>
                        <p className="text-[10px] text-slate-400">{d.userEmail}</p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(d.deliveryFee || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold">
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {new Date(d.requestDate || d.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {d.status === "Pending" && (
                            <button
                              onClick={() => handleAdminUpdateDeliveryStatus(d._id, "Dispatched")}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white px-2.5 py-1 text-[11px] font-bold"
                            >
                              Dispatch
                            </button>
                          )}
                          {d.status === "Dispatched" && (
                            <button
                              onClick={() => handleAdminUpdateDeliveryStatus(d._id, "Delivered")}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-bold"
                            >
                              Mark Delivered
                            </button>
                          )}
                          {d.status === "Delivered" && (
                            <button
                              onClick={() => handleAdminMarkReturned(d._id)}
                              disabled={updatingDeliveryId === d._id}
                              className="rounded-xl bg-slate-700 hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold"
                            >
                              Mark Returned
                            </button>
                          )}
                          {d.status === "Returned" && (
                            <span className="text-[10px] text-slate-400">Returned</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-8">No deliveries found.</p>
          )}

          {totalDeliveryPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400">Page {deliveryPage} of {totalDeliveryPages}</span>
              <div className="flex gap-2">
                <button
                  disabled={deliveryPage <= 1}
                  onClick={() => setDeliveryPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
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
      )}

      {/* ── TAB 6: VIEW ALL TRANSACTIONS ── */}
      {activeTab === "transactions" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Verified Stripe Transactions ({filteredTx.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Audited payment records: transaction ID, borrower, provider, verified amount, and timestamp.
              </p>
            </div>
            <input
              type="text"
              placeholder="Search tx ID, email, or book..."
              value={txSearch}
              onChange={(e) => {
                setTxSearch(e.target.value);
                setTxPage(1);
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-purple-500"
            />
          </div>

          {paginatedTx.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-3">Transaction ID</th>
                    <th className="py-3 px-3">Borrower Email</th>
                    <th className="py-3 px-3">Librarian Email</th>
                    <th className="py-3 px-3">Book Title</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedTx.map((t, idx) => (
                    <tr key={t._id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-mono text-[10px] text-slate-500">{t.transactionId}</td>
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">{t.userEmail || "—"}</td>
                      <td className="py-3 px-3 text-slate-500">{t.librarianEmail || "—"}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        {t.bookTitle || "Library Book"}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                        ${Number(t.amount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-bold uppercase">
                          {t.status || "paid"}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-slate-400">
                        {t.date ? new Date(t.date).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-8">No verified transactions recorded yet.</p>
          )}

          {totalTxPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400">Page {txPage} of {totalTxPages}</span>
              <div className="flex gap-2">
                <button
                  disabled={txPage <= 1}
                  onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={txPage >= totalTxPages}
                  onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
