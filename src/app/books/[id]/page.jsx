import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSingleBook } from "@/lib/api/books";
import { getBookReviews, checkCanReviewBook } from "@/lib/api/reviews";
import { checkWishlistStatus } from "@/lib/api/wishlist";
import { getRoleFromDB } from "@/lib/core/session";
import BookDetailsView from "@/components/books/BookDetailsView";
import Link from "next/link";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const book = await getSingleBook(id);
  if (!book) return { title: "Book Not Found — BiblioDrop" };

  return {
    title: `${book.title} — BiblioDrop Doorstep Delivery`,
    description: book.description || book.shortDescription || `Borrow ${book.title} for doorstep delivery.`,
  };
}

export default async function BookDetailPage({ params }) {
  const { id } = await params;

  const [book, reviews] = await Promise.all([
    getSingleBook(id),
    getBookReviews(id),
  ]);

  if (!book || book.message || book.error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="text-center max-w-md">
          <span className="text-5xl">📖</span>
          <h2 className="mt-4 text-2xl font-black text-slate-800 dark:text-slate-100">
            Book Not Found
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            The book you are looking for does not exist, was unpublished, or has been removed from circulation.
          </p>
          <Link
            href="/books"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 text-sm font-bold text-white shadow-sm"
          >
            Browse Other Books
          </Link>
        </div>
      </div>
    );
  }

  // Session & User check
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (e) {
    console.warn("Could not retrieve session on book detail page:", e.message);
  }

  const currentUser = session?.user || null;
  let userRole = currentUser?.role || "user";
  if (currentUser?.email) {
    const dbRole = await getRoleFromDB(currentUser.email);
    if (dbRole) userRole = dbRole;
  }

  const isOwner = Boolean(
    currentUser &&
      (book.librarianId === currentUser.id ||
        book.writerId === currentUser.id ||
        book.librarianEmail === currentUser.email)
  );

  let canReview = false;
  let hasReviewed = false;
  let existingReview = null;
  let isWishlisted = false;

  if (currentUser) {
    const [reviewStatus, wishlistStatus] = await Promise.all([
      checkCanReviewBook(id),
      checkWishlistStatus(id),
    ]);

    canReview = reviewStatus?.canReview || false;
    hasReviewed = reviewStatus?.hasReviewed || false;
    existingReview = reviewStatus?.existingReview || null;
    isWishlisted = wishlistStatus?.wishlisted || false;
  }

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 px-4 py-10 sm:px-6 lg:px-8 xl:px-10 transition-colors">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400">Home</Link>
          <span>/</span>
          <Link href="/books" className="hover:text-emerald-600 dark:hover:text-emerald-400">Browse Books</Link>
          <span>/</span>
          <span className="text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[200px]">{book.title}</span>
        </div>

        <BookDetailsView
          book={book}
          currentUser={currentUser}
          userRole={userRole}
          isOwner={isOwner}
          canReview={canReview}
          hasReviewed={hasReviewed}
          existingReview={existingReview}
          reviews={reviews}
          initialWishlisted={isWishlisted}
        />
      </div>
    </div>
  );
}
