import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import TopoBackground from "@/components/TopoBackground";
import { getPublishedProjects } from "@/lib/store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manhilldwinarno",
  description:
    "Personal portfolio of a student software engineer and designer. Engineering, visual, and physical builds.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const previews = (await getPublishedProjects()).slice(0, 6);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-black text-white">
        <SmoothScroll />
        {/* Single global contour backdrop: fixed behind all content. */}
        <TopoBackground />
        <Navbar previews={previews} />
        {/* Fold stage: the navbar tips this whole sheet back when the menu
            opens (folio-fold pattern). Transform is applied/removed by
            Navbar; at rest it is plain flow. */}
        <div id="page-stage" className="relative">
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
