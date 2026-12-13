import { getPublished, skills } from "@/lib/projects";
import WorkShowcase from "@/components/WorkShowcase";
import WowStrip from "@/components/WowStrip";
import Hero from "@/components/Hero";
import ManifestoStrip from "@/components/ManifestoStrip";
import AboutExperience from "@/components/AboutExperience";
import AboutEducation from "@/components/AboutEducation";
import Certifications from "@/components/Certifications";

export default function Home() {
  const published = getPublished();

  return (
    <div id="top">
      {/* 1. Hero: Name only, organic outline loop + hover, shrink-to-center exit */}
      <Hero />

      {/* 2. Manifesto: Shared lime canvas + organic outline motif */}
      <ManifestoStrip />

      {/* 3. About — Experience: Horizontal scrub right → left along year line */}
      <AboutExperience />

      {/* 4. About — Education: Vertical scrub top → down along year line */}
      <AboutEducation />

      {/* 5. WowStrip: Skills marquee with per-item backlight + z-scale on hover */}
      <section id="skills" aria-label="Skills marquee" className="relative z-10 bg-black">
        <WowStrip skills={skills} />
      </section>

      {/* 6. Work: left-clipped wheel project index + active project documentation */}
      <WorkShowcase projects={published} />

      {/* 7. Certification & Achievements: FlippingWordSwap headline + CardHandGallery */}
      <Certifications />

      {/* 8. Footer (mounted in layout): TextMorph contact headline + Kiln wordmark panel */}
    </div>
  );
}
