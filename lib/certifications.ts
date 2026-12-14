export type Certification = {
  id: string;
  /** Scanned certificate sheet on Cloudinary (landscape original). */
  src: string;
  title: string;
  issuer: string;
  year: string;
  /** Short punchy word for the outlined ghost backdrop behind the fan. */
  ghost: string;
  /** Shown only inside the Dialog, never on the card. */
  caption: string;
};

const RAW = (id: string) =>
  `https://res.cloudinary.com/jih8u2u5/image/upload/${id}`;

export const certifications: Certification[] = [
  {
    id: "ccst-networking",
    src: RAW("Cisco_Certified_Support_Technician_Networking_Certificate.jpg"),
    title: "CCST Networking",
    issuer: "Cisco",
    year: "2026",
    ghost: "CISCO",
    caption:
      "Cisco Certified Support Technician (CCST) in Networking — validated foundational skills in network architecture, IP addressing, routing and switching basics, wireless connectivity, and network security troubleshooting.",
  },
  {
    id: "aws-restart",
    src: RAW("Sertifikat_AWS_ReStart.jpg"),
    title: "AWS re/Start Graduate",
    issuer: "Amazon Web Services",
    year: "2026",
    ghost: "AWS",
    caption:
      "Graduate of the AWS re/Start cloud & IT readiness program — relational database querying with SQL, Python scripting, Linux system administration, computer networking, and core AWS infrastructure.",
  },
  {
    id: "fit-competition",
    src: RAW("Sertifikat_FIT_Competition.png"),
    title: "Top 10 Finalist — FIT Competition",
    issuer: "Universitas Kristen Satya Wacana",
    year: "2026",
    ghost: "FIT",
    caption:
      "Top 10 national finalist in the FIT Competition 2026 (Web Development) with Team Bismillah Kita from IPB University — ranked 4th overall (91.42/100) in the preliminary round as the team's frontend designer.",
  },
];
