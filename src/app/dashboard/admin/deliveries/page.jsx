import { requireRole } from "@/lib/core/session";
import {
  getAdminDashboardOverview,
  getAdminUsers,
  getAdminTransactions,
} from "@/lib/api/dashboards";
import { getPendingBooksAdmin, getAllBooksAdmin } from "@/lib/api/books";
import { getAllDeliveriesAdmin } from "@/lib/api/deliveries";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";

export const metadata = {
  title: "Manage Deliveries — BiblioDrop Admin",
};

export default async function AdminDeliveriesPage() {
  await requireRole("admin");

  const [overview, pendingBooks, users, allBooks, deliveries, transactions] = await Promise.all([
    getAdminDashboardOverview(),
    getPendingBooksAdmin(),
    getAdminUsers(),
    getAllBooksAdmin(),
    getAllDeliveriesAdmin(),
    getAdminTransactions(),
  ]);

  return (
    <AdminDashboardView
      overview={overview}
      pendingBooks={pendingBooks}
      users={users}
      allBooks={allBooks}
      deliveries={deliveries}
      transactions={transactions}
      initialTab="deliveries"
    />
  );
}
