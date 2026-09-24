import { getByDiscipline, getFeatured, getPublished, skills } from "@/lib/projects";
import SectionHeading from "@/components/SectionHeading";
import ProjectGrid from "@/components/ProjectGrid";
import ProjectCard from "@/components/ProjectCard";
import WorkFilter from "@/components/WorkFilter";
import WowStrip from "@/components/WowStrip";
import Reveal from "@/components/Reveal";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import DriftWord from "@/components/DriftWord";
import MagneticButton from "@/components/MagneticButton";

export default function Home() {
  const published = getPublished();
  const featured = getFeatured(3);
  const engineering = getByDiscipline("Engineering");
  const visual = getByDiscipline("Visual");
  const physical = getByDiscipline("Physical");

  return (
    <div id="top">
      <Hero />

      {/* Statement: narrative rhythm between hero and proof */}
      <Manifesto />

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
              <Reveal key={p.slug} delay={i * 90}>
                <ProjectCard project={p} />
              </Reveal>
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
      </section>

      {/* Visual on lime */}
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

      {/* Physical on black */}
      <section id="physical" className="bg-black">
        <DriftWord word="PHYSICAL" />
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
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Reveal delay={0}>
              <div className="rounded-3xl bg-black p-8">
                <h3 className="text-lg font-semibold text-white">Education</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  University studies with coursework across software, systems,
                  and design. Academic projects ship as Engineering or Physical
                  cases.
                </p>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="rounded-3xl bg-white p-8">
                <h3 className="text-lg font-semibold text-black">Build</h3>
                <p className="mt-3 text-sm leading-relaxed text-black">
                  Next.js, React, TypeScript, Tailwind, Neon, Drizzle, ESP32,
                  firmware basics.
                </p>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="rounded-3xl bg-black p-8">
                <h3 className="text-lg font-semibold text-white">Visual</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Graphic systems, posters, motion idents, short video edits
                  with a type first approach.
                </p>
              </div>
            </Reveal>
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
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Hackathon finalist", body: "Built and demoed a working prototype in 48 hours." },
              { title: "Design award", body: "Poster series selected in a campus showcase." },
              { title: "IoT demo day", body: "Sensor node demo with live readings on stage." },
            ].map((a, i) => (
              <Reveal key={a.title} delay={i * 90}>
                <div className="rounded-3xl border border-zinc-800 p-8">
                  <h3 className="text-lg font-semibold text-white">{a.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{a.body}</p>
                </div>
              </Reveal>
            ))}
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
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticButton href="mailto:hello@example.com" variant="black">
              Contact
            </MagneticButton>
            <MagneticButton href="https://github.com" variant="ink">
              GitHub
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
