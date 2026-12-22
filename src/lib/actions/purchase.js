"use server";

import { serverMutation } from "../core/server";

export const createDeliveryOrder = async ({
  userId,
  bookId,
  librarianId,
  writerId,
  deliveryFee,
  price,
  transactionId,
  deliveryAddress,
  deliveryPhone,
}) => {
  return await serverMutation("/api/deliveries", {
    userId,
    bookId,
    librarianId: librarianId || writerId,
    deliveryFee: deliveryFee || price,
    transactionId,
    deliveryAddress: deliveryAddress || "Standard Doorstep Delivery",
    deliveryPhone: deliveryPhone || "N/A",
  });
};

// Alias for backward compatibility
export const createPurchase = createDeliveryOrder;