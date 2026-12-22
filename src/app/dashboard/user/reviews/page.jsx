import { requireRole } from "@/lib/core/session";
import { getUserDashboardOverview } from "@/lib/api/dashboards";
import { getUserDeliveries, getUserReadingList } from "@/lib/api/deliveries";
import { getUserReviews } from "@/lib/api/reviews";
import { getWishlistBooks } from "@/lib/api/wishlist";
import UserDashboardView from "@/components/dashboard/UserDashboardView";

export const metadata = {
  title: "My Reviews — BiblioDrop",
  description: "Manage your verified reader reviews.",
};

export default async function UserReviewsPage() {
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
      initialTab="reviews"
    />
  );
}
