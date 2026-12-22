import { requireRole } from "@/lib/core/session";
import { getLibrarianDashboardOverview } from "@/lib/api/dashboards";
import { getLibrarianBooks } from "@/lib/api/books";
import { getLibrarianDeliveries } from "@/lib/api/deliveries";
import LibrarianDashboardView from "@/components/dashboard/LibrarianDashboardView";

export const metadata = {
  title: "Manage Deliveries — BiblioDrop Librarian",
  description: "Track and update doorstep book delivery requests.",
};

export default async function LibrarianDeliveriesPage() {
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
      initialTab="deliveries"
    />
  );
}
