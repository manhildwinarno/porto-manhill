import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import { getPublished } from "@/lib/projects";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manhill. Engineer x Designer",
  description:
    "Personal portfolio of a student software engineer and designer. Engineering, visual, and physical builds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const previews = getPublished().slice(0, 6);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-black text-white">
        <SmoothScroll />
        <Navbar previews={previews} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
