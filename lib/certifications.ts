export type Certification = {
  id: string;
  /** Scanned certificate sheet. Portrait 5:7 so the card face never crops. */
  src: string;
  title: string;
  issuer: string;
  year: string;
  /** Shown only inside the Dialog, never on the card. */
  caption: string;
};

// Local SVG placeholders until real scans are supplied.
export const certifications: Certification[] = [
  {
    id: "iot-sprint",
    src: "/certificates/cert-01.svg",
    title: "Hackathon Finalist",
    issuer: "National IoT Sprint",
    year: "2025",
    caption:
      "Finalist for a working full-stack IoT prototype built and demoed inside 48 hours: sensor node firmware, retention pipeline, and a live telemetry dashboard.",
  },
  {
    id: "design-award",
    src: "/certificates/cert-02.svg",
    title: "Design Award",
    issuer: "National Poster Showcase",
    year: "2024",
    caption:
      "Selected poster and kinetic identity series in a national creative showcase, judged on typographic hierarchy and a strict two-colour print system.",
  },
  {
    id: "iot-demo-day",
    src: "/certificates/cert-03.svg",
    title: "Best Prototype",
    issuer: "Campus Tech Fest",
    year: "2024",
    caption:
      "Best prototype for a room climate sensor node and its live dashboard, presented on stage at the campus IoT demo day.",
  },
];
