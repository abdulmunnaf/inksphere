import { requireRole } from "@/lib/core/session";
import { getLibrarianDashboardOverview } from "@/lib/api/dashboards";
import { getLibrarianBooks } from "@/lib/api/books";
import { getLibrarianDeliveries } from "@/lib/api/deliveries";
import LibrarianDashboardView from "@/components/dashboard/LibrarianDashboardView";

export const metadata = {
  title: "Add New Book — BiblioDrop Librarian",
  description: "Submit a new book listing for admin approval and doorstep delivery.",
};

export default async function LibrarianAddBookPage() {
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
      initialTab="add-book"
    />
  );
}
