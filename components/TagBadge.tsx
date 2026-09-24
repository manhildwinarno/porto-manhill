type Props = {
  label: string;
};

export default function TagBadge({ label }: Props) {
  return (
    <span className="inline-flex items-center rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-300">
      {label}
    </span>
  );
}
