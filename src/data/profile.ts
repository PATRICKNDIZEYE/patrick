// Facts used across the site. Keep them checkable: no tech stacks, no client
// figures, no government data, and no em or en dashes.

export const links = {
  email: "ndizeye@impactmel.com",
  github: "https://github.com/PATRICKNDIZEYE",
  linkedin: "https://www.linkedin.com/in/ndizeye",
  x: "https://x.com/pndize",
  impactmel: "https://www.impactmel.com",
  impactmelDocs: "https://docs.impactmel.com",
  compact: "https://runcompact.com",
  radar: "https://github.com/PATRICKNDIZEYE/radar-codex",
  rwandaGeoMap: "https://github.com/PATRICKNDIZEYE/rwanda-geo-map",
};

export const caseStudies = [
  { slug: "impactmel", name: "ImpactMEL" },
  { slug: "compact", name: "Compact" },
  { slug: "civil-registration", name: "Handwritten records" },
];

export interface Entry {
  when?: string;
  title: string;
  detail?: string;
  href?: string;
}

export const otherWork: Entry[] = [
  { when: "2024 to 2025", title: "MINUBUMWE NGO platform", detail: "Registration and reporting for NGOs. I was tech lead, at D-TEC." },
  { when: "2024 to 2025", title: "National Land Authority disputes system", detail: "Recording land disputes and following them through. Built at D-TEC." },
  { when: "2024 to 2025", title: "Ministry of Sports system", detail: "An internal operations system. Built at D-TEC." },
  { when: "2023", title: "ROHC", detail: "A telemedicine project I built alone. First runner-up at the MTN Inter-TVET Competition." },
  { when: "Open source", title: "Radar", detail: "A Mac menu bar app that reads trusted feeds and keeps only ten items worth your time.", href: links.radar },
  { when: "Open source", title: "rwanda-geo-map", detail: "Administrative boundary data and address pickers, ready to drop into an app.", href: links.rwandaGeoMap },
];

export const experience: Entry[] = [
  { when: "2026 to now", title: "AzulTech", detail: "Machine learning and software engineer" },
  { when: "2025 to now", title: "ImpactMEL", detail: "Founder" },
  { when: "2024 to 2025", title: "D-TEC", detail: "Software developer and tech lead" },
  { when: "2023", title: "AzulTech", detail: "Software engineering intern" },
];

export const education: Entry[] = [
  { when: "Now", title: "BSc in Software Engineering, AUCA", detail: "Second year" },
  { title: "Machine Learning Specialization", detail: "Coursera" },
  { title: "A2 Diploma in Software Development", detail: "APEKI Tumba TSS. Fifth nationally in ICT and Multimedia" },
];

export const awards: Entry[] = [
  { when: "2023", title: "First runner-up, MTN Inter-TVET Competition", detail: "For ROHC" },
  { title: "Third place, AI Hackathon Rwanda" },
];
