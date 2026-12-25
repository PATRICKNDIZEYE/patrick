// Single source of truth for portfolio facts, work plates and records.
// Keep this plain and factual: no tech stacks, no private metrics, no em/en dashes.

export const identity = {
  name: "Patrick Ndizeye",
  role: "Software engineer and founder",
  city: "Kigali, Rwanda",
  coords: "1.9441° S, 30.0619° E",
  email: "ndizeye@impactmel.com",
  github: "https://github.com/PATRICKNDIZEYE",
  linkedin: "https://www.linkedin.com/in/ndizeye",
  x: "https://x.com/pndize",
  impactmel: "https://www.impactmel.com",
  impactmelDocs: "https://docs.impactmel.com",
  compact: "https://runcompact.com",
};

export const heroFacts = [
  { label: "ImpactMEL", value: "Live in Zanzibar and Ghana" },
  { label: "Compact", value: "Pre-launch · runcompact.com" },
  { label: "AzulTech", value: "Civil registration digitization" },
  { label: "Languages", value: "English and Kinyarwanda" },
];

export const now = [
  "Running ImpactMEL deployments for teams in Zanzibar and Ghana.",
  "Building Compact, keyboard-first email software for founders running multiple businesses.",
  "Working on document intelligence for handwritten civil registration records at AzulTech.",
  "Second year of a BSc in Software Engineering at AUCA.",
];

export const impactmelViews = [
  {
    id: "report",
    label: "Report snapshot",
    src: "/images/impactmel-report.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL published quarterly donor report view showing a locked snapshot version and verification fingerprint, populated with demo workspace data.",
    caption: "Published donor reports built from approved records, each locked to its own version and verification fingerprint. Demo workspace data.",
  },
  {
    id: "review",
    label: "Two-step review",
    src: "/images/impactmel-review.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL review queue showing two-step approval status and automated comparison checks against previous periods, populated with demo workspace data.",
    caption: "Two-step human approval with automated checks comparing each submission against prior periods before it publishes. Demo workspace data.",
  },
  {
    id: "framework",
    label: "Results framework",
    src: "/images/impactmel-framework.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL results framework linking impact, outcomes, outputs, assumptions, risks and indicators, populated with demo workspace data.",
    caption: "Impact, outcomes, outputs, assumptions and risks linked directly to the indicators that measure them. Demo workspace data.",
  },
  {
    id: "dashboard",
    label: "Live dashboard",
    src: "/images/impactmel-dashboard.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL analysis dashboard tracking indicator targets over time with filters to exclude or include pending figures, populated with demo workspace data.",
    caption: "Indicator progress tracked across periods and programmes, with a clear boundary between approved and pending figures. Demo workspace data.",
  },
];

export const impactmelExtraViews = [
  {
    id: "locations",
    label: "Field locations",
    src: "/images/impactmel-locations.webp",
    width: 1600,
    height: 1000,
    alt: "ImpactMEL locations map showing submissions grouped across sites and countries, populated with demo workspace data.",
    caption: "Submissions mapped by site and district so directors can see where field teams are active and where gaps remain. Demo workspace data.",
  },
  {
    id: "mobile",
    label: "Offline field form",
    src: "/images/impactmel-mobile.webp",
    width: 1200,
    height: 1294,
    alt: "ImpactMEL mobile site monitoring visit form storing answers locally on the phone until a connection returns, populated with demo workspace data.",
    caption: "Field forms stay on the phone while teams work without signal, capturing location, observations and photos. Demo workspace data.",
  },
];

export const principles = [
  {
    index: "01",
    title: "Offline is normal",
    body: "Software meant for real rooms and field sites has to keep working when the connection drops, then reconcile cleanly when it returns.",
  },
  {
    index: "02",
    title: "Every number keeps its trail",
    body: "If a figure reaches a ministry deck or a donor report, anyone should be able to open it back down to who collected it, where, and who approved it.",
  },
  {
    index: "03",
    title: "Keep the middleman out",
    body: "Data belongs to the people and organisations that create it. Fewer unnecessary copies in third-party clouds means fewer leaks and calmer operations.",
  },
  {
    index: "04",
    title: "Quiet tools beat loud ones",
    body: "Teams do not need visual theatre. Clear structure, fast response and honest states let people finish their work and close the laptop.",
  },
];

export const systems = [
  {
    when: "2024 to 2025",
    title: "MINUBUMWE NGO platform",
    meta: "D-TEC · Tech Lead",
    line: "Registration and reporting workflows for non-governmental organisations.",
  },
  {
    when: "2024 to 2025",
    title: "National Land Authority disputes system",
    meta: "D-TEC",
    line: "Recording, routing and following land dispute cases through resolution.",
  },
  {
    when: "2024 to 2025",
    title: "Ministry of Sports system",
    meta: "D-TEC",
    line: "Internal operations system built for the ministry.",
  },
  {
    when: "2023",
    title: "ROHC telemedicine project",
    meta: "Solo build · MTN Inter-TVET first runner-up",
    line: "Independent telemedicine concept and working prototype developed for competition.",
  },
];

export const openSource = [
  {
    when: "Public",
    title: "rwanda-geo-map",
    meta: "Open data and map utilities",
    line: "Rwanda's administrative boundaries from province down to 14,815 villages, ready to drop into mapping software.",
    href: "https://github.com/PATRICKNDIZEYE/rwanda-geo-map",
  },
  {
    when: "Live docs",
    title: "impactmel-docs",
    meta: "docs.impactmel.com",
    line: "The public ImpactMEL user manual, role guides, release notes and printable user guide.",
    href: "https://docs.impactmel.com",
  },
  {
    when: "v0.1",
    title: "radar-codex",
    meta: "Local-first macOS tool",
    line: "Menu bar intelligence brief that filters trusted feeds down to ten calm, actionable items on your machine.",
    href: "https://github.com/PATRICKNDIZEYE/radar-codex",
  },
];

export const experience = [
  {
    when: "2025 to now",
    title: "Founder, ImpactMEL",
    line: "Leading product, engineering and client delivery across active deployments in Zanzibar and Ghana.",
  },
  {
    when: "2026 to now",
    title: "ML and Software Engineer, AzulTech",
    line: "Document intelligence, verification and data reconciliation for Rwanda's civil registration digitization.",
  },
  {
    when: "2024 to 2025",
    title: "Software Developer, D-TEC",
    line: "Tech Lead on the MINUBUMWE platform. Delivered government systems for land disputes and sports administration.",
  },
  {
    when: "2023",
    title: "Software Engineering Intern, AzulTech",
    line: "First production engineering role.",
  },
];

export const recognition = [
  {
    when: "2023",
    title: "First runner-up, MTN Inter-TVET Competition",
    line: "Awarded for ROHC, a telemedicine project built independently.",
  },
  {
    when: "Award",
    title: "3rd place, AI Hackathon Rwanda",
    line: "",
  },
  {
    when: "National",
    title: "5th nationally, ICT and Multimedia",
    line: "National examinations.",
  },
];

export const education = [
  {
    when: "Now",
    title: "BSc in Software Engineering",
    line: "AUCA (second year)",
  },
  {
    when: "Completed",
    title: "Machine Learning Specialization",
    line: "Coursera",
  },
  {
    when: "Completed",
    title: "A2 Diploma in Software Development",
    line: "APEKI Tumba TSS",
  },
];
