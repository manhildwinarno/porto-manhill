import { skills } from "@/lib/projects";
import {
  getCertificationsList,
  getEducationsList,
  getExperiencesList,
  getPublishedProjects,
} from "@/lib/store";
import WorkShowcase from "@/components/WorkShowcase";
import WowStrip from "@/components/WowStrip";
import Hero from "@/components/Hero";
import CurrentlyWorking from "@/components/CurrentlyWorking";
import AboutExperience from "@/components/AboutExperience";
import AboutEducation from "@/components/AboutEducation";
import Certifications from "@/components/Certifications";

export default async function Home() {
  const [published, certs, exps, edus] = await Promise.all([
    getPublishedProjects(),
    getCertificationsList(),
    getExperiencesList(),
    getEducationsList(),
  ]);

  return (
    <div id="top">
      {/* 1. Hero: Name only, organic outline loop + hover, shrink-to-center exit */}
      <Hero />

      {/* 2. Currently Working: Rig Deck (eccentric card carousel, manual navigation) */}
      <CurrentlyWorking projects={published} />

      {/* 3. About — Experience: Horizontal scrub right → left along year line */}
      <AboutExperience items={exps} />

      {/* 4. About — Education: Vertical scrub top → down along year line */}
      <AboutEducation items={edus} />

      {/* 5. WowStrip: Skills marquee with per-item backlight + z-scale on hover */}
      <section id="skills" aria-label="Skills marquee" className="relative z-10 bg-black">
        <WowStrip skills={skills} />
      </section>

      {/* 6. Work: editorial index + sticky preview */}
      <WorkShowcase projects={published} />

      {/* 7. Certification & Achievements: FlippingWordSwap headline + landscape fan */}
      <Certifications items={certs} />

      {/* 8. Footer (mounted in layout): TextMorph contact headline + Kiln wordmark panel */}
    </div>
  );
}
