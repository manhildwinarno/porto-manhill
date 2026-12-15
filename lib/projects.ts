// Real portfolio data (text distilled from the owner's CV; media hosted on
// Cloudinary — paste-URL flow, no SDK or credentials in the repo).
// `media` order is display order. Covers/galleries get a width-capped,
// auto-format delivery transform; originals stay untouched in Cloudinary.

const CL = (id: string) =>
  `https://res.cloudinary.com/jih8u2u5/image/upload/c_limit,w_1920,q_auto:good,f_auto/${id}`;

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

/** Controlled vocabularies (PRD content model) — enforced in /studio forms. */
export const CRAFT_TAGS_BY_DISCIPLINE: Record<Discipline, CraftTag[]> = {
  Engineering: ["Software", "Web", "AI", "Systems"],
  Visual: ["Graphic", "Motion", "Video"],
  Physical: ["IoT", "Electronics", "Product"],
};

export const CONTEXT_TAGS: ContextTag[] = ["Academic", "Competition", "Personal", "Team"];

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
  /** Second repository (e.g. separate firmware repo). */
  repo2?: string;
  video?: string;
  /** Second demonstration video. */
  video2?: string;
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

export const projects: Project[] = [
  {
    slug: "sassy",
    title: "SASSY",
    discipline: "Physical",
    year: "2026",
    role: "IoT systems & full-stack build",
    tldr: "Automated IoT steaming system that monitors and controls ecoprint production temperature and combustion — with a live web dashboard and auto-tuning PID loop.",
    cover: CL("sassy_landing-page.png"),
    media: [CL("sassy_landing-page.png"), CL("sassy_pcb.png")],
    craft: ["IoT", "Product"],
    context: ["Academic"],
    stack: ["Next.js", "Supabase", "PostgreSQL", "FastAPI", "Random Forest", "ESP32-S3", "DipTrace"],
    caseStudy: {
      problem:
        "Ecoprint fabric and leather steaming was tracked manually — temperature and combustion parameters drifted unchecked, making results inconsistent from batch to batch.",
      hardware:
        "Custom 101 × 96.19 mm PCB (DipTrace) around an ESP32-S3: PT100 sensors via MAX31865, MCP23017 I/O expanders, TB6600 stepper drivers, keypad, actuators, and DFPlayer audio alerts with multi-stage input validation.",
      build:
        "Real-time monitoring dashboard (Next.js, Tailwind, Supabase) with a 3D product viewer and clickable hardware schematic, fed by a FastAPI backend that uses Random Forest models for automated PID tuning over PostgreSQL telemetry logs.",
      results:
        "Manual temperature tracking replaced by automated workflow controls — operators watch the process live and let the tuned loop hold parameters steady.",
    },
    links: {
      demo: "https://sassy.biz.id",
      repo: "https://github.com/arisesassy/sassy-monitoring",
    },
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: "sesama",
    title: "SESAMA",
    discipline: "Engineering",
    year: "2026",
    role: "Machine learning & web app",
    tldr: "Real-time Indonesian sign language translator (SIBI & BISINDO) that reads hand gestures, builds transcripts, and speaks them aloud.",
    cover: CL("sesama_landing-page.png"),
    media: [CL("sesama_landing-page.png"), CL("sesama-mode_text-to-graphics.png")],
    craft: ["AI", "Software", "Web"],
    context: ["Academic"],
    stack: ["Python", "Google MediaPipe", "Scikit-Learn", "XGBoost", "Streamlit", "gTTS"],
    caseStudy: {
      problem:
        "Communication barriers for sign language users who fingerspell in SIBI (one-handed) or BISINDO (two-handed) alphabets, with few accessible real-time translation tools.",
      build:
        "MediaPipe extracts 3D hand landmarks (63 features for SIBI, 126 for BISINDO) classified in real time with adjustable confidence thresholds, hold-to-capture stabilization, a transcript builder, and gTTS voice output — plus text-to-graphics illustrations so learners can spell visually.",
      stack:
        "Deduplicated dataset, 80:20 stratified splits, leakage-free StandardScaler preprocessing, then SVM (RBF), Random Forest, and XGBoost compared on equal footing inside a custom Streamlit workspace.",
      results:
        "95.92% test accuracy for SIBI and 95.95% for BISINDO, with live sign-to-text, voice read-out, and a visual learning mode.",
    },
    links: {
      demo: "https://sesama.streamlit.app",
      repo: "https://github.com/manhildwinarno/sesama",
    },
    featured: true,
    published: true,
    order: 2,
  },
  {
    slug: "siagakita",
    title: "SIAGAKITA",
    discipline: "Engineering",
    year: "2026",
    role: "Frontend lead",
    tldr: "Offline-first disaster mitigation and evacuation platform that keeps working when the network goes down.",
    cover: CL("Desktop_Layout.jpg"),
    media: [CL("Desktop_Layout.jpg"), CL("Mobile_Layout.jpg"), CL("Top_10.jpg")],
    craft: ["Web", "Software"],
    context: ["Competition"],
    stack: ["Frontend Architecture", "Offline-First Caching", "Geospatial Maps", "Mobile-First UI"],
    caseStudy: {
      problem:
        "When disaster hits, the network infrastructure often fails first — exactly when monitoring and evacuation guidance are needed most.",
      build:
        "Led the front-end architecture and mobile-first UI: real-time disaster monitoring dashboard, AI-assisted evacuation route planner, interactive geospatial maps, local offline caching, and passive emergency alerts that keep working without a connection.",
      stack:
        "Offline-first caching strategy, end-to-end system specifications for field conditions, and responsive interfaces designed for low-end devices in the field.",
      results:
        "Ranked 4th overall (91.42/100) in the preliminary round of the FIT Competition 2026 — Top 10 National Finalist, representing IPB University as Team Bismillah Kita.",
    },
    links: {
      repo: "https://github.com/ahdikhfDev/SiagaKita",
    },
    featured: true,
    published: true,
    order: 3,
  },
  {
    slug: "cakap-ai",
    title: "Cakap.AI",
    discipline: "Engineering",
    year: "2026",
    role: "Full-stack build",
    tldr: "AI mock-interview simulator that runs realistic, role-based sessions and scores your answers against the STAR method.",
    cover: CL("01-landing.png"),
    media: [
      CL("01-landing.png"),
      CL("02b-features-grid.png"),
      CL("06-simulation.png"),
      CL("08-results.png"),
      CL("09-results-feedback.png"),
    ],
    craft: ["AI", "Web", "Software"],
    context: ["Personal"],
    stack: ["Full-Stack Web", "Conversational AI", "Audio Playback"],
    caseStudy: {
      problem:
        "Candidates rarely get realistic interview practice with structured feedback before the real thing — generic prep doesn't adapt to the role or the interviewer's style.",
      build:
        "Paste a custom job description or pick a curated role, choose an interviewer persona (Technical, Strict HR, Casual) and language (English/Bahasa Indonesia), then run a multi-question session with live timing and context-aware follow-ups. Afterwards, an Overall Readiness score breaks down strengths, gaps, and AI-rewritten model answers in STAR form.",
      stack:
        "Responsive light/dark UI, session history, and a report pipeline that turns conversation audio and answers into categorized evaluation.",
      results:
        "A complete practice loop — simulate, answer, get scored, rewrite — instead of one-shot advice.",
    },
    links: {
      repo: "https://github.com/manhildwinarno/cakap.ai",
    },
    published: true,
    order: 4,
  },
  {
    slug: "nexalock",
    title: "NexaLock",
    discipline: "Physical",
    year: "2026",
    role: "Mobile app & firmware",
    tldr: "IoT smart door lock: tap NFC/RFID to unlock, manage roles and cards from a Flutter app, and receive firmware over the air.",
    cover: CL("NexaLock_-_App_and_IoT.jpg"),
    media: [
      CL("NexaLock_-_App_and_IoT.jpg"),
      CL("NexaLock_-_App_Door_locked.jpg"),
      CL("NexaLock_-_App_Login.jpg"),
      CL("NexaLock_-_App_user_managements.jpg"),
    ],
    craft: ["IoT", "Electronics"],
    context: ["Academic"],
    stack: ["Flutter", "Embedded C/C++", "NFC/RFID", "GitHub Releases OTA"],
    caseStudy: {
      problem:
        "Conventional locks can't tell you who opened the door, let alone revoke a lost card or push a firmware fix without physical access.",
      hardware:
        "Microcontroller-based NFC/RFID access control with a 16×2 I2C LCD showing synchronized lock state, plus live Wi-Fi signal and battery telemetry.",
      build:
        "Cross-platform Flutter app for instant remote lock/unlock, card UID registration with Admin/User roles, a searchable access audit log with push notifications, and OTA firmware updates pulled from GitHub Releases.",
      results:
        "Every tap, lock, and unlock is logged in real time — access you can audit, roles you can manage, firmware you can ship.",
    },
    links: {
      repo: "https://github.com/manhildwinarno/NexaLock",
      repo2: "https://github.com/manhildwinarno/nexalock-firmware/releases",
    },
    published: true,
    order: 5,
  },
  {
    slug: "antrac",
    title: "ANTRAC",
    discipline: "Physical",
    year: "2026",
    role: "Electrical division — PCB design",
    tldr: "Four-wheeled electromechanical agricultural rover; I designed its single-layer control PCB.",
    cover: CL("ANTRAC_-_Rover.jpg"),
    media: [CL("ANTRAC_-_Rover.jpg"), CL("ANTRAC_-_Hardware_Team.jpg"), CL("ANTRAC_pcb.png")],
    craft: ["Electronics", "Product"],
    context: ["Academic", "Team"],
    stack: ["DipTrace", "Digital & Analog Design", "Power Distribution"],
    caseStudy: {
      problem:
        "A campus-built agricultural rover needed a control board that hybridizes analog sensing and digital logic on one affordable single-sided PCB.",
      hardware:
        "Single-layer through-hole PCB (115 × 74 mm, DipTrace) with clean single-sided routing and strategic jumper links for reliable fabrication — steering combinational logic, debounced push-buttons, motor driver enables, status LEDs, and cooling-fan outputs on stable, decoupled power rails.",
      build:
        "Collaborated with the Mechanical division to fit the hybrid analog-digital controller into both rover units and validate the full electromechanical integration.",
      results:
        "Two working rover units carrying a board designed for friendly single-sided fabrication without giving up signal integrity.",
    },
    published: true,
    order: 6,
  },
  {
    slug: "silent-fi",
    title: "Silent-Fi",
    discipline: "Physical",
    year: "2026",
    role: "Network architecture & IoT build",
    tldr: "IoT noise monitoring that automatically throttles library Wi-Fi bandwidth when a zone gets too loud.",
    cover: CL("SilentFi_-_PPT.png"),
    media: [CL("SilentFi_-_PPT.png"), CL("SilentFi_-_Topologi.png"), CL("SilentFi_-_alur_akses_admin.png")],
    craft: ["IoT"],
    context: ["Academic"],
    stack: ["MikroTik RouterOS / CHR", "ESP32", "MAX4466", "VLAN & WDS", "RADIUS"],
    caseStudy: {
      problem:
        "Library quiet zones are only as quiet as visitors make them — enforcement was manual, inconsistent, and easy to ignore.",
      hardware:
        "ESP32 + MAX4466 acoustic sensor nodes in each zone measuring peak-to-peak noise; nodes answer 403 Forbidden to non-admin subnets so telemetry stays internal.",
      build:
        "A MikroTik Cloud Hosted Router runs three VLANs (Admin, Quiet Zone A, Discussion Zone B) over a 5 GHz WDS wireless backhaul. RouterOS API and RADIUS/User Manager automatically penalize bandwidth when noise crosses thresholds, visualized on an internal monitoring dashboard.",
      results:
        "Bandwidth follows behavior: the louder the zone, the tighter the cap — no librarian required.",
    },
    published: true,
    order: 7,
  },
  {
    slug: "safelab",
    title: "SafeLab",
    discipline: "Physical",
    year: "2026",
    role: "IoT & cloud deployment",
    tldr: "Cloud-based chemical lab safety monitoring: nine gas and smoke sensor nodes streaming alerts through ThingsBoard on AWS.",
    cover: CL("SafeLab_-_Thingsboard.jpg"),
    media: [CL("SafeLab_-_Thingsboard.jpg")],
    craft: ["IoT"],
    context: ["Academic"],
    stack: ["ThingsBoard", "AWS EC2", "Linux", "IoT Sensor Nodes"],
    caseStudy: {
      problem:
        "Chemical laboratory hazards — gas and smoke leaks — need detection in minutes, not at the end of a practical session.",
      hardware:
        "Nine gas and smoke sensor nodes with microcontrollers continuously sampling air quality across the laboratory space.",
      build:
        "Self-hosted ThingsBoard on Amazon EC2 handles device provisioning, telemetry ingestion, and rule chains; five interactive dashboards visualize air quality with threshold-based alarm rules pushing real-time alerts.",
      results:
        "Continuous cloud monitoring with automatic alerts the moment a threshold is crossed.",
    },
    published: true,
    order: 8,
  },
  {
    slug: "plc-automation",
    title: "Industrial PLC Automation",
    discipline: "Physical",
    year: "2026",
    role: "PLC programming (team)",
    tldr: "Omron PLC ladder logic that sorts conveyor boxes in 3D simulation and doses a greenhouse tank — bridged over OPC.",
    cover: CL("PLC_-_factory_io.jpg"),
    media: [CL("PLC_-_factory_io.jpg"), CL("PLC_-_Tangki_cx_programmer.png")],
    craft: ["Electronics", "IoT"],
    context: ["Academic", "Team"],
    stack: ["Omron CX-Programmer", "CX-Designer", "OPC Server", "Factory I/O"],
    caseStudy: {
      problem:
        "Teaching industrial control needs both halves: a simulated plant that behaves like a factory floor, and logic that talks to it like real hardware would.",
      hardware:
        "Omron PLC with sensor arrays, roller stops, and pneumatic pushers on the conveyor cell; nutrient dosing pumps and level sensing on the greenhouse tank.",
      build:
        "A 3D sorting plant in Factory I/O bridged via OPC Server to CX-Programmer automatically classifies three box dimensions. The greenhouse twin runs sequential ladder logic with safety interlocks (ILC), self-holding circuits, and BCD timers sequencing nutrient A/B dosing, mixing, and hydroponic irrigation timers under a CX-Designer HMI.",
      results:
        "Both simulations run end-to-end — boxes sorted, tank dosed — driven by ladder logic over a live OPC bridge.",
    },
    links: {
      video: "https://www.youtube.com/watch?v=VwKs9IQJnXc",
      video2: "https://www.youtube.com/watch?v=c7ulFlAz2Yg",
    },
    published: true,
    order: 9,
  },
  {
    slug: "minama-es",
    title: "Minama Es",
    discipline: "Visual",
    year: "2023",
    role: "Visual & motion designer",
    tldr: "Brand refresh and promo design system for Minama Es, a local F&B drink brand — feed frames, pamphlets, and logo lockups.",
    cover: CL("Frame_Feed_IG_Minama.jpg"),
    media: [CL("Frame_Feed_IG_Minama.jpg"), CL("pamflet-minama.png"), CL("logo_minama.png")],
    craft: ["Graphic"],
    context: ["Personal"],
    stack: ["Adobe Creative Suite"],
    caseStudy: {
      intent:
        "A local F&B drink brand needed promotional design that converts scrollers into buyers — bold, colorful, and instantly readable at thumbnail size.",
      process:
        "Partnered with Minama Es (Nov 2022 – Jun 2023) to build a cohesive social media kit: Instagram feed frames, campaign pamphlets like the “Buy 3 Get 1 Free” promo, and the logo lockup — all tuned to the brand's playful blue-and-yellow identity.",
      results:
        "A reusable promo system the brand kept publishing from — consistent identity across feed, print, and campaign moments.",
    },
    published: true,
    order: 10,
  },
  {
    slug: "winos-farm",
    title: "Wino's Farm",
    discipline: "Visual",
    year: "2026",
    role: "Graphic designer",
    tldr: "Banner and poster pair introducing Wino's Farm — a clean, diagram-led visual explanation of what the farm grows and why it matters.",
    cover: CL("Wino_s_Farm_Banner.png"),
    media: [CL("Wino_s_Farm_Banner.png"), CL("Wino_s_Farm_Poster.png")],
    craft: ["Graphic"],
    context: ["Personal"],
    stack: ["Adobe Creative Suite"],
    caseStudy: {
      intent:
        "Introduce Wino's Farm to a campus/home-store audience: what it grows, and why hydroponic greens are worth switching to.",
      process:
        "Designed a wide banner and a companion poster using a fresh green palette, circular produce motifs, and scannable explainer blocks — “Kenapa Wino's Farm?” carries the pitch in seconds.",
      results:
        "A matched banner/poster set for stall and social use, readable from across a room and up close.",
    },
    published: true,
    order: 11,
  },
  {
    slug: "fosma-festival",
    title: "FOSMA Festival",
    discipline: "Visual",
    year: "2023",
    role: "Graphic designer",
    tldr: "External festival identity and promo kit for FOSMA, OSPMQ's public event — flame logo, bazaar & live-show poster, talkshow story, official tee, and aftermovie thumbnail.",
    cover: CL("thumbnail_after_movie_FOSMA.png"),
    media: [
      CL("thumbnail_after_movie_FOSMA.png"),
      CL("bazaar_n_liveshow.png"),
      CL("story_talkshow.png"),
      CL("desain_baju_fosma.png"),
      CL("Fosma_logo.png"),
    ],
    craft: ["Graphic"],
    context: ["Team"],
    stack: ["Adobe Creative Suite"],
    caseStudy: {
      intent:
        "FOSMA is OSPMQ's external-facing festival, so its design needed to look like a public event brand — energetic and legible from a distance, not just internal committee paperwork.",
      process:
        "Built the festival kit around the FOSMA flame identity: bazaar & live-show poster, talkshow story frame, official t-shirt design, and an aftermovie thumbnail — each tailored to its medium but unmistakably one family.",
      results:
        "A five-piece external promo kit that carried the festival from posters to a wearable tee and its aftermovie thumbnail.",
    },
    published: true,
    order: 12,
  },
  {
    slug: "ospmq-internal-events",
    title: "OSPMQ Internal Events",
    discipline: "Visual",
    year: "2023–2026",
    role: "Graphic designer",
    tldr: "Publication design for OSPMQ's internal santri events — Maulid, student elections (Pemilu MQ), eMQi ICON, and everyday organization feeds and stories.",
    cover: CL("Frame_Feed_IG_OSPMQ.jpg"),
    media: [
      CL("Frame_Feed_IG_OSPMQ.jpg"),
      CL("Maulid_poster.png"),
      CL("Poster_Pemilu-mq.png"),
      CL("Pamflet_eMQi_ICON.png"),
      CL("story_mq_icon.png"),
    ],
    craft: ["Graphic"],
    context: ["Team"],
    stack: ["Adobe Creative Suite"],
    caseStudy: {
      intent:
        "Separate from the external FOSMA festival, OSPMQ's internal events speak directly to santri — religious celebrations, student elections, and organization life at Madinatul Qur'an.",
      process:
        "Designed the internal publication kit across formats: the OSPMQ Instagram feed frame, a Maulid celebration poster, a Pemilu MQ (student election) poster, an eMQi ICON competition pamphlet, and an MQ story frame — playful and direct for an in-house audience.",
      results:
        "A flexible internal kit reused across event types, from religious commemorations to election season.",
    },
    published: true,
    order: 13,
  },
];

// Helpers are unchanged from the placeholder era; only the data above moved
// to real Cloudinary media and CV text.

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

export const skills: string[] = [
  "Full-Stack Web",
  "IoT Builds",
  "Interface Design",
  "Motion Graphics",
  "Graphic Design",
  "Industrial Automation",
];
