import { redirect } from "next/navigation";
import { getUserToken } from "./session";

const rawBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";
const baseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

export const authHeader = async () => {
  const token = await getUserToken();
  const header = token ? { authorization: `Bearer ${token}` } : {};
  return header;
};

/**
 * handleStatus — parse the API response.
 *
 * Hard-redirect rules:
 *   401 → Only redirect when `redirectOn401` is explicitly true (i.e. the
 *         caller is certain the user must be logged in).  For optional or
 *         public calls we return null so the page can degrade gracefully
 *         instead of bouncing a logged-in user to /auth/signin.
 *   403 → Always redirect to /unauthorized (the user IS logged in but lacks
 *         the required role).
 */
const handleStatus = async (res, { redirectOn401 = false } = {}) => {
  if (res.status === 401) {
    if (redirectOn401) redirect("/auth/signin");
    return null; // caller handles missing auth gracefully
  }
  if (res.status === 403) {
    redirect("/unauthorized");
  }

  try {
    const data = await res.json();
    if (!res.ok) {
      if (data && typeof data === "object" && !Array.isArray(data)) {
        return { ...data, error: true, ok: false, status: res.status };
      }
      return { error: true, ok: false, status: res.status, message: "Request failed" };
    }
    return data;
  } catch {
    return { status: res.status, ok: res.ok, error: !res.ok };
  }
};

/**
 * serverFetch — public or optional-auth GET.
 * Returns null on 401 (never redirects to signin).
 */
export const serverFetch = async (path) => {
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: {
        ...(await authHeader()),
      },
      cache: "no-store",
    });
    return handleStatus(res);
  } catch (error) {
    console.error(`serverFetch error on ${path}:`, error);
    return null;
  }
};

/**
 * protectedFetch — authenticated GET.
 * Returns null on 401 so the calling page/component can degrade gracefully.
 * Use strictFetch when you absolutely need a redirect on 401.
 */
export const protectedFetch = async (path) => {
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: await authHeader(),
      cache: "no-store",
    });
    return handleStatus(res);
  } catch (error) {
    console.error(`protectedFetch error on ${path}:`, error);
    return null;
  }
};

/**
 * strictFetch — authenticated GET that HARD-REDIRECTS to /auth/signin on 401.
 * Use ONLY for pages that strictly require authentication (dashboard pages, etc).
 */
export const strictFetch = async (path) => {
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: await authHeader(),
      cache: "no-store",
    });
    return handleStatus(res, { redirectOn401: true });
  } catch (error) {
    console.error(`strictFetch error on ${path}:`, error);
    return null;
  }
};

/**
 * serverMutation — authenticated POST / PUT / PATCH / DELETE.
 * Returns null on 401 (does not redirect). The calling action should handle
 * auth errors.  For pages that need a redirect, wrap in strictFetch instead.
 */
export const serverMutation = async (path, data, method = "POST") => {
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
      ...(data !== null && data !== undefined && { body: JSON.stringify(data) }),
    });

    return handleStatus(res);
  } catch (error) {
    console.error(`serverMutation error on ${path}:`, error);
    return { error: true, message: error.message };
  }
};
