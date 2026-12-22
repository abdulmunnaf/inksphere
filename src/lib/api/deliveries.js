"use server";

import { protectedFetch, serverMutation } from "../core/server";

// Create Doorstep Delivery Request
export const createDeliveryRequest = async (deliveryData) => {
  return await serverMutation("/api/deliveries", deliveryData, "POST");
};

// Reader: Get Delivery History
export const getUserDeliveries = async () => {
  const data = await protectedFetch("/api/deliveries/user");
  return Array.isArray(data) ? data : [];
};

// Librarian: Get Deliveries for own books
export const getLibrarianDeliveries = async () => {
  const data = await protectedFetch("/api/deliveries/librarian");
  return Array.isArray(data) ? data : [];
};

// Librarian / Admin: Update Delivery Status (Pending -> Dispatched -> Delivered -> Returned)
export const updateDeliveryStatus = async (id, status) => {
  return await serverMutation(`/api/deliveries/${id}/status`, { status }, "PATCH");
};

// Librarian / Admin: Mark Delivered book as Returned (restores book availability)
export const markDeliveryReturned = async (id) => {
  return await serverMutation(`/api/deliveries/${id}/return`, {}, "PATCH");
};

// Admin: Get all platform deliveries
export const getAllDeliveriesAdmin = async () => {
  const data = await protectedFetch("/api/deliveries/librarian?all=true");
  return Array.isArray(data) ? data : [];
};

// Reader: Get My Reading List (books successfully Delivered)
export const getUserReadingList = async () => {
  const data = await protectedFetch("/api/user/reading-list");
  return Array.isArray(data) ? data : [];
};
