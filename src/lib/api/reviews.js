"use server";

import { protectedFetch, serverFetch, serverMutation } from "../core/server";

// Public: Fetch all reviews for a book
export const getBookReviews = async (bookId) => {
  if (!bookId) return [];
  const data = await serverFetch(`/api/reviews/book/${bookId}`);
  return Array.isArray(data) ? data : [];
};

// Check if current user is eligible to review (has delivery with status "Delivered")
export const checkCanReviewBook = async (bookId) => {
  if (!bookId) return { canReview: false };
  const data = await protectedFetch(`/api/reviews/can-review/${bookId}`);
  return data || { canReview: false };
};

// Create / Submit Review (Verified by API)
export const submitBookReview = async (reviewData) => {
  return await serverMutation("/api/reviews", reviewData, "POST");
};

// Reader: Fetch all reviews submitted by user
export const getUserReviews = async () => {
  const data = await protectedFetch("/api/reviews/user");
  return Array.isArray(data) ? data : [];
};

// Reader: Edit Review
export const updateBookReview = async (id, data) => {
  return await serverMutation(`/api/reviews/${id}`, data, "PUT");
};

// Reader / Admin: Delete Review
export const deleteBookReview = async (id) => {
  return await serverMutation(`/api/reviews/${id}`, {}, "DELETE");
};
