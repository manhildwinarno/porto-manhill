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
    tldr: "Realtime sensor dashboard with a plain readable UI.",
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
    slug: "campus-nav",
    title: "Campus Nav",
    discipline: "Engineering",
    year: "2024",
    role: "Frontend and API",
    tldr: "Campus map and schedule helper built for speed.",
    cover: cover("manhill-campus-nav"),
    media: shots("manhill-campus-nav", 1),
    craft: ["Web", "Systems"],
    context: ["Academic", "Team"],
    stack: ["React", "Node"],
    featured: true,
    published: true,
    order: 2,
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
    featured: true,
    published: true,
    order: 3,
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
    order: 4,
  },
  {
    slug: "room-node",
    title: "Room Node",
    discipline: "Physical",
    year: "2025",
    role: "Hardware and firmware",
    tldr: "ESP based room sensor node with a small display.",
    cover: cover("manhill-room-node"),
    media: shots("manhill-room-node", 4),
    craft: ["IoT", "Electronics"],
    context: ["Academic"],
    stack: ["ESP32", "C++"],
    featured: false,
    published: true,
    order: 5,
  },
  {
    slug: "desk-lamp-02",
    title: "Desk Lamp 02",
    discipline: "Physical",
    year: "2023",
    role: "Product and prototype",
    tldr: "Sheet metal lamp prototype with a simple hinge.",
    cover: cover("manhill-desk-lamp"),
    media: shots("manhill-desk-lamp"),
    craft: ["Product"],
    context: ["Personal"],
    stack: ["CAD", "Prototype"],
    featured: false,
    published: true,
    order: 6,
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
