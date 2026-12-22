import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getUserSession, getUserToken } from "@/lib/core/session";

const rawBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";
const baseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

/**
 * Proxies Stripe Checkout Session creation to the Express backend,
 * ensuring the backend is the sole authority for book validation,
 * pricing, ownership checks, and payment record creation.
 */
export async function POST(req) {
  const contentType = req.headers.get("content-type") || "";
  const isJsonRequest = contentType.includes("application/json");

  try {
    let bookId = "";
    let deliveryAddress = "";
    let deliveryPhone = "";
    let deliveryNotes = "";

    if (isJsonRequest) {
      const body = await req.json();
      bookId = body?.bookId || "";
      deliveryAddress = body?.deliveryAddress || "";
      deliveryPhone = body?.deliveryPhone || "";
      deliveryNotes = body?.deliveryNotes || "";
    } else {
      const formData = await req.formData();
      bookId = String(formData.get("bookId") || "");
      deliveryAddress = String(formData.get("deliveryAddress") || "");
      deliveryPhone = String(formData.get("deliveryPhone") || "");
      deliveryNotes = String(formData.get("deliveryNotes") || "");
    }

    if (!bookId) {
      return NextResponse.json({ error: true, message: "Book ID is required" }, { status: 400 });
    }

    const headersList = await headers();
    const origin =
      headersList.get("origin") ||
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
      "http://localhost:3000";

    const [user, token] = await Promise.all([getUserSession(), getUserToken()]);

    if (!user || !token) {
      if (isJsonRequest) {
        return NextResponse.json(
          { error: true, message: "Authentication required", redirect: `/auth/signin?redirect=/books/${bookId}` },
          { status: 401 }
        );
      }
      return NextResponse.redirect(`${origin}/auth/signin?redirect=/books/${bookId}`, 303);
    }

    const backendRes = await fetch(`${baseUrl}/api/payments/create-checkout-session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bookId,
        deliveryAddress,
        deliveryPhone,
        deliveryNotes,
      }),
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));

    if (!backendRes.ok || !data?.url) {
      const errorMessage = data?.message || "Unable to initiate Stripe Checkout";
      if (isJsonRequest) {
        return NextResponse.json(
          { error: true, message: errorMessage },
          { status: backendRes.status || 400 }
        );
      }
      return NextResponse.redirect(
        `${origin}/books/${bookId}?payment=error&message=${encodeURIComponent(errorMessage)}`,
        303
      );
    }

    if (isJsonRequest) {
      return NextResponse.json({
        acknowledged: true,
        url: data.url,
        sessionId: data.sessionId,
        paymentId: data.paymentId,
      });
    }

    return NextResponse.redirect(data.url, 303);
  } catch (error) {
    console.error("Checkout session proxy error:", error);
    if (isJsonRequest) {
      return NextResponse.json(
        { error: true, message: "Failed to initiate payment session" },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Failed to initiate payment session" }, { status: 500 });
  }
}
