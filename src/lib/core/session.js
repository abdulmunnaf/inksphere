import { headers } from "next/headers";
import { auth } from "../auth";
import { redirect } from "next/navigation";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";

export const getUserSession = async () => {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    return session?.user || null;
  } catch (error) {
    console.error("Error retrieving user session:", error);
    return null;
  }
};

export const getUserToken = async () => {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    return session?.session?.token || null;
  } catch (error) {
    console.error("Error retrieving user token:", error);
    return null;
  }
};

/**
 * Fetches the user's role from the Express backend — the single source
 * of truth for roles.
 */
export const getRoleFromDB = async (email) => {
  if (!email) return null;
  try {
    const res = await fetch(`${BASE_URL}/api/users/${encodeURIComponent(email)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const dbUser = await res.json();
    return dbUser?.role || null;
  } catch {
    return null;
  }
};

/** Maps a role string to its dashboard path */
export const getDashboardPath = (role) => {
  const normRole = (role || "").toLowerCase();
  if (normRole === "admin") return "/dashboard/admin";
  if (normRole === "librarian" || normRole === "writer") return "/dashboard/librarian";
  return "/dashboard/user";
};

export const requireRole = async (targetRole) => {
  const user = await getUserSession();
  if (!user) {
    redirect('/auth/signin');
  }

  // Fetch actual role from Express backend
  const actualRole = (await getRoleFromDB(user.email)) || user.role || "user";
  const normActual = actualRole.toLowerCase();

  // Normalize target roles
  const allowed = Array.isArray(targetRole) ? targetRole : [targetRole];
  const isAllowed = allowed.some(r => {
    const normTarget = r.toLowerCase();
    if (normActual === "admin") return true; // Admin has oversight access
    if (normTarget === "user" || normTarget === "reader") {
      return normActual === "user" || normActual === "reader";
    }
    if (normTarget === "librarian" || normTarget === "writer") {
      return normActual === "librarian" || normActual === "writer";
    }
    return normActual === normTarget;
  });

  if (!isAllowed) {
    return redirect('/unauthorized');
  }

  return { ...user, role: actualRole };
};