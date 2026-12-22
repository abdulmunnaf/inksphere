"use server";

import { protectedFetch, serverFetch, serverMutation } from "../core/server";

// Public: Browse books with pagination, search, category, fee range & availability
export const getPublishedBooks = async (searchParams = {}) => {
  const query = new URLSearchParams();
  query.set("status", "Published");

  Object.entries(searchParams).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      query.set(key, val);
    }
  });

  if (!query.has("limit")) query.set("limit", "8");
  if (!query.has("page")) query.set("page", "1");

  const data = await serverFetch(`/api/books?${query.toString()}`);
  return data || { books: [], totalCount: 0, totalPages: 1, currentPage: 1 };
};

// Public: Single book details page
export const getSingleBook = async (id) => {
  if (!id) return null;
  return await serverFetch(`/api/books/${id}`);
};

// Public / Gallery: Fetch multiple books by IDs
export const getBooksByIds = async (ids) => {
  if (!ids || ids.length === 0) return [];
  const res = await serverMutation("/api/books/by-ids", { ids });
  return Array.isArray(res) ? res : [];
};

// Home page: Featured Books (latest 6 published from DB)
export const getFeaturedBooks = async () => {
  const data = await serverFetch("/api/books/featured");
  if (Array.isArray(data)) return data;
  if (data?.books) return data.books;
  return [];
};

// Home page: Top Librarians / Providers (most completed deliveries)
export const getTopLibrarians = async () => {
  const data = await serverFetch("/api/librarians/top");
  return Array.isArray(data) ? data : [];
};

// Top writers alias for backward compatibility
export const getTopWriters = async () => {
  return await getTopLibrarians();
};

// Librarian: View own books inventory
export const getLibrarianBooks = async (librarianId) => {
  const data = await protectedFetch(`/api/books?librarianId=${librarianId}&limit=100`);
  return data?.books || [];
};

// Backward compatibility alias for writer dashboard
export const getWriterBooks = getLibrarianBooks;

// Librarian: Add new book (Initial status strictly "Pending Approval")
export const addNewBook = async (bookData) => {
  return await serverMutation("/api/books", bookData, "POST");
};

// Librarian / Admin: Edit book
export const updateBookDetails = async (id, bookData) => {
  return await serverMutation(`/api/books/${id}`, bookData, "PUT");
};

// Librarian / Admin: Toggle Publish / Unpublished
export const toggleBookPublish = async (id) => {
  return await serverMutation(`/api/books/${id}/toggle-publish`, {}, "PATCH");
};

// Librarian / Admin: Delete book
export const deleteBookListing = async (id) => {
  return await serverMutation(`/api/books/${id}`, {}, "DELETE");
};

// Admin: View all books platform-wide
export const getAllBooksAdmin = async () => {
  const data = await protectedFetch("/api/books?limit=1000");
  return data?.books || [];
};

// Admin: View Pending Approval Queue
export const getPendingBooksAdmin = async () => {
  const data = await protectedFetch("/api/admin/pending-books");
  return Array.isArray(data) ? data : [];
};

// Admin: Approve & Publish book
export const approveBookAdmin = async (id) => {
  return await serverMutation(`/api/admin/books/${id}/approve`, {}, "PATCH");
};

// Admin: Reject book with feedback
export const rejectBookAdmin = async (id, reason = "") => {
  return await serverMutation(`/api/admin/books/${id}/reject`, { reason }, "PATCH");
};
