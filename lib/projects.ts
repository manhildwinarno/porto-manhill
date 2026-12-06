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

export type CaseStudyBlock = {
  id: string;
  label: string;
  content: string;
};

export type CaseStudy = {
  problem?: string;
  intent?: string;
  hardware?: string;
  build?: string;
  process?: string;
  stack?: string;
  results: string;
};

export type ProjectLinks = {
  demo?: string;
  repo?: string;
  video?: string;
};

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
  caseStudy: CaseStudy;
  links?: ProjectLinks;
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
    caseStudy: {
      problem:
        "Existing telemetry dashboards buried critical threshold alerts beneath dense charts and heavy chrome, slowing down quick bench checks.",
      build:
        "Structured a streaming client state store fed by lightweight SSE updates, keeping layout shifts at zero while highlighting out-of-range readings inline.",
      stack:
        "Next.js App Router for static shell delivery, TypeScript for sensor packet validation, and Tailwind CSS for high-contrast dark surfaces.",
      results:
        "Cut visual scan time during lab testing and kept frame updates steady under 16ms across desktop and tablet screens.",
    },
    links: {
      demo: "https://example.com/signal-board",
      repo: "https://github.com/manhildwinarno/signal-board",
    },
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
    caseStudy: {
      problem:
        "Studio rooms fluctuated in humidity and CO2 without any local indicator, forcing occupants to open a phone app just to check ventilation.",
      hardware:
        "ESP32-C3 module, SCD41 CO2/temperature/humidity sensor, 1.3-inch SH1106 OLED over I2C, and a custom 3D-printed vented enclosure.",
      build:
        "Wrote non-blocking firmware sampling every 10 seconds with deep-sleep calibration hooks and retained MQTT telemetry publishing.",
      results:
        "Ran continuously for three months across two studio rooms, surfacing stale-air spikes early and feeding live metrics to Signal Board.",
    },
    links: {
      demo: "https://example.com/room-node",
      repo: "https://github.com/manhildwinarno/room-node",
    },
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
    caseStudy: {
      problem:
        "New students struggled to connect timetable room codes to physical building wings on congested campus Wi-Fi.",
      build:
        "Pre-indexed room coordinates into a compact JSON lookup served via a tiny Node API and offline-cached React search UI.",
      stack:
        "React for instant client filtering, Node.js for lightweight route endpoints, and SVG floor overlays kept under 40KB.",
      results:
        "Adopted during orientation week by over 300 freshmen with sub-second search response on mobile 3G throttling.",
    },
    links: {
      demo: "https://example.com/campus-nav",
      repo: "https://github.com/manhildwinarno/campus-nav",
    },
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
    caseStudy: {
      intent:
        "Explore how far a strict two-color system (black and acid lime) can carry poster hierarchy without photography or gradients.",
      process:
        "Iterated twelve grid studies in Figma, pushing display leading below 0.9 and pairing hairline rules with tabular event dates.",
      results:
        "Printed five A2 risograph tests and reused the typographic proportions as the basis for this portfolio's display rhythm.",
    },
    links: {
      demo: "https://example.com/poster-series-01",
    },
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
    caseStudy: {
      problem:
        "Student lab assistants coordinated weekly desk shifts through spreadsheets, leading to double-bookings and missed handoff notes.",
      build:
        "Built a transactional PostgreSQL schedule schema with overlap constraints and an inline handoff log attached to each shift block.",
      stack:
        "Next.js server actions, PostgreSQL range checks, and TypeScript shared validation schemas.",
      results:
        "Eliminated overlapping shift edits in team trials and cut weekly rota prep time to under five minutes.",
    },
    links: {
      demo: "https://example.com/shift-ledger",
      repo: "https://github.com/manhildwinarno/shift-ledger",
    },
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
    caseStudy: {
      problem:
        "Rooftop planter beds sat outside Wi-Fi range and dried out unevenly between manual watering rounds.",
      hardware:
        "ESP32 + SX1278 LoRa transceiver, capacitive moisture probe, DS18B20 soil thermistor, 18650 LiFePO4 cell, and a 5V solar trickle panel.",
      build:
        "Implemented 15-minute wake cycles sending compact binary payloads to an indoor gateway forwarding points into InfluxDB.",
      results:
        "Maintained steady battery charge across overcast weeks and cut unnecessary watering runs by roughly a third.",
    },
    links: {
      repo: "https://github.com/manhildwinarno/soil-telemetry",
      video: "https://example.com/soil-telemetry-demo",
    },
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
    caseStudy: {
      problem:
        "Walk-in service counters kept visitors waiting in crowded lobbies without any real-time view of remaining turns.",
      build:
        "Created a WebSocket broadcast hub pushing ticket state diffs to lobby displays and mobile browser sessions with automatic reconnect.",
      stack:
        "React state reducer, Node.js WebSocket server, and local storage ticket recovery so reloads never lose queue position.",
      results:
        "Reached the regional hackathon finals and handled 500 simulated concurrent listeners with under 40ms broadcast latency.",
    },
    links: {
      demo: "https://example.com/queue-pulse",
      repo: "https://github.com/manhildwinarno/queue-pulse",
    },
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
    caseStudy: {
      problem:
        "Workshop benches lacked per-circuit watt visibility when testing motors and hot-air rework stations simultaneously.",
      hardware:
        "SCT-013 split-core current transformer, precision burden resistor bias board, ESP32 ADC sampling front-end, and DIN-rail mount.",
      build:
        "Calibrated RMS current sampling against a bench multimeter and exposed native MQTT discovery topics for Home Assistant.",
      results:
        "Tracked idle vs peak draw within 3% accuracy and flagged an overheating compressor before breaker trips occurred.",
    },
    links: {
      repo: "https://github.com/manhildwinarno/power-meter-node",
    },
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
    caseStudy: {
      intent:
        "Design six-second title bumpers for student film screenings that feel energetic without relying on 3D camera flythroughs.",
      process:
        "Built modular expression rigs in After Effects driving snap-curve word swaps, inverted color flashes, and tight rhythmic audio cues.",
      results:
        "Delivered three aspect ratios (16:9, 9:16, 1:1) screened before four campus showcase nights.",
    },
    links: {
      video: "https://example.com/motion-idents-reel",
    },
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
    caseStudy: {
      problem:
        "Student editors spent hours wrestling with bloated CMS plugins and broken image crops before every issue release.",
      build:
        "Replaced the legacy dashboard with a clean Markdown workflow, frontmatter schema checks, and static pre-rendered issue pages.",
      stack:
        "Next.js static generation, MDX content parsing, and Tailwind typography presets.",
      results:
        "Dropped page load times under one second and archived 40+ back-issue essays with zero runtime database overhead.",
    },
    links: {
      demo: "https://example.com/archive-cms",
      repo: "https://github.com/manhildwinarno/archive-cms",
    },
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
    caseStudy: {
      problem:
        "Smart bulbs force phone apps for basic dimming, while standard desk lamps cannot tie into late-night desk automation.",
      hardware:
        "Bent 1.5mm aluminum shade, EC11 rotary encoder with push switch, MOSFET high-frequency PWM driver, and ESP8266 controller.",
      build:
        "Tuned flicker-free 20kHz dimming curves and synced manual knob turns bi-directionally over local Wi-Fi.",
      results:
        "Still sits on my primary desk daily—instant tactile dimming by hand with automatic shutoff when the workstation sleeps.",
    },
    links: {
      repo: "https://github.com/manhildwinarno/smart-lamp-node",
      video: "https://example.com/smart-lamp-node",
    },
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

export function getCaseStudyBlocks(project: Project): CaseStudyBlock[] {
  const { discipline, caseStudy } = project;
  if (discipline === "Visual") {
    return [
      { id: "intent", label: "Intent", content: caseStudy.intent ?? "" },
      { id: "process", label: "Process", content: caseStudy.process ?? "" },
      { id: "results", label: "Results & Use", content: caseStudy.results },
    ].filter((block) => block.content);
  }
  if (discipline === "Physical") {
    return [
      { id: "problem", label: "Problem", content: caseStudy.problem ?? "" },
      {
        id: "hardware",
        label: "Hardware & BOM",
        content: caseStudy.hardware ?? "",
      },
      { id: "build", label: "Build", content: caseStudy.build ?? "" },
      { id: "results", label: "Results", content: caseStudy.results },
    ].filter((block) => block.content);
  }
  return [
    { id: "problem", label: "Problem", content: caseStudy.problem ?? "" },
    { id: "build", label: "Build", content: caseStudy.build ?? "" },
    { id: "stack", label: "Stack", content: caseStudy.stack ?? "" },
    { id: "results", label: "Results", content: caseStudy.results },
  ].filter((block) => block.content);
}

export function getAdjacentProjects(slug: string): {
  prev: Project;
  next: Project;
} | null {
  const list = getPublished();
  const index = list.findIndex((p) => p.slug === slug);
  if (index === -1 || list.length === 0) return null;
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  return { prev, next };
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
