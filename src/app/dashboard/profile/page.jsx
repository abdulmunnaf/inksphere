"use client";

import { useSession } from "@/lib/auth-client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { updateUserProfile } from "@/lib/actions/user";
import Link from "next/link";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [dbUser, setDbUser] = useState(null);
  const [name, setName] = useState(null);
  const [image, setImage] = useState(null);
  const [libraryName, setLibraryName] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user?.email) return;

    fetch(`${BASE_URL}/api/users/${encodeURIComponent(user.email)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setDbUser(data);
        }
      })
      .catch(() => { });
  }, [user?.email]);

  const effectiveName = name ?? dbUser?.name ?? user?.name ?? "";
  const effectiveImage = image ?? dbUser?.image ?? user?.image ?? "";
  const effectiveLibraryName = libraryName ?? dbUser?.libraryName ?? "";

  const rawRole = (dbUser?.role || user?.role || "user").toLowerCase();
  const role = rawRole === "reader" ? "user" : rawRole === "writer" ? "librarian" : rawRole;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!effectiveName.trim() || effectiveName.trim().length < 2) {
      toast.warning("Name must be at least 2 characters.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: effectiveName.trim(),
        image: effectiveImage.trim(),
        ...(role === "librarian" || role === "admin" ? { libraryName: effectiveLibraryName.trim() } : {}),
      };
      const res = await updateUserProfile(payload);
      if (!res || res.error || res.ok === false) {
        toast.error(res?.message || "Failed to update profile");
        return;
      }
      if (res.user) {
        setDbUser(res.user);
      }
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Sign In Required
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please log in to view and manage your profile.
          </p>
          <Link
            href="/auth/signin?redirect=/dashboard/profile"
            className="inline-flex rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const displayName = effectiveName || user.name;
  const displayImage = effectiveImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6"
    >
      <div>
        <span className="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          BiblioDrop Account
        </span>
        <h1 className="mt-3 text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          User Profile
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Manage your verified reader or librarian profile information.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="h-24 w-24 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-4 ring-emerald-500/20 shadow-md shrink-0 flex items-center justify-center text-3xl font-black text-emerald-700">
            {displayImage ? (
              <img src={displayImage} alt={displayName} className="h-full w-full object-cover" />
            ) : (
              <span>{(displayName?.[0] || "U").toUpperCase()}</span>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {displayName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono">
              {user.email}
            </p>
            <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="inline-flex rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                Role: {role}
              </span>
              {dbUser?.libraryName && (
                <span className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {dbUser.libraryName}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Profile Details</h3>
          <p className="text-xs text-slate-400">
            Account role and email cannot be modified here for security.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={effectiveName}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Avatar Image URL
            </label>
            <input
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={effectiveImage}
              onChange={(e) => setImage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
          </div>

          {(role === "librarian" || role === "admin") && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Library / Collection Name
              </label>
              <input
                type="text"
                placeholder="e.g. Beacon Hill Community Library"
                value={effectiveLibraryName}
                onChange={(e) => setLibraryName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Profile Changes"}
          </button>
        </form>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <span className="text-2xl">⚡</span>
          <p className="mt-2 text-xs font-semibold text-slate-400 uppercase">Account Status</p>
          <p className="text-lg font-black text-emerald-600 mt-0.5">Active & Verified</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <span className="text-2xl">📅</span>
          <p className="mt-2 text-xs font-semibold text-slate-400 uppercase">Member Since</p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-200 mt-0.5">
            {user.createdAt ? new Date(user.createdAt).getFullYear() : "2026"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <span className="text-2xl">🛡️</span>
          <p className="mt-2 text-xs font-semibold text-slate-400 uppercase">Access Tier</p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-200 mt-0.5 capitalize">
            {role === "admin" ? "Master Oversight" : role === "librarian" ? "Inventory Provider" : "Community Reader"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
