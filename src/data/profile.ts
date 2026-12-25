// Single source of truth for portfolio facts, work specimens and records.
// Plain, factual prose: no tech stacks, no private metrics, no em/en dashes.

export const identity = {
  name: "Patrick Ndizeye",
  city: "Kigali, Rwanda",
  coords: "1.9441° S, 30.0619° E",
  email: "ndizeye@impactmel.com",
  github: "https://github.com/PATRICKNDIZEYE",
  linkedin: "https://www.linkedin.com/in/ndizeye",
  x: "https://x.com/pndize",
  impactmel: "https://www.impactmel.com",
  impactmelDocs: "https://docs.impactmel.com",
  compact: "https://runcompact.com",
  rwandaGeoMap: "https://github.com/PATRICKNDIZEYE/rwanda-geo-map",
  radarCodex: "https://github.com/PATRICKNDIZEYE/radar-codex",
};

export const trailStages = [
  {
    step: "01",
    id: "capture",
    label: "Captured offline",
    summary: "Forms stay on the phone with photos and location when there is no signal.",
    src: "/images/impactmel-mobile.webp",
    width: 1200,
    height: 1294,
    fit: "contain",
    alt: "ImpactMEL mobile site monitoring form keeping answers on the phone while offline, demo workspace data.",
    caption: "Stage 01 · Site monitoring form held locally on the phone until a connection returns. Demo workspace data.",
  },
  {
    step: "02",
    id: "review",
    label: "Reviewed twice",
    summary: "Two-step approval checks each submission against prior periods before it publishes.",
    src: "/images/impactmel-review.webp",
    width: 1600,
    height: 1000,
    fit: "cover",
    alt: "ImpactMEL review queue showing two-step approval and automated variance checks against earlier periods, demo workspace data.",
    caption: "Stage 02 · Automated checks flag outliers and require dual human sign-off. Demo workspace data.",
  },
  {
    step: "03",
    id: "framework",
    label: "Linked to outcomes",
    summary: "Approved values roll directly into outputs, outcomes, assumptions and risks.",
    src: "/images/impactmel-framework.webp",
    width: 1600,
    height: 1000,
    fit: "cover",
    alt: "ImpactMEL results framework connecting impact, outcomes, outputs, risks and indicators, demo workspace data.",
    caption: "Stage 03 · Every indicator stays bound to the result statement it measures. Demo workspace data.",
  },
  {
    step: "04",
    id: "report",
    label: "Locked in the report",
    summary: "Donor reports snapshot approved figures with a fixed version and verification fingerprint.",
    src: "/images/impactmel-report.webp",
    width: 1600,
    height: 1000,
    fit: "cover",
    alt: "ImpactMEL published quarterly donor report with locked snapshot version and verification fingerprint, demo workspace data.",
    caption: "Stage 04 · Published funder reports freeze the exact approved figures and version history. Demo workspace data.",
  },
];

export const impactmelGallery = [
  {
    id: "dashboard",
    label: "Analysis dashboard",
    src: "/images/impactmel-dashboard.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL analysis dashboard comparing indicator progress against targets across periods, demo workspace data.",
    caption: "Period-over-period indicator analysis with a clear boundary between approved and pending figures. Demo workspace data.",
  },
  {
    id: "locations",
    label: "Field locations map",
    src: "/images/impactmel-locations.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL locations map grouping submissions across sites and countries, demo workspace data.",
    caption: "Every submission mapped by site and district so programme leads can spot coverage gaps quickly. Demo workspace data.",
  },
];

export const compactSpec: [string, string][] = [
  ["What", "Keyboard-first native macOS email for founders running several businesses"],
  ["Boundary", "One isolated workspace per business with reply addresses locked to that thread"],
  ["Offline posture", "Local archive and attachment search built to answer without signal"],
  ["Data path", "Direct connection between your Mac and your mail provider, zero third-party copy"],
  ["Long threads", "Multi-hundred-message client chains grouped into clear project timelines"],
  ["Status", "Pre-launch waitlist open at runcompact.com"],
];

export const pipelineStages = [
  {
    step: "01",
    title: "Paper registers",
    short: "Bound handwritten books",
    risk: "Faded ink, folded margins, inconsistent layouts across decades and parishes.",
    control: "High-resolution page capture organized back to physical register book and entry order.",
    note: "Physical provenance is kept so any questionable entry can always be inspected on the original page.",
  },
  {
    step: "02",
    title: "Handwriting reading",
    short: "Cursive to structured text",
    risk: "Similar names, cramped dates and rare local spellings misread by generic models.",
    control: "Document intelligence models fine-tuned specifically on real register handwriting conditions.",
    note: "Reading accuracy matters, yet no downstream record is trusted solely on a single raw read.",
  },
  {
    step: "03",
    title: "Plausibility checks",
    short: "Logic and date rules",
    risk: "Impossible dates, transposed day and month values, missing mandatory identities.",
    control: "Automated validation rules catch contradictions before records enter the clean store.",
    note: "Catching bad combinations early prevents silent errors from spreading into public services.",
  },
  {
    step: "04",
    title: "Duplicate matching",
    short: "Cross-page deduplication",
    risk: "Repeated scans or double-entered pages creating ghost records in the same register.",
    control: "Similarity checks flag overlapping pages and entries for review prior to promotion.",
    note: "National registries lose trust quickly when one event appears twice under slight spelling drift.",
  },
  {
    step: "05",
    title: "Exception tracing",
    short: "Stalled record recovery",
    risk: "Records dropping quietly between processing stages or failing during server moves.",
    control: "End-to-end record tracing surfaces stalls, pinpoints causes and supports zero-downtime transitions.",
    note: "At national scale, observability and recovery turn a prototype into reliable infrastructure.",
  },
  {
    step: "06",
    title: "National record",
    short: "Structured public data",
    risk: "No audit path when a clerk or citizen later asks to correct a detail.",
    control: "Clean, reviewable entries tied back through every check to the source register.",
    note: "Government data remains strictly private: no screenshots, counts or accuracy figures appear here.",
  },
];

export const principles = [
  {
    num: "01",
    title: "Offline is normal",
    body: "Software built for real rooms and field sites keeps working when the signal drops, then reconciles cleanly when it returns.",
  },
  {
    num: "02",
    title: "Every number keeps its trail",
    body: "If a figure reaches a ministry deck or a funder report, anyone should be able to trace it back to who collected it, where, and who approved it.",
  },
  {
    num: "03",
    title: "Keep the middleman out",
    body: "Data belongs to the people and organisations that create it. Fewer copies parked in third-party clouds means fewer leaks and calmer operations.",
  },
  {
    num: "04",
    title: "Quiet tools beat loud ones",
    body: "Teams do not need visual theatre. Clear structure, fast feedback and honest states let people finish the job and close the laptop.",
  },
];

export const publicSystems = [
  {
    when: "2024 to 2025",
    title: "MINUBUMWE NGO platform",
    org: "D-TEC · Tech Lead",
    line: "Registration and reporting workflows for non-governmental organisations.",
  },
  {
    when: "2024 to 2025",
    title: "National Land Authority disputes system",
    org: "D-TEC",
    line: "Recording, routing and following land dispute cases through resolution.",
  },
  {
    when: "2024 to 2025",
    title: "Ministry of Sports system",
    org: "D-TEC",
    line: "Internal operations system built for the ministry.",
  },
  {
    when: "2023",
    title: "ROHC telemedicine prototype",
    org: "Solo build · MTN Inter-TVET first runner-up",
    line: "Independent telemedicine concept and working prototype built for national competition.",
  },
];

export const otherOpenWork = [
  {
    when: "Live",
    title: "impactmel-docs",
    org: "docs.impactmel.com",
    line: "Public user manual, role guides, release notes and printable user guide for ImpactMEL.",
    href: "https://docs.impactmel.com",
  },
  {
    when: "v0.1",
    title: "radar-codex",
    org: "Local-first macOS tool",
    line: "Menu bar intelligence brief that filters trusted feeds into ten calm items directly on your machine.",
    href: "https://github.com/PATRICKNDIZEYE/radar-codex",
  },
];

export const experience = [
  { when: "2025 to now", title: "Founder, ImpactMEL", org: "Product & delivery", line: "Product, engineering and client rollouts across Zanzibar and Ghana." },
  { when: "2026 to now", title: "ML and Software Engineer, AzulTech", org: "National systems", line: "Document intelligence, verification and reconciliation for civil registration." },
  { when: "2024 to 2025", title: "Software Developer, D-TEC", org: "Tech Lead", line: "Led MINUBUMWE platform and built land dispute and sports ministry systems." },
  { when: "2023", title: "Software Engineering Intern, AzulTech", org: "First role", line: "First production software engineering work." },
];

export const recognition = [
  { when: "2023", title: "First runner-up, MTN Inter-TVET Competition", org: "ROHC", line: "Telemedicine project built solo." },
  { when: "Award", title: "3rd place, AI Hackathon Rwanda", org: "Rwanda", line: "" },
  { when: "National", title: "5th nationally, ICT and Multimedia", org: "Exams", line: "National secondary examinations." },
];

export const education = [
  { when: "Now", title: "BSc in Software Engineering", org: "AUCA", line: "Second year." },
  { when: "Done", title: "Machine Learning Specialization", org: "Coursera", line: "" },
  { when: "Done", title: "A2 Diploma in Software Development", org: "APEKI Tumba TSS", line: "" },
];
