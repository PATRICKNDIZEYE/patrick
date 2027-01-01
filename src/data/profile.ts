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
  { slug: "impactmel", name: "ImpactMEL", line: "Reporting software for NGOs" },
  { slug: "compact", name: "Compact", line: "Email for people with several businesses" },
  { slug: "civil-registration", name: "Handwritten records", line: "Machine learning that reads old registers" },
];

export interface Entry {
  when?: string;
  title: string;
  detail?: string;
  href?: string;
}

export const otherWork: Entry[] = [
  { when: "2024 to 2025", title: "MINUBUMWE NGO platform", detail: "Registration and reporting. Tech lead, D-TEC" },
  { when: "2024 to 2025", title: "National Land Authority disputes system", detail: "Records and tracks land disputes. D-TEC" },
  { when: "2024 to 2025", title: "Ministry of Sports system", detail: "Internal operations. D-TEC" },
  { when: "2023", title: "ROHC", detail: "Telemedicine, built alone" },
  { when: "Open source", title: "Radar", detail: "Ten items worth reading, in the Mac menu bar", href: links.radar },
  { when: "Open source", title: "rwanda-geo-map", detail: "Boundary data and address pickers for apps", href: links.rwandaGeoMap },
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
