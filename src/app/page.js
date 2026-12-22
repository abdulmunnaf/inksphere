import Banner from "@/components/Banner";
import FeaturedBooks from "@/components/Featuredebooks";
import TopLibrarians from "@/components/Topwriters";
import PopularCategories from "@/components/GenresSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import { getFeaturedBooks, getTopLibrarians } from "@/lib/api/books";

export const revalidate = 60;

export default async function Home() {
  const [featuredBooks, topLibrarians] = await Promise.all([
    getFeaturedBooks(),
    getTopLibrarians(),
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Banner Slider/Carousel */}
      <Banner />

      {/* 2. Dynamic Section: Featured Books (Latest 6 from DB) */}
      <FeaturedBooks books={featuredBooks} />

      {/* 3. Extra Section 1: Top Librarians / Providers */}
      <TopLibrarians librarians={topLibrarians} />

      {/* 4. Extra Section 2: Popular Categories */}
      <PopularCategories />

      {/* 5. How It Works Section */}
      <HowItWorksSection />
    </div>
  );
}