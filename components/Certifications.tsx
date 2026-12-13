"use client";

import Image from "next/image";
import { useState } from "react";
import { FlippingWordSwap } from "@/components/ui/flipping-word-swap";
import { CardHandGallery } from "@/components/ui/card-hand-gallery";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { certifications, type Certification } from "@/lib/certifications";

// Certification & Achievements: flipping headline + a hand of scanned
// certificate sheets. Cards hold art only; the caption lives in the
// Dialog so the fan stays quiet (paper matte, no chrome).
export default function Certifications() {
  const [openCert, setOpenCert] = useState<Certification | null>(null);

  return (
    <section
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
              toClassName="text-[#CDF22B]"
            />
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/50">
            Awards, certifications, and competition results. Click the front
            sheet to read its caption.
          </p>
        </div>

        <div className="mt-10 md:mt-16">
          <CardHandGallery
            cards={certifications.map((cert) => ({
              id: cert.id,
              // Originals are landscape scans; pad them onto a cream 5:7
              // matte so the portrait fan face never crops the document.
              src: cert.src.replace(
                "/image/upload/",
                "/image/upload/c_pad,w_1050,h_1470,b_rgb:F3EFE3/",
              ),
              title: `${cert.title} — ${cert.issuer}`,
            }))}
            cardWidth={232}
            showLabels={false}
            onOpen={(card) =>
              setOpenCert(
                certifications.find((cert) => cert.id === card.id) ?? null,
              )
            }
          />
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
                <p className="mt-1 text-xs tabular-nums text-white/45">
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
