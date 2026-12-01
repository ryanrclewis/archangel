export type CurriculumVitaeLink = {
  label: string;
  url: string;
};

export type CurriculumVitaeRecord = {
  identifier: string;
  timeframe: string;
  classification?: string;
  title: string;
  organization: string;
  summary: string;
  details?: string[];
  relatedLinks?: CurriculumVitaeLink[];
};

export const customSystemRecords: CurriculumVitaeRecord[] = [
  {
    identifier: "heirloom",
    timeframe: "In Development",
    classification: "Apple Multiplatform Application",
    title: "Heirloom",
    organization: "Independent",
    summary:
      "A local-first native application for iOS 17, iPadOS 17, macOS 14, and visionOS 1 that records individuals, typed kinship edges, and family archives on SwiftData and CloudKit without third-party dependencies.",
    relatedLinks: [{ label: "Heirloom", url: "/projects/heirloom" }],
  },
  {
    identifier: "saintstombs",
    timeframe: "Jan 2026",
    classification: "Web Application",
    title: "SaintsTombs",
    organization: "BKO",
    summary:
      "An open-access digital gazetteer and hagiographical index recording 14,290 figures across 5,824 ecclesiastical sites and 138 countries. Re-architected in 2026 as a static-indexed React 19 and TypeScript application with a Git-backed Markdown editor on Cloudflare Pages and Workers.",
    details: [
      "0.62 ms median client-side search latency across 14,290 indexed records with a 75.48 KB gzipped initial JavaScript bundle.",
      "Lossless bidirectional Markdown parser and serializer preserving unstructured notes, paired with browser-computed Gregorian Easter liturgical color themes.",
    ],
    relatedLinks: [{ label: "SaintsTombs", url: "/projects/saintstombs" }],
  },
  {
    identifier: "pantrie",
    timeframe: "Jan 2026",
    classification: "Containerized Web and iOS System",
    title: "Pantrie",
    organization: "JEL",
    summary:
      "A self-hosted household inventory and expiration-tracking system implemented with Node.js 20, Express, PostgreSQL 16, Redis 7, React 18, Docker Compose, and Caddy 2, accompanied by command-line administration utilities and a SwiftUI and SwiftData iOS client.",
    details: [
      "Camera barcode scanning for UPC-A and EAN-13 identifiers with Open Food Facts metadata lookup and manual entry when external lookup returns no record.",
      "Scheduled daily 08:00 expiration notifications delivered over VAPID Web Push and SMTP electronic mail across configurable 3-day to 30-day thresholds.",
    ],
    relatedLinks: [{ label: "Pantrie", url: "/projects/pantrie" }],
  },
];

export const governmentRecords: CurriculumVitaeRecord[] = [
  {
    identifier: "state-of-michigan",
    timeframe: "2025 to Present",
    classification: "Public Administration",
    title: "User Experience Design and Application Modernization",
    organization: "State of Michigan (MDARD, EGLE, DNR, DTMB)",
    summary:
      "Modernization of public and internal state web applications to conform to WCAG 2.1 Level AA accessibility criteria prior to federal enforcement deadlines and to align with State of Michigan One State, One Brand specifications.",
    details: [
      "Re-engineered public portals including Food Inspections Online Postings, Well Record Retrieval System, Burn Permits, and Water Withdrawal Assessment Tool.",
      "Authored design specifications and interface components supporting State of Michigan Digital Standards and Digital Guidelines across state departments.",
    ],
    relatedLinks: [
      {
        label: "Food Inspections Online Postings",
        url: "/projects/food-inspections-online-postings",
      },
      {
        label: "Well Record Retrieval System",
        url: "/projects/well-record-retrieval-system",
      },
      { label: "Burn Permits", url: "/projects/burn-permits" },
      {
        label: "Water Withdrawal Assessment Tool",
        url: "/projects/water-withdrawal-assessment-tool",
      },
      { label: "Digital Guidelines", url: "/projects/digital-guidelines" },
    ],
  },
];

export const industryRecords: CurriculumVitaeRecord[] = [
  {
    identifier: "general-motors",
    timeframe: "Through May 2025",
    classification: "Automotive",
    title: "Experience Architecture",
    organization: "General Motors",
    summary:
      "Designed human-machine interfaces for machine-learning-assisted vehicle and enterprise systems in coordination with engineering, product management, and data science groups.",
    details: [
      "Analyzed telemetry and behavioral usage records to revise interaction patterns; measured feature adoption increased by 40%.",
      "Standardized design-to-engineering specification handoff procedures across teams, reducing handoff duration by 34%.",
    ],
    relatedLinks: [{ label: "General Motors", url: "/projects/general-motors" }],
  },
  {
    identifier: "long-walk-technologies",
    timeframe: "Dec 2024",
    classification: "Defense Engineering",
    title: "Web Architecture, Design, and Engineering",
    organization: "Long Walk Technologies",
    summary:
      "Delivered web architecture, visual identity implementation, technical consulting, and web application engineering.",
    relatedLinks: [
      { label: "Long Walk Technologies", url: "/projects/long-walk-technologies" },
    ],
  },
  {
    identifier: "stellantis",
    timeframe: "Through Jan 2022",
    classification: "Automotive",
    title: "Experience Architecture",
    organization: "Stellantis",
    summary:
      "Directed iterative design cycles within an international group, spanning user research, usability testing, prototyping, and web and mobile interface specification.",
    details: [
      "Prioritized interface revisions from usability findings and Net Promoter Score records; measured end-user scores increased by 15 points.",
      "Defined cross-regional design-to-engineering verification procedures to maintain specification parity during implementation.",
    ],
    relatedLinks: [{ label: "Stellantis", url: "/projects/stellantis" }],
  },
  {
    identifier: "coetic-human-resources",
    timeframe: "2019 to 2020",
    classification: "Enterprise Software",
    title: "Product and Web Experience Design",
    organization: "CoeticHR",
    summary:
      "Collaborated with product and industrial-organizational psychology specialists on web publications and multi-tenant workplace software.",
    details: [
      "Redesigned CoeticHR Websites 3.0 and 4.0 and the People Science publication portal.",
      "Specified workflow structures for Effective Ministry 360 and task-management interfaces for the Woether application.",
    ],
    relatedLinks: [
      { label: "CoeticHR", url: "/projects/coetic-human-resources" },
      { label: "People Science", url: "/projects/people-science" },
      {
        label: "Effective Ministry 360",
        url: "/projects/effective-ministry-360",
      },
      { label: "Woether", url: "/projects/woether" },
    ],
  },
];

export const educationRecords: CurriculumVitaeRecord[] = [
  {
    identifier: "master-of-science-user-experience",
    timeframe: "In Progress",
    classification: "Graduate Degree",
    title: "Master of Science in User Experience",
    organization: "Michigan State University",
    summary:
      "Graduate coursework and empirical user research examining habit formation, affective responses to audio media, and augmented-reality retail interfaces.",
    relatedLinks: [
      { label: "Listening to Our Users", url: "/projects/listening-to-users" },
      { label: "Healthy Habits", url: "/projects/healthy-habits" },
      { label: "Style Co", url: "/projects/style-co" },
    ],
  },
  {
    identifier: "bachelor-of-arts-experience-architecture",
    timeframe: "Completed",
    classification: "Undergraduate Degree",
    title: "Bachelor of Arts in Experience Architecture",
    organization: "Michigan State University",
    summary:
      "Undergraduate curriculum in user research, information architecture, accessibility conformance, and interaction design, including sponsored projects with Michigan State University Libraries, Stanford University, Teach Access, and the Michigan Avenue Corridor Improvement Authority.",
    relatedLinks: [
      { label: "All Aboard", url: "/projects/all-aboard" },
      { label: "Bento Box", url: "/projects/bento-box" },
      {
        label: "Digital Scholarship Lab",
        url: "/projects/digital-scholarship-lab",
      },
      { label: "Michigan Avenue 2030", url: "/projects/michigan-avenue-2030" },
      { label: "Soundwriting", url: "/projects/soundwriting" },
      { label: "Finer Dining", url: "/projects/finer-dining" },
    ],
  },
];
