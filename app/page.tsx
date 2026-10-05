import { getPublished, skills } from "@/lib/projects";
import SectionHeading from "@/components/SectionHeading";
import WorkFilter from "@/components/WorkFilter";
import WowStrip from "@/components/WowStrip";
import Reveal from "@/components/Reveal";
import Hero from "@/components/Hero";
import ManifestoStrip from "@/components/ManifestoStrip";
import AboutExperience from "@/components/AboutExperience";
import AboutEducation from "@/components/AboutEducation";
import DriftWord from "@/components/DriftWord";
import FanStack from "@/components/FanStack";
import TerrainErosionCarve from "@/components/ui/terrain-erosion-carve";

export default function Home() {
  const published = getPublished();

  return (
    <div id="top" className="relative">
      {/* Fixed topographic background — visible through lime sections, hidden by black */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <TerrainErosionCarve
          className="h-full w-full"
          showReadout={false}
          aria-label="Topographic contour background"
        />
      </div>

      {/* 1. Hero: Name only, organic outline loop + hover, shrink-to-center exit */}
      <Hero />

      {/* 2. Manifesto: Shared lime canvas + organic outline motif */}
      <ManifestoStrip />

      {/* 3. About — Experience: Horizontal scrub right → left along year line */}
      <AboutExperience />

      {/* 4. About — Education: Vertical scrub top → down along year line */}
      <AboutEducation />

      {/* 5. WowStrip: Skills marquee with per-item backlight + z-scale on hover */}
      <section id="skills" aria-label="Skills marquee" className="bg-black">
        <WowStrip skills={skills} />
      </section>

      {/* 6. Work: Single filtered grid (All / Engineering / Visual / Physical) */}
      <section id="work" className="scroll-mt-20 bg-black text-white">
        <DriftWord word="WORK" />
        <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
          <Reveal>
            <SectionHeading
              eyebrow="Portfolio"
              title="Selected Work"
              body="Filter by Engineering, Visual, or Physical. Each card opens a case study with details."
            />
          </Reveal>
          <div className="mt-8">
            <WorkFilter projects={published} tone="dark" />
          </div>
        </div>
      </section>

      {/* 7. Certification & Achievements: Reused FanStack scrub-straighten */}
      <section id="achievements" className="bg-black text-white">
        <DriftWord word="PROOF" />
        <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
          <Reveal>
            <SectionHeading
              eyebrow="Competitions and hackathons"
              title="Certification & Achievements"
              body="Recognitions, hackathons, and certifications that shaped my engineering and design craft."
            />
          </Reveal>
          <div className="mt-10">
            <FanStack
              items={[
                {
                  title: "Hackathon Finalist",
                  body: "Built and demoed a working full-stack IoT prototype under 48 hours.",
                  meta: "2025",
                },
                {
                  title: "Design Award",
                  body: "Poster and kinetic identity series selected in a national creative showcase.",
                  meta: "2024",
                },
                {
                  title: "IoT Demo Day",
                  body: "Sensor node telemetry and live dashboard presented on stage.",
                  meta: "2024",
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* 8. Footer: Merged contact + socials, headline char reveal, pulse centerpiece */}
    </div>
  );
}
