// "Currently working" content: Rig Bench entries shown in the home Live Rig
// scene. Entries are stored in the `now_entries` table via Studio; this module
// is the static fallback used when no database is configured and the seed
// source for the initial SASSY rig.

import { projects as staticProjects } from "@/lib/projects";

export type NowEntry = {
  id: string;
  /** Giant wordmark behind the dashboard window. Keep it short. */
  title: string;
  /** Right side of the header row, next to the live LED. */
  statusLabel: string;
  /** Optional published project link for the "View case study" CTA. */
  projectSlug?: string;
  /** Crisp dashboard window image (media[0] in the seeded project). */
  windowSrc: string;
  /** PCB / board image rendered as electric-blue duotone with live glow. */
  boardSrc: string;
  /** Optional external "Live site" CTA. */
  liveUrl?: string;
  order: number;
};

const sassy = staticProjects.find((project) => project.slug === "sassy");
const sassyWindow = sassy?.media?.[0] ?? sassy?.cover ?? "";
const sassyBoard = sassy?.media?.[1] ?? sassy?.cover ?? "";

export const nowEntries: NowEntry[] = sassy
  ? [
      {
        id: "sassy",
        title: sassy.title,
        statusLabel: "Finalization",
        projectSlug: "sassy",
        windowSrc: sassyWindow,
        boardSrc: sassyBoard,
        liveUrl: sassy.links?.demo,
        order: 0,
      },
    ]
  : [];
