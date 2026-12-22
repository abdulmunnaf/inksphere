import { requireRole } from "@/lib/core/session";
import { getUserDashboardOverview } from "@/lib/api/dashboards";
import { getUserDeliveries, getUserReadingList } from "@/lib/api/deliveries";
import { getUserReviews } from "@/lib/api/reviews";
import { getWishlistBooks } from "@/lib/api/wishlist";
import UserDashboardView from "@/components/dashboard/UserDashboardView";

export const metadata = {
  title: "My Deliveries — BiblioDrop",
  description: "Track your doorstep book delivery requests and transaction history.",
};

export default async function DeliveriesPage() {
  await requireRole(["user", "reader", "admin"]);

  const [overview, deliveries, readingList, reviews, wishlist] = await Promise.all([
    getUserDashboardOverview(),
    getUserDeliveries(),
    getUserReadingList(),
    getUserReviews(),
    getWishlistBooks(),
  ]);

  return (
    <UserDashboardView
      overview={overview}
      deliveries={deliveries}
      readingList={readingList}
      reviews={reviews}
      wishlist={wishlist}
      initialTab="deliveries"
    />
  );
}
