"use client";

// Skills marquee. Continuous CSS loop (pauses on hover) with a per-item
// hover treatment: backlight glow + z-scale lift. Kept bespoke per policy.
export default function WowStrip({ skills }: { skills: string[] }) {
  const row = [...skills, ...skills];
  return (
    <div className="wow-mask relative overflow-hidden border-y border-zinc-800 py-6 md:py-10">
      <div className="wow-track flex w-max items-center gap-10 pr-10 md:gap-16">
        {row.map((skill, i) => (
          <span
            key={`${skill}-${i}`}
            aria-hidden={i >= skills.length}
            className="wow-item whitespace-nowrap text-4xl font-bold tracking-tighter text-white md:text-6xl"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
