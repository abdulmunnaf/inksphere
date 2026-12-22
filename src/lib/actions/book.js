"use server";

import { serverMutation } from "../core/server";

// Librarian / Admin — Add book (initial status "Pending Approval")
export const createNewBook = async (newBookData) => {
  return await serverMutation("/api/books", newBookData, "POST");
};

// Librarian / Admin — Delete book
export const deleteBook = async (id) => {
  return await serverMutation(`/api/books/${id}`, null, "DELETE");
};

// Librarian / Admin — Update book details
export const updateBook = async (id, bookData) => {
  return await serverMutation(`/api/books/${id}`, bookData, "PUT");
};

// Librarian / Admin — Toggle Published / Unpublished
export const toggleBookStatus = async (id) => {
  return await serverMutation(`/api/books/${id}/toggle-publish`, {}, "PATCH");
};

// Admin — Approve & Publish
export const approveBook = async (id) => {
  return await serverMutation(`/api/admin/books/${id}/approve`, {}, "PATCH");
};