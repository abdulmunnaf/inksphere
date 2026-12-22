"use server";

import { protectedFetch, serverMutation } from "../core/server";

export const getWishlistBooks = async () => {
  const data = await protectedFetch("/api/wishlist");
  return Array.isArray(data) ? data : [];
};

export const addToWishlist = async (bookId) => {
  return await serverMutation("/api/wishlist", { bookId }, "POST");
};

export const removeFromWishlist = async (bookId) => {
  return await serverMutation(`/api/wishlist/${bookId}`, {}, "DELETE");
};

export const checkWishlistStatus = async (bookId) => {
  if (!bookId) return { wishlisted: false };
  const data = await protectedFetch(`/api/wishlist/check/${bookId}`);
  return data || { wishlisted: false };
};
