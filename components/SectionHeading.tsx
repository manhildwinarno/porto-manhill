type Props = {
  title: string;
  body?: string;
  eyebrow?: string;
  tone?: "dark" | "lime";
};

export default function SectionHeading({ title, body, eyebrow, tone = "dark" }: Props) {
  const onLime = tone === "lime";
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p
          className={`text-[11px] uppercase tracking-[0.18em] ${
            onLime ? "text-black" : "text-[#CDF22B]"
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`mt-3 text-4xl md:text-6xl tracking-tighter leading-none font-semibold ${
          onLime ? "text-black" : "text-white"
        }`}
      >
        {title}
      </h2>
      {body ? (
        <p
          className={`mt-4 text-base leading-relaxed max-w-[65ch] ${
            onLime ? "text-black/70" : "text-zinc-400"
          }`}
        >
          {body}
        </p>
      ) : null}
    </div>
  );
}
