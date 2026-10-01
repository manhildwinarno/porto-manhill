import { getByDiscipline, getFeatured, getPublished, skills } from "@/lib/projects";
import SectionHeading from "@/components/SectionHeading";
import ProjectGrid from "@/components/ProjectGrid";
import ProjectCard from "@/components/ProjectCard";
import WorkFilter from "@/components/WorkFilter";
import WowStrip from "@/components/WowStrip";
import Reveal from "@/components/Reveal";
import DirectionalReveal from "@/components/DirectionalReveal";
import Hero from "@/components/Hero";
import ManifestoStrip from "@/components/ManifestoStrip";
import About from "@/components/About";
import DriftWord from "@/components/DriftWord";
// import MagneticButton from "@/components/MagneticButton";
import FanStack from "@/components/FanStack";
import SectionBackgroundScrub from "@/components/SectionBackgroundScrub";

export default function Home() {
  const published = getPublished();
  const featured = getFeatured(3);
  const engineering = getByDiscipline("Engineering");
  const visual = getByDiscipline("Visual");
  const physical = getByDiscipline("Physical");

  return (
    <div id="top">
      <Hero />

      {/* Manifesto strip: flows directly into WowStrip with no gap */}
      <ManifestoStrip />

      {/* Wow: skills marquee plus featured proof row */}
      <section id="wow" aria-label="Skills and featured work" className="bg-black">
        <WowStrip skills={skills} />
        <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="Selected"
              title="Featured work"
              body="Three cases picked across disciplines. Each opens a case study with process and outcome."
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featured.map((p, i) => (
              <DirectionalReveal key={p.slug} direction="up" delay={i * 100}>
                <ProjectCard project={p} />
              </DirectionalReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Work index with in-place filter on lime */}
      <section id="work" className="scroll-mt-20 bg-[#CDF22B] text-black">
        <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
          <Reveal>
            <SectionHeading
              tone="lime"
              eyebrow="All work"
              title="Work by discipline"
              body="Filter by Engineering, Visual, or Physical. Each card opens a case page with process and outcome."
            />
          </Reveal>
          <div className="mt-8">
            <WorkFilter projects={published} tone="lime" />
          </div>
        </div>
      </section>

      {/* Engineering on black */}
      <section id="engineering" className="bg-black">
        <DriftWord word="ENGINEERING" />
        <SectionBackgroundScrub from="#000000" to="color-mix(in srgb, #CDF22B 8%, #000000)">
          <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
            <Reveal>
              <SectionHeading
                eyebrow="Software and systems"
                title="Engineering"
                body="Software and systems work where function leads and clarity wins."
              />
            </Reveal>
            <div className="mt-8">
              <ProjectGrid projects={engineering} layout="feature" stagger />
            </div>
          </div>
        </SectionBackgroundScrub>
      </section>

      {/* Visual on lime */}
      <SectionBackgroundScrub from="color-mix(in srgb, #CDF22B 8%, #000000)" to="#CDF22B">
        <section id="visual" className="bg-[#CDF22B] text-black">
          <DriftWord word="VISUAL" tone="lime" />
          <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
            <Reveal>
              <SectionHeading
                tone="lime"
                eyebrow="Graphic, motion, video"
                title="Visual"
                body="Graphic, motion, and video work built on type scale and contrast."
              />
            </Reveal>
            <div className="mt-8">
              <ProjectGrid projects={visual} layout="bento" stagger tone="lime" />
            </div>
          </div>
        </section>
      </SectionBackgroundScrub>

      {/* Physical on black */}
      <section id="physical" className="bg-black">
        <DriftWord word="PHYSICAL" />
        <SectionBackgroundScrub from="#CDF22B" to="#000000">
          <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
            <Reveal>
              <SectionHeading
                eyebrow="IoT, electronics, product"
                title="Physical"
                body="IoT, electronics, and product prototypes tested by hand."
              />
            </Reveal>
            <div className="mt-8">
              <ProjectGrid projects={physical} stagger />
            </div>
          </div>
        </SectionBackgroundScrub>
      </section>

      {/* About on lime */}
      <section id="about" className="bg-[#CDF22B] text-black">
        <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
          <Reveal>
            <SectionHeading
              tone="lime"
              eyebrow="Profile"
              title="About"
              body="Manhill Dwinarno. Student and aspiring software engineer with a strong visual practice."
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <DirectionalReveal direction="up" delay={0}>
              <div className="group relative rounded-3xl border-2 border-[#CDF22B] bg-black p-8 transition-all hover:shadow-[0_0_40px_rgba(205,242,43,0.3)]">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CDF22B]">
                  {/* Abstract geometric icon: 3 stacked horizontal bars */}
                  <svg className="h-6 w-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="3" rx="1.5" />
                    <rect x="3" y="10" width="14" height="3" rx="1.5" />
                    <rect x="3" y="16" width="10" height="3" rx="1.5" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white">Education</h3>
                <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                  University studies with coursework across software, systems,
                  and design. Academic projects ship as Engineering or Physical
                  cases.
                </p>
              </div>
            </DirectionalReveal>
            <DirectionalReveal direction="up" delay={100}>
              <div className="rounded-3xl border-2 border-black/20 bg-white p-8 transition-all hover:border-black/40 hover:shadow-xl">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black">
                  {/* Abstract geometric icon: 2x2 grid with one enlarged dot */}
                  <svg className="h-6 w-6 text-[#CDF22B]" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="7" height="7" rx="2" />
                    <rect x="14" y="3" width="7" height="7" rx="2" />
                    <rect x="3" y="14" width="7" height="7" rx="2" />
                    <circle cx="17.5" cy="17.5" r="4.5" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-black">Build</h3>
                <p className="mt-4 text-sm leading-relaxed text-black/80">
                  Next.js, React, TypeScript, Tailwind, Neon, Drizzle, ESP32,
                  firmware basics.
                </p>
              </div>
            </DirectionalReveal>
            <DirectionalReveal direction="up" delay={200}>
              <div className="rounded-3xl border-2 border-zinc-800 bg-black p-8 transition-all hover:border-zinc-600 hover:shadow-xl">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CDF22B]">
                  {/* Abstract geometric icon: concentric circles / focal target */}
                  <svg className="h-6 w-6 text-black" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="4" fill="currentColor" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white">Visual</h3>
                <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                  Graphic systems, posters, motion idents, short video edits
                  with a type first approach.
                </p>
              </div>
            </DirectionalReveal>
          </div>
        </div>
      </section>

      {/* Achievements on black */}
      <section id="achievements" className="bg-black">
        <DriftWord word="PROOF" />
        <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
          <Reveal>
            <SectionHeading
              eyebrow="Competitions and hackathons"
              title="Achievements"
              body="Competitions and hackathons that shaped how I ship under time pressure."
            />
          </Reveal>
          <div className="mt-10">
            <FanStack
              items={[
                { title: "Hackathon finalist", body: "Built and demoed a working prototype in 48 hours.", meta: "2025" },
                { title: "Design award", body: "Poster series selected in a campus showcase.", meta: "2024" },
                { title: "IoT demo day", body: "Sensor node demo with live readings on stage.", meta: "2024" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Contact closer on lime */}
      <section id="contact" className="bg-[#CDF22B] text-black">
        <DriftWord word="CONTACT" tone="lime" />
        <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
          <Reveal>
            <SectionHeading
              tone="lime"
              eyebrow="Contact"
              title="Start with a hello"
              body="For internships, freelance visual work, or build collabs. Replies within a few days."
            />
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DirectionalReveal direction="up" delay={0}>
              <a
                href="mailto:hello@example.com"
                className="group flex items-center justify-between rounded-3xl border-2 border-black/15 bg-white p-6 transition-all hover:border-[#CDF22B] hover:bg-[#CDF22B] hover:text-black"
              >
                <div className="flex flex-col items-start">
                  <span className="text-lg font-bold text-black group-hover:text-black">Email</span>
                  <span className="text-sm text-zinc-500 group-hover:text-black/70">hello@example.com</span>
                </div>
                <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </DirectionalReveal>
            <DirectionalReveal direction="up" delay={100}>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-3xl border-2 border-black/15 bg-white p-6 transition-all hover:border-[#CDF22B] hover:bg-[#CDF22B] hover:text-black"
              >
                <div className="flex flex-col items-start">
                  <span className="text-lg font-bold text-black group-hover:text-black">GitHub</span>
                  <span className="text-sm text-zinc-500 group-hover:text-black/70">@github.com</span>
                </div>
                <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </DirectionalReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
