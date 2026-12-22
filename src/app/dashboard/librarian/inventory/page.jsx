import { requireRole } from "@/lib/core/session";
import { getLibrarianDashboardOverview } from "@/lib/api/dashboards";
import { getLibrarianBooks } from "@/lib/api/books";
import { getLibrarianDeliveries } from "@/lib/api/deliveries";
import LibrarianDashboardView from "@/components/dashboard/LibrarianDashboardView";

export const metadata = {
  title: "Manage Inventory — BiblioDrop Librarian",
  description: "Manage your listed books, approval status, and availability.",
};

export default async function LibrarianInventoryPage() {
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
      initialTab="inventory"
    />
  );
}
