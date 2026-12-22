"use server";

import { serverMutation } from "../core/server";

export const addBookmark = async (userId, bookId) => {
  return await serverMutation("/api/wishlist", { userId, bookId });
};

export const removeBookmark = async (userId, bookId) => {
  return await serverMutation(`/api/wishlist/${bookId}`, null, "DELETE");
};