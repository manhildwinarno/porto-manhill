type Props = {
  title: string;
  body?: string;
  eyebrow?: string;
};

export default function SectionHeading({ title, body, eyebrow }: Props) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#CDF22B]">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-3 text-4xl md:text-6xl tracking-tighter leading-none font-semibold text-white">
        {title}
      </h2>
      {body ? (
        <p className="mt-4 text-base leading-relaxed text-zinc-400 max-w-[65ch]">
          {body}
        </p>
      ) : null}
    </div>
  );
}
