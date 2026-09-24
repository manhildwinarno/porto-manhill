"use client";

export default function WowStrip({ skills }: { skills: string[] }) {
  const row = [...skills, ...skills];
  return (
    <div className="wow-mask overflow-hidden border-y border-zinc-800 py-6">
      <div className="wow-track flex w-max items-center gap-10 pr-10">
        {row.map((skill, i) => (
          <span
            key={`${skill}-${i}`}
            aria-hidden={i >= skills.length}
            className={`whitespace-nowrap text-4xl font-bold tracking-tighter md:text-6xl ${
              i % 2 === 0 ? "text-white" : "text-stroke-lime"
            }`}
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
