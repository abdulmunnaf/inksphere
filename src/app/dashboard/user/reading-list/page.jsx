import { requireRole } from "@/lib/core/session";
import { getUserDashboardOverview } from "@/lib/api/dashboards";
import { getUserDeliveries, getUserReadingList } from "@/lib/api/deliveries";
import { getUserReviews } from "@/lib/api/reviews";
import { getWishlistBooks } from "@/lib/api/wishlist";
import UserDashboardView from "@/components/dashboard/UserDashboardView";

export const metadata = {
  title: "My Reading List — BiblioDrop",
  description: "View books delivered to your doorstep.",
};

export default async function ReadingListPage() {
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
      initialTab="reading-list"
    />
  );
}
