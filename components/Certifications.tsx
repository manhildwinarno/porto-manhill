"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FlippingWordSwap } from "@/components/ui/flipping-word-swap";
import { CardHandGallery } from "@/components/ui/card-hand-gallery";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { certifications, type Certification } from "@/lib/certifications";

// Certification & Achievements: flipping headline + a hand of landscape
// certificate sheets. The front sheet's title/issuer/year sit in a caption
// bar under the fan (with clickable segment indicators); a giant outlined
// ghost word of the active issuer fills the backdrop. The global
// TopoBackground fades out while this section is on screen so its contour
// lines never cross the documents. Clicking the front sheet opens the
// Dialog with the full scan + caption.
export default function Certifications({ items = certifications }: { items?: Certification[] }) {
  const [openCert, setOpenCert] = useState<Certification | null>(null);
  const [activeId, setActiveId] = useState(items[0]?.id ?? certifications[0]!.id);
  const sectionRef = useRef<HTMLElement>(null);

  const activeCert =
    items.find((c) => c.id === activeId) ?? items[0] ?? certifications[0]!;

  // Keep the documents clean: fade the global topo layer out while this
  // section is substantially on screen, restore it on the way out.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.dispatchEvent(
          new CustomEvent(entry.isIntersecting ? "topo:suppress" : "topo:unsuppress"),
        );
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.dispatchEvent(new CustomEvent("topo:unsuppress"));
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="achievements"
      aria-label="Certification and achievements"
      className="relative z-10 overflow-hidden bg-black text-white"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <h2 className="text-[clamp(2.4rem,6vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.05em]">
            <FlippingWordSwap
              word1="Certification"
              word2="Achievements"
              duration={400}
              stagger={44}
              toClassName="text-[#FF5A1F]"
            />
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/50">
            Awards, certifications, and competition results. Click the front
            sheet to read its caption.
          </p>
        </div>

        <div className="relative mt-6 md:mt-10" data-no-topo>
          {/* Ghost issuer word behind the fan, swaps with the active sheet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span
              key={activeCert.id}
              className="text-[clamp(5rem,17vw,15rem)] leading-none font-bold tracking-tighter whitespace-nowrap text-transparent select-none"
              style={{ WebkitTextStroke: "1px rgba(255,90,31,0.13)" }}
            >
              {activeCert.ghost}
            </span>
          </div>

          <CardHandGallery
            cards={items.map((cert) => ({
              id: cert.id,
              src: cert.src,
              title: `${cert.title} — ${cert.issuer}`,
            }))}
            activeId={activeId}
            cardWidth={300}
            cardRatio={1.4}
            showLabels={false}
            onSelect={(card) => setActiveId(card.id)}
            onOpen={(card) =>
              setOpenCert(
                items.find((cert) => cert.id === card.id) ?? null,
              )
            }
          />
        </div>

        {/* Caption bar: active sheet identity + segment indicators */}
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <p aria-live="polite" className="text-lg font-semibold text-white">
            {activeCert.title}
            <span className="ml-3 text-sm font-medium text-white/60">
              {activeCert.issuer} ·{" "}
              <span className="text-[#FF5A1F] tabular-nums">{activeCert.year}</span>
            </span>
          </p>
          <div className="flex items-center gap-2" role="tablist" aria-label="Certificates">
            {items.map((cert) => (
              <button
                key={cert.id}
                type="button"
                role="tab"
                aria-selected={cert.id === activeId}
                aria-label={cert.title}
                onClick={() => setActiveId(cert.id)}
                className={`h-[3px] cursor-pointer rounded-full transition-all duration-300 ${
                  cert.id === activeId ? "w-12 bg-[#FF5A1F]" : "w-6 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <Dialog
        open={openCert !== null}
        onOpenChange={(open) => !open && setOpenCert(null)}
      >
        <DialogContent className="max-w-[min(820px,92vw)] gap-0 border border-white/10 bg-black p-0 pt-12 sm:max-w-[min(820px,92vw)]">
          <DialogTitle className="sr-only">
            {openCert ? `${openCert.title} — ${openCert.issuer}` : "Certificate"}
          </DialogTitle>
          {openCert ? (
            <>
              <div className="relative h-[62vh] w-full overflow-hidden bg-[#F3EFE3]">
                <Image
                  src={openCert.src}
                  alt={`${openCert.title} certificate`}
                  fill
                  sizes="92vw"
                  unoptimized
                  className="object-contain"
                />
              </div>
              <div className="border-t border-white/10 px-6 py-5">
                <p className="text-base font-medium text-white">
                  {openCert.title}
                </p>
                <p className="mt-1 text-xs tabular-nums text-white/60">
                  {openCert.issuer} · {openCert.year}
                </p>
                <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-white/55">
                  {openCert.caption}
                </p>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
