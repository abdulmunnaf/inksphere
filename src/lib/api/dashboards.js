"use server";

import { protectedFetch, serverMutation } from "../core/server";

// User Dashboard Overview
export const getUserDashboardOverview = async () => {
  return await protectedFetch("/api/dashboard/user-overview");
};

// Librarian Dashboard Overview
export const getLibrarianDashboardOverview = async () => {
  return await protectedFetch("/api/dashboard/librarian-overview");
};

// Admin Dashboard Overview
export const getAdminDashboardOverview = async () => {
  return await protectedFetch("/api/dashboard/admin-overview");
};

// Admin: View all transactions
export const getAdminTransactions = async () => {
  const data = await protectedFetch("/api/admin/transactions");
  return Array.isArray(data) ? data : [];
};

// Admin: View all users
export const getAdminUsers = async () => {
  const data = await protectedFetch("/api/users");
  return Array.isArray(data) ? data : [];
};

// Admin: Update user role
export const updateUserRoleAdmin = async (id, role) => {
  return await serverMutation(`/api/users/role/${id}`, { role }, "PATCH");
};

// Admin: Ban/Unban user
export const banUserAdmin = async (id, banned) => {
  return await serverMutation(`/api/users/${id}/ban`, { banned }, "PATCH");
};

// Admin: Delete user
export const deleteUserAdmin = async (id) => {
  return await serverMutation(`/api/users/${id}`, {}, "DELETE");
};
