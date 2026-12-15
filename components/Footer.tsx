"use client";

import type { SVGProps } from "react";
import { usePathname } from "next/navigation";
import { Mail } from "lucide-react";
import MagneticButton from "./MagneticButton";
import { scrollToTop } from "./SmoothScroll";
import { TextMorph } from "./ui/text-morph";
import KilnWordmarkFooter from "./ui/kiln-wordmark-footer";

// lucide-react 1.x removed brand icons, so the three social marks are inline
// feather-style stroke SVGs (currentColor, 24 viewBox) matching the Lucide set.
function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const iconSocials = [
  { href: "https://linkedin.com/in/hilmandwinarno", label: "LinkedIn", Icon: LinkedinIcon },
  { href: "https://github.com/manhildwinarno", label: "GitHub", Icon: GithubIcon },
  { href: "https://instagram.com/manhillih", label: "Instagram", Icon: InstagramIcon },
  { href: "mailto:hilmandwinarno@gmail.com", label: "Email", Icon: Mail },
];

// Footer (contact merged) per Redesign v2:
// - TextMorph headline cycling BUILD. / DESIGN. / DELIVER. (2600ms hold,
//   680ms gooey morph; reduced motion rests on the first word).
// - Lucide icon socials + magnetic email CTA.
// - KilnWordmarkFooter closing panel: procedural lowercase "manhill"
//   wordmark (pointer weight lens + stamp on click), disc-and-slab backdrop
//   leaning toward the pointer, column links and a legal bar. Retokenized
//   to the lime/black system via props: lime ink on black, near-black disc.
export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/studio")) return null;
  return (
    <footer id="contact" className="relative z-10 overflow-x-clip bg-black text-white">
      <div className="mx-auto max-w-[1600px] px-4 pt-24 pb-16 text-center md:px-8 md:pt-32 md:pb-20">
        <p className="text-xs font-semibold tracking-[0.22em] text-white/60 uppercase">
          Open for internships &amp; freelance
        </p>
        <h2 className="mt-6">
          <TextMorph
            words={["BUILD.", "DESIGN.", "DELIVER."]}
            interval={2600}
            morphDuration={680}
            className="text-[clamp(3rem,10vw,9rem)] leading-[0.95] font-bold tracking-tighter text-white"
          />
        </h2>
        <p className="mx-auto mt-6 max-w-[52ch] text-base leading-relaxed text-white/55">
          Frontend, interfaces, and IoT builds — from first sketch to a working
          demo.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="mailto:hilmandwinarno@gmail.com" variant="lime">
            <Mail aria-hidden="true" className="mr-2 h-4 w-4" />
            hilmandwinarno@gmail.com
          </MagneticButton>
          {iconSocials.map(({ href, label, Icon }) => (
            <MagneticButton key={label} href={href} variant="ghost">
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span className="sr-only">{label}</span>
            </MagneticButton>
          ))}
        </div>
      </div>

      <KilnWordmarkFooter
        brand="Manhill Dwinarno"
        wordmark="manhill"
        motto={["Frontend", "Engineer & Designer"]}
        address={["Depok, West Java", "↳ Available remotely", "hilmandwinarno@gmail.com"]}
        navigationTitle="Index"
        navigation={[
          [
            { label: "Work", href: "/#work" },
            { label: "Experience", href: "/#about-experience" },
            { label: "Achievements", href: "/#achievements" },
            { label: "Contact", href: "#contact" },
          ],
        ]}
        followTitle="Follow"
        socials={[
          [
            {
              label: "LinkedIn",
              href: "https://linkedin.com/in/hilmandwinarno",
            },
            { label: "GitHub", href: "https://github.com/manhildwinarno" },
          ],
          [
            { label: "Instagram", href: "https://instagram.com/manhillih" },
            { label: "Email", href: "mailto:hilmandwinarno@gmail.com" },
          ],
        ]}
        year={new Date().getFullYear()}
        registry="Frontend — Interface — IoT · Built with Next.js"
        legal={[]}
        surface="#161616"
        deep="#000000"
        ink="#FF5A1F"
        paper="#000000"
        fontSans="var(--font-geist-sans), Geist, sans-serif"
        weight={1}
        lens
        onBackToTop={() => scrollToTop()}
      />
    </footer>
  );
}
