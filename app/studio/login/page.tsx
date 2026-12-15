import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "@/components/studio/LoginForm";
import { isAdminConfigured, SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/studio-auth";

export const metadata: Metadata = {
  title: { absolute: "Sign in — Studio" },
  robots: { index: false, follow: false },
};

export default async function StudioLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (await verifySessionToken(token)) redirect("/studio");

  const { next } = await searchParams;
  const configured = isAdminConfigured();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-black px-4 text-white">
      <div className="w-full max-w-sm">
        <p className="text-center text-sm font-semibold tracking-[0.22em] text-[#FF5A1F] uppercase">
          Studio
        </p>
        <h1 className="mt-2 text-center text-3xl font-bold tracking-tighter">
          Sign in to manage the site
        </h1>
        {!configured ? (
          <p className="mt-6 rounded-lg border border-[#FF5A1F]/50 bg-[#FF5A1F]/10 px-4 py-3 text-sm leading-relaxed text-[#FF5A1F]">
            Admin belum dikonfigurasi: setel `ADMIN_USERNAME` dan
            `ADMIN_PASSWORD` di environment (lokal: `.env.local`, production:
            Vercel env), lalu muat ulang halaman ini.
          </p>
        ) : (
          <div className="mt-8">
            <LoginForm
              next={
                next && (next === "/studio" || next.startsWith("/studio/"))
                  ? next
                  : "/studio"
              }
            />
          </div>
        )}
      </div>
    </main>
  );
}
