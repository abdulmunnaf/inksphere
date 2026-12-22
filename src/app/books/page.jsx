import { Suspense } from "react";
import { getPublishedBooks } from "@/lib/api/books";
import BookCard from "@/components/books/EbookCard";
import FilterBar from "@/components/books/FilterBar";
import PaginationControls from "@/components/books/PaginationControls";

export const metadata = {
  title: "Browse Books — BiblioDrop Doorstep Library Delivery",
  description:
    "Explore diverse book collections from partner libraries and book owners. Search by title, author, category, fee range, and request fast doorstep delivery.",
};

export default async function BrowseBooksPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const limit = 8;

  const { books, totalCount, totalPages, currentPage } = await getPublishedBooks({
    ...params,
    page,
    limit,
  });

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 xl:px-10 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Browse Books
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Discover and request doorstep delivery across {totalCount || 0} verified library titles.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 w-fit">
            {totalCount || 0} Books Available
          </span>
        </div>

        {/* Filter Bar */}
        <div className="mb-8">
          <Suspense fallback={<div className="h-28 rounded-3xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />}>
            <FilterBar />
          </Suspense>
        </div>

        {/* Responsive Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
        {books && books.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center my-8">
            <span className="text-4xl">📚</span>
            <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-200">
              No books found
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              We couldn&apos;t find any books matching your search or filter criteria. Try resetting filters or searching with another keyword.
            </p>
          </div>
        )}

        {/* Server-Side Pagination Controls */}
        <Suspense fallback={null}>
          <PaginationControls
            totalPages={totalPages}
            currentPage={currentPage}
            totalCount={totalCount}
            limit={limit}
          />
        </Suspense>
      </div>
    </div>
  );
}