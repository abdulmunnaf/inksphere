import { requireRole } from "@/lib/core/session";
import { getLibrarianDashboardOverview } from "@/lib/api/dashboards";
import { getLibrarianBooks } from "@/lib/api/books";
import { getLibrarianDeliveries } from "@/lib/api/deliveries";
import LibrarianDashboardView from "@/components/dashboard/LibrarianDashboardView";

export const metadata = {
  title: "Librarian Dashboard — BiblioDrop",
  description: "Manage your library inventory, add new books, and track doorstep deliveries.",
};

export default async function LibrarianDashboardPage() {
  const user = await requireRole(["librarian", "writer", "admin"]);

  const [overview, books, deliveries] = await Promise.all([
    getLibrarianDashboardOverview(),
    getLibrarianBooks(user.id),
    getLibrarianDeliveries(),
  ]);

  return (
    <LibrarianDashboardView
      overview={overview}
      books={books}
      deliveries={deliveries}
      currentUser={user}
    />
  );
}
