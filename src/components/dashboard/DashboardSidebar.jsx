"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession, signOut } from "@/lib/auth-client";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";

const userNavLinks = [
  { label: "Overview", href: "/dashboard/user", icon: "📊" },
  { label: "Delivery History", href: "/dashboard/user/deliveries", icon: "🚚" },
  { label: "My Reading List", href: "/dashboard/user/reading-list", icon: "📚" },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: "⭐" },
  { label: "My Wishlist", href: "/dashboard/user/wishlist", icon: "🤍" },
  { label: "Profile", href: "/dashboard/profile", icon: "👤" },
];

const librarianNavLinks = [
  { label: "Overview", href: "/dashboard/librarian", icon: "📊" },
  { label: "Add Book", href: "/dashboard/librarian/add-book", icon: "➕" },
  { label: "Manage Inventory", href: "/dashboard/librarian/inventory", icon: "📚" },
  { label: "Manage Deliveries", href: "/dashboard/librarian/deliveries", icon: "🚚" },
  { label: "Profile", href: "/dashboard/profile", icon: "👤" },
];

const adminNavLinks = [
  { label: "Overview", href: "/dashboard/admin", icon: "📊" },
  { label: "Approval Queue", href: "/dashboard/admin/approval-queue", icon: "⏳" },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: "👥" },
  { label: "Manage All Books", href: "/dashboard/admin/books", icon: "📚" },
  { label: "Manage Deliveries", href: "/dashboard/admin/deliveries", icon: "🚚" },
  { label: "All Transactions", href: "/dashboard/admin/transactions", icon: "💳" },
  { label: "Profile", href: "/dashboard/profile", icon: "👤" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;

  const [dbRole, setDbRole] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    fetch(`${BASE_URL}/api/users/${encodeURIComponent(user.email)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((dbUser) => {
        if (dbUser?.role) setDbRole(dbUser.role);
      })
      .catch(() => {});
  }, [user?.email]);

  const rawRole = (dbRole || user?.role || "user").toLowerCase();
  const role = rawRole === "reader" ? "user" : rawRole === "writer" ? "librarian" : rawRole;

  const navItems =
    role === "admin"
      ? adminNavLinks
      : role === "librarian"
      ? librarianNavLinks
      : userNavLinks;

  const title =
    role === "admin"
      ? "Admin Oversight"
      : role === "librarian"
      ? "Librarian Studio"
      : "Reader Hub";

  const navLinksContent = (
    <div className="flex flex-col gap-1.5 py-2">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all ${
              isActive
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sticky top-16 h-[calc(100vh-4rem)] transition-colors">
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950 text-xs">
                📚
              </span>
              <p className="text-sm font-black text-slate-900 dark:text-white">
                {title}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 capitalize font-medium">
              Role: <span className="font-bold text-emerald-600 dark:text-emerald-400">{role}</span>
            </p>
          </div>

          {navLinksContent}
        </div>

        {/* Bottom User Strip */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                {user?.image ? (
                  <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <span>{(user?.name?.[0] || "U").toUpperCase()}</span>
                )}
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                {user?.name || "Reader"}
              </p>
            </div>

            <button
              onClick={async () => {
                await signOut();
                window.location.href = "/";
              }}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Trigger Bar */}
      <div className="lg:hidden w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 flex items-center justify-between sticky top-16 z-30">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {title}
          </span>
          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 text-[10px] font-bold text-emerald-600 uppercase">
            {role}
          </span>
        </div>

        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {isMobileOpen ? "Close Menu" : "Dashboard Menu ☰"}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[105px] z-40 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xl">
          {navLinksContent}
        </div>
      )}
    </>
  );
}