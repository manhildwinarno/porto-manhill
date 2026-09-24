import Image from "next/image";
import { getByDiscipline, getFeatured, getPublished } from "@/lib/projects";
import SectionHeading from "@/components/SectionHeading";
import ProjectGrid from "@/components/ProjectGrid";
import WorkFilter from "@/components/WorkFilter";
import WowStrip from "@/components/WowStrip";
import Reveal from "@/components/Reveal";
import MagneticButton from "@/components/MagneticButton";
import TagBadge from "@/components/TagBadge";

export default function Home() {
  const published = getPublished();
  const featured = getFeatured(3);
  const engineering = getByDiscipline("Engineering");
  const visual = getByDiscipline("Visual");
  const physical = getByDiscipline("Physical");

  return (
    <div id="top">
      {/* Hero: split, fits first viewport */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#CDF22B]">
              Software Engineer x Designer
            </p>
            <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none font-bold text-white">
              Bold builds with a sharp visual eye
            </h1>
            <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-zinc-400">
              I build software, visuals, and hardware prototypes with a bold
              design eye.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="#contact">Contact</MagneticButton>
              <MagneticButton href="#work" variant="ghost">
                View Work
              </MagneticButton>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800">
            <Image
              src="https://picsum.photos/seed/manhill-hero/1200/900"
              alt="Selected build and design work collage"
              width={1200}
              height={900}
              priority
              className="h-auto w-full object-cover"
            />
            <div className="absolute bottom-4 left-4 flex gap-2">
              <TagBadge label="Engineering" />
              <TagBadge label="Visual" />
              <TagBadge label="Physical" />
            </div>
          </div>
        </div>
      </section>

      {/* Wow strip: the single marquee */}
      <section id="wow" aria-label="Featured work strip">
        <WowStrip projects={featured} />
      </section>

      {/* Work index with in place filter */}
      <section id="work" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 md:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Selected Work"
            title="Work by discipline"
            body="Filter by Engineering, Visual, or Physical. Each card opens a case page with process and outcome."
          />
        </Reveal>
        <div className="mt-8">
          <WorkFilter projects={published} />
        </div>
      </section>

      {/* Engineering: feature layout */}
      <section id="engineering" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              title="Engineering"
              body="Software and systems work where function leads and clarity wins."
            />
          </Reveal>
          <div className="mt-8">
            <ProjectGrid projects={engineering} layout="feature" />
          </div>
        </div>
      </section>

      {/* Visual: bento layout */}
      <section id="visual" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              title="Visual"
              body="Graphic, motion, and video work built on type scale and contrast."
            />
          </Reveal>
          <div className="mt-8">
            <ProjectGrid projects={visual} layout="bento" />
          </div>
        </div>
      </section>

      {/* Physical: standard grid */}
      <section id="physical" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              title="Physical"
              body="IoT, electronics, and product prototypes tested by hand."
            />
          </Reveal>
          <div className="mt-8">
            <ProjectGrid projects={physical} />
          </div>
        </div>
      </section>

      {/* About: grouped chunks, not a long rule list */}
      <section id="about" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              title="About"
              body="Student and aspiring software engineer with a strong visual practice."
            />
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 p-6">
              <h3 className="text-lg font-semibold text-white">Education</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                University studies with coursework across software, systems, and
                design. Academic projects ship as Engineering or Physical cases.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-[#CDF22B] p-6">
              <h3 className="text-lg font-semibold text-black">Build</h3>
              <p className="mt-2 text-sm leading-relaxed text-black">
                Next.js, React, TypeScript, Tailwind, Neon, Drizzle, ESP32,
                firmware basics.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 p-6">
              <h3 className="text-lg font-semibold text-white">Visual</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Graphic systems, posters, motion idents, short video edits with
                a type first approach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements: card grid for breadth */}
      <section id="achievements" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              title="Achievements"
              body="Competitions and hackathons that shaped how I ship under time pressure."
            />
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Hackathon finalist", body: "Built and demoed a working prototype in 48 hours." },
              { title: "Design award", body: "Poster series selected in a campus showcase." },
              { title: "IoT demo day", body: "Sensor node demo with live readings on stage." },
            ].map((a) => (
              <div key={a.title} className="rounded-2xl border border-zinc-800 p-6">
                <h3 className="text-lg font-semibold text-white">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact: one intent label everywhere */}
      <section id="contact" className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Contact"
              title="Start with a hello"
              body="For internships, freelance visual work, or build collabs. Replies within a few days."
            />
          </Reveal>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticButton href="mailto:hello@example.com">Contact</MagneticButton>
            <MagneticButton href="https://github.com" variant="ghost">
              GitHub
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
