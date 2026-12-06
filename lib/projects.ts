export type Discipline = "Engineering" | "Visual" | "Physical";

export type CraftTag =
  | "Software"
  | "Web"
  | "AI"
  | "Systems"
  | "Graphic"
  | "Motion"
  | "Video"
  | "IoT"
  | "Electronics"
  | "Product";

export type ContextTag = "Academic" | "Competition" | "Personal" | "Team";

export type Project = {
  slug: string;
  title: string;
  discipline: Discipline;
  year: string;
  role: string;
  tldr: string;
  cover: string;
  /** Documentation images, in display order. Falls back to the cover. */
  media?: string[];
  craft: CraftTag[];
  context: ContextTag[];
  stack: string[];
  featured?: boolean;
  published: boolean;
  order: number;
};

// Placeholder covers use picsum seeds per discipline.
// TODO: replace cover URLs with real Cloudinary URLs via /admin.
const cover = (seed: string, w = 1200, h = 800) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

// Placeholder documentation sets until real shoot files are supplied.
// Admin will eventually store the same list with an explicit order. The
// count varies here so the showcase's 1-photo and 4+-photo paths are real.
const shots = (seed: string, count = 3) => [
  cover(seed, 1600, 1000),
  ...Array.from({ length: Math.max(0, count - 1) }, (_, i) =>
    cover(`${seed}-detail-${i + 1}`, 1600, 1000),
  ),
];

export const projects: Project[] = [
  {
    slug: "signal-board",
    title: "Signal Board",
    discipline: "Engineering",
    year: "2025",
    role: "Design and build",
    tldr: "Realtime sensor dashboard web app with a plain readable UI.",
    cover: cover("manhill-signal-board"),
    media: shots("manhill-signal-board"),
    craft: ["Software", "Web"],
    context: ["Personal"],
    stack: ["Next.js", "TypeScript", "Tailwind"],
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: "room-node",
    title: "Room Node",
    discipline: "Physical",
    year: "2025",
    role: "Hardware and firmware",
    tldr: "ESP32 room climate and air quality IoT node with a small OLED readout.",
    cover: cover("manhill-room-node"),
    media: shots("manhill-room-node", 4),
    craft: ["IoT", "Electronics"],
    context: ["Academic"],
    stack: ["ESP32", "C++", "MQTT"],
    featured: true,
    published: true,
    order: 2,
  },
  {
    slug: "campus-nav",
    title: "Campus Nav",
    discipline: "Engineering",
    year: "2024",
    role: "Frontend and API",
    tldr: "Campus map and schedule web app built for speed.",
    cover: cover("manhill-campus-nav"),
    media: shots("manhill-campus-nav", 1),
    craft: ["Web", "Systems"],
    context: ["Academic", "Team"],
    stack: ["React", "Node"],
    featured: true,
    published: true,
    order: 3,
  },
  {
    slug: "poster-series-01",
    title: "Poster Series 01",
    discipline: "Visual",
    year: "2025",
    role: "Graphic design",
    tldr: "Bold poster set built on type scale and lime on black.",
    cover: cover("manhill-poster-01"),
    media: shots("manhill-poster-01", 5),
    craft: ["Graphic"],
    context: ["Personal"],
    stack: ["Figma"],
    featured: false,
    published: true,
    order: 4,
  },
  {
    slug: "shift-ledger",
    title: "Shift Ledger",
    discipline: "Engineering",
    year: "2025",
    role: "Full-stack web app",
    tldr: "Team rota and shift handoff web app with conflict checks.",
    cover: cover("manhill-shift-ledger"),
    media: shots("manhill-shift-ledger", 4),
    craft: ["Software", "Web"],
    context: ["Personal"],
    stack: ["Next.js", "PostgreSQL", "TypeScript"],
    featured: false,
    published: true,
    order: 5,
  },
  {
    slug: "soil-telemetry",
    title: "Soil Telemetry",
    discipline: "Physical",
    year: "2024",
    role: "IoT node and gateway",
    tldr: "Solar LoRa moisture and temperature IoT node for rooftop planters.",
    cover: cover("manhill-soil-telemetry"),
    media: shots("manhill-soil-telemetry", 3),
    craft: ["IoT", "Electronics"],
    context: ["Team"],
    stack: ["LoRa", "ESP32", "InfluxDB"],
    featured: false,
    published: true,
    order: 6,
  },
  {
    slug: "queue-pulse",
    title: "Queue Pulse",
    discipline: "Engineering",
    year: "2024",
    role: "Web app and sockets",
    tldr: "Live service queue tracker web app with instant turn updates.",
    cover: cover("manhill-queue-pulse"),
    media: shots("manhill-queue-pulse", 2),
    craft: ["Web", "Systems"],
    context: ["Competition"],
    stack: ["React", "WebSocket", "Node"],
    featured: false,
    published: true,
    order: 7,
  },
  {
    slug: "power-meter-node",
    title: "Power Meter Node",
    discipline: "Physical",
    year: "2024",
    role: "Embedded and PCB",
    tldr: "Non-invasive AC clamp IoT monitor streaming live load curves.",
    cover: cover("manhill-power-meter"),
    media: shots("manhill-power-meter", 2),
    craft: ["IoT", "Electronics"],
    context: ["Academic"],
    stack: ["ESP32", "CT Clamp", "Home Assistant"],
    featured: false,
    published: true,
    order: 8,
  },
  {
    slug: "motion-idents",
    title: "Motion Idents",
    discipline: "Visual",
    year: "2024",
    role: "Motion graphics",
    tldr: "Short ident loops with kinetic type and hard cuts.",
    cover: cover("manhill-motion-idents"),
    media: shots("manhill-motion-idents", 2),
    craft: ["Motion", "Video"],
    context: ["Personal"],
    stack: ["After Effects"],
    featured: false,
    published: true,
    order: 9,
  },
  {
    slug: "archive-cms",
    title: "Archive CMS",
    discipline: "Engineering",
    year: "2023",
    role: "Web app architecture",
    tldr: "Lightweight editorial publishing web app for campus press.",
    cover: cover("manhill-archive-cms"),
    media: shots("manhill-archive-cms", 3),
    craft: ["Web", "Software"],
    context: ["Academic", "Team"],
    stack: ["Next.js", "Markdown", "Tailwind"],
    featured: false,
    published: true,
    order: 10,
  },
  {
    slug: "smart-lamp-node",
    title: "Smart Lamp Node",
    discipline: "Physical",
    year: "2023",
    role: "Product and IoT firmware",
    tldr: "Sheet metal desk lamp with rotary dimmer and Wi-Fi presence sync.",
    cover: cover("manhill-desk-lamp"),
    media: shots("manhill-desk-lamp", 3),
    craft: ["IoT", "Product"],
    context: ["Personal"],
    stack: ["ESP8266", "CAD", "PWM"],
    featured: false,
    published: true,
    order: 11,
  },
];

export function getPublished(): Project[] {
  return projects
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order);
}

export function getFeatured(count = 3): Project[] {
  const pub = getPublished();
  const feat = pub.filter((p) => p.featured);
  return (feat.length >= count ? feat : pub).slice(0, count);
}

export function getByDiscipline(d: Discipline): Project[] {
  return getPublished().filter((p) => p.discipline === d);
}

export function getBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug && p.published);
}

// Skills marquee content for #wow. Single source of truth so the
// marquee, About, and admin stay in sync.
export const skills: string[] = [
  "Motion Graphics",
  "Video Editing",
  "Frontend Developer",
  "Graphic Design",
  "Interface Design",
  "IoT Builds",
];
