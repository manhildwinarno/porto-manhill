import { MAX_NOW_PUBLISHED, NOW_STATUS_MAX, NOW_TITLE_MAX } from "@/lib/now-config";

const MESSAGES: Record<string, string> = {
  limit: `Kuota ${MAX_NOW_PUBLISHED} entri Published sudah penuh. Jadikan salah satu entri lain draft dulu sebelum mem-publish entri ini.`,
  fields: `Judul (maks ${NOW_TITLE_MAX} karakter) dan status label (maks ${NOW_STATUS_MAX} karakter) wajib diisi; gambar dashboard dan PCB juga wajib.`,
  url: "URL gambar harus http(s) atau path /…, dan Live site URL harus http(s).",
  project: "Project yang dipilih tidak ditemukan. Pilih ulang dari daftar.",
};

export default function NowErrorNotice({ code }: { code?: string }) {
  const message = code ? MESSAGES[code] : undefined;
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-6 rounded-lg border border-[#FF5A1F]/50 bg-[#FF5A1F]/10 px-4 py-3 text-sm leading-relaxed text-[#FF5A1F]"
    >
      {message}
    </p>
  );
}
