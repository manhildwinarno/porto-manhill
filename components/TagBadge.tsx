type Props = {
  label: string;
  tone?: "dark" | "lime";
};

export default function TagBadge({ label, tone = "dark" }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs ${
        tone === "lime"
          ? "border-black/30 text-black"
          : "border-zinc-800 text-zinc-300"
      }`}
    >
      {label}
    </span>
  );
}
