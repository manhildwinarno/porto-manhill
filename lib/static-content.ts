// Static fallback content for About sections — also the seed source for the
// database (scripts/seed.ts). Order is display order.

export type TextItem = {
  year: string;
  title: string;
  org: string;
  desc: string;
};

// Chronological ascending: oldest experience enters first (right), newest
// (GARY, 2026) is the last card to arrive as the track exits left.
export const experiences: TextItem[] = [
  {
    year: "2022",
    title: "Freelance Visual & Motion Designer",
    org: "Self-employed — Minama Es (2022–2023)",
    desc: "Posters, social media, and motion graphics for local SMEs — including a visual identity refresh for Minama Es.",
  },
  {
    year: "2025",
    title: "Event Division Staff",
    org: "Qur'an Festival — IPB University",
    desc: "Coordinating stage rundowns and competition schedules for the main awarding ceremony.",
  },
  {
    year: "2025",
    title: "OHS Division Staff",
    org: "Sikrab TEK — IPB University",
    desc: "Event safety SOPs and rapid on-site hazard mitigation during orientation — zero safety incidents.",
  },
  {
    year: "2026",
    title: "Frontend Developer Staff",
    org: "Codepanda — IPB University",
    desc: "Reusable front-end components and boilerplates; standardized responsive, accessible UI patterns with designers.",
  },
  {
    year: "2026",
    title: "Media and Branding Staff",
    org: "GARY — IPB University",
    desc: "GARY's visual identity: Instagram feeds, carousels, and reusable live-report frame templates.",
  },
];

export const educations: TextItem[] = [
  {
    year: "2024–Present",
    title: "Bachelor of Applied Science — Computer Engineering Technology",
    org: "IPB University — Bogor",
    desc: "Coursework in industrial automation & PLC systems, IoT, embedded systems, digital design & PCB layout, computer networking, cloud computing, and web development.",
  },
  {
    year: "2021–2024",
    title: "IPA (Science)",
    org: "SMA TQT Madinatul Qur'an — Depok",
    desc: "Science program at TQT Madinatul Qur'an, Depok, West Java.",
  },
];
