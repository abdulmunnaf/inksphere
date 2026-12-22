import { requireRole } from "@/lib/core/session";
import { getUserDashboardOverview } from "@/lib/api/dashboards";
import { getUserDeliveries, getUserReadingList } from "@/lib/api/deliveries";
import { getUserReviews } from "@/lib/api/reviews";
import { getWishlistBooks } from "@/lib/api/wishlist";
import UserDashboardView from "@/components/dashboard/UserDashboardView";

export const metadata = {
  title: "Reader Dashboard — BiblioDrop",
  description: "Track your book deliveries, reading list, verified reviews, and saved titles.",
};

export default async function UserDashboardPage() {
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
    />
  );
}
