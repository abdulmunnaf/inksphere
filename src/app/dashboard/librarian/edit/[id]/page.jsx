import { redirect } from "next/navigation";
import { requireRole } from "@/lib/core/session";
import { getSingleBook } from "@/lib/api/books";
import LibrarianEditBookForm from "@/components/dashboard/LibrarianEditBookForm";

export const metadata = {
  title: "Edit Book — BiblioDrop Librarian",
};

export default async function LibrarianEditBookPage({ params }) {
  const user = await requireRole(["librarian", "writer", "admin"]);
  const { id } = await params;

  const book = await getSingleBook(id);
  if (!book || book.error || book.message) {
    redirect("/dashboard/librarian/inventory");
  }

  const isOwner =
    user.role === "admin" ||
    book.librarianId === user.id ||
    book.writerId === user.id ||
    book.librarianEmail === user.email;

  if (!isOwner) {
    redirect("/unauthorized");
  }

  return (
    <LibrarianEditBookForm
      book={book}
      redirectPath={user.role === "admin" ? "/dashboard/admin/books" : "/dashboard/librarian/inventory"}
    />
  );
}
