import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import TopoBackground from "@/components/TopoBackground";
import { getPublishedProjects } from "@/lib/store";
import { projects as staticProjects } from "@/lib/projects";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteUrl } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const base = siteUrl();
const ogImage = staticProjects[0]?.cover;

export const metadata: Metadata = {
  ...(base ? { metadataBase: new URL(base) } : {}),
  title: {
    default: SITE_TITLE,
    template: "%s — Manhill Dwinarno",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Manhill Dwinarno",
    "Hilman Rabbani Dwinarno",
    "full-stack developer",
    "IoT engineer",
    "embedded systems",
    "PLC automation",
    "computer engineering",
    "IPB University",
  ],
  authors: [{ name: "Hilman Rabbani Dwinarno", url: "https://github.com/manhildwinarno" }],
  creator: "Hilman Rabbani Dwinarno",
  publisher: "Manhill Dwinarno",
  // Canonical only when the production origin is configured — a relative
  // canonical without metadataBase is invalid and tanks the SEO audit.
  ...(base ? { alternates: { canonical: "/" } } : {}),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: base ?? "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    ...(ogImage
      ? { images: [{ url: ogImage, alt: "SASSY — automated IoT ecoprint steaming system dashboard" }] }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    ...(ogImage ? { images: [ogImage] } : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" so no value can break out of the script block.
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Person",
                  "@id": `${base ?? "https://github.com/manhildwinarno"}#person`,
                  name: "Hilman Rabbani Dwinarno",
                  alternateName: "Manhill Dwinarno",
                  jobTitle:
                    "Computer Engineering Technology Undergraduate | Full-Stack, IoT & Automation Engineer",
                  email: "mailto:hilmandwinarno@gmail.com",
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: "Depok",
                    addressRegion: "West Java",
                    addressCountry: "ID",
                  },
                  alumniOf: { "@type": "CollegeOrUniversity", name: "IPB University" },
                  sameAs: [
                    "https://linkedin.com/in/hilmandwinarno",
                    "https://github.com/manhildwinarno",
                    "https://instagram.com/manhillih",
                  ],
                },
                {
                  "@type": "WebSite",
                  name: SITE_NAME,
                  ...(base ? { url: base } : {}),
                  inLanguage: "en",
                  author: { "@id": `${base ?? "https://github.com/manhildwinarno"}#person` },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
