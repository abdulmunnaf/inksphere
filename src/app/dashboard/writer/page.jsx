import { redirect } from "next/navigation";

export default function WriterRedirect() {
  redirect("/dashboard/librarian");
}