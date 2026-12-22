import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "BiblioDrop — Online Book Delivery Management System",
  description:
    "BiblioDrop connects avid readers and students with local libraries and independent book collections. Request doorstep delivery, track deliveries, and share verified reader reviews.",
  keywords: [
    "BiblioDrop",
    "book delivery",
    "online library",
    "doorstep book rental",
    "reading management",
    "library delivery system",
  ],
  authors: [{ name: "BiblioDrop Team" }],
  openGraph: {
    title: "BiblioDrop — Online Book Delivery Management System",
    description: "Your Local Library, Delivered directly to your doorstep.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <NavBar />
        <main className="flex-1 pb-16 md:pb-0">{children}</main>
        <Footer />
        <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      </body>
    </html>
  );
}
