"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#achievements", label: "Achievements" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-zinc-800 bg-black/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="#top" className="text-lg font-bold tracking-tighter text-white">
          MANHILL<span className="text-[#CDF22B]">.</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-zinc-300 hover:text-white">
              {l.label}
            </Link>
          ))}
          <Link
            href="#contact"
            className="rounded-full bg-[#CDF22B] px-5 py-2 text-sm font-semibold text-black active:translate-y-[1px]"
          >
            Contact
          </Link>
        </div>
        <button
          className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          Menu
        </button>
      </nav>
      {open ? (
        <div className="border-t border-zinc-800 bg-black px-4 py-4 md:hidden">
          <div className="grid gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-base text-zinc-200"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="#contact"
              onClick={() => setOpen(false)}
              className="rounded-full bg-[#CDF22B] px-5 py-2 text-center text-sm font-semibold text-black"
            >
              Contact
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
