import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: { absolute: "Studio — Manhill Dwinarno" },
  robots: { index: false, follow: false },
};
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dbConfigured } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/studio-auth";
import { logoutAction } from "../actions";

const NAV = [
  { href: "/studio", label: "Dashboard" },
  { href: "/studio/projects", label: "Projects" },
  { href: "/studio/now", label: "Currently Working" },
  { href: "/studio/certifications", label: "Certifications" },
  { href: "/studio/experience", label: "Experience" },
  { href: "/studio/education", label: "Education" },
];

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) redirect("/studio/login");

  return (
    <div className="min-h-dvh bg-black text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-6">
            <Link href="/studio" className="text-base font-bold tracking-tighter">
              Studio<span className="text-[#FF5A1F]">.</span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Studio">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="rounded-md px-3 py-2 text-sm text-white/60 transition-colors hover:text-[#FF5A1F]"
            >
              View site
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden" aria-label="Studio mobile">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm whitespace-nowrap text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        {!dbConfigured() ? (
          <p className="mb-8 rounded-lg border border-[#FF5A1F]/50 bg-[#FF5A1F]/10 px-4 py-3 text-sm leading-relaxed text-[#FF5A1F]">
            `DATABASE_URL` belum diatur — studio berjalan dalam mode statis
            (konten dari file lib). Tambahkan connection string Neon ke
            `.env.local` (lokal) / Vercel env (production), jalankan
            `npm run seed`, lalu muat ulang. Perubahan tidak akan tersimpan
            sampai database terhubung.
          </p>
        ) : null}
        {children}
      </main>
    </div>
  );
}
