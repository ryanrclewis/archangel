import rawProjectRecords from "./projects.json";
import rawPrincipleColorMap from "./principle_colors.json";

export type ProjectOperationalStatus =
  | "OPERATIONAL"
  | "IN DEVELOPMENT"
  | "COMPLETED"
  | "UNSUPPORTED"
  | "DEPRECATED"
  | "PRELIMINARY";

export type AccentTone = "ink" | "muted" | "blue" | "green" | "amber" | "red" | "purple";

export type ProjectOrganization = {
  name: string;
  accentTone?: AccentTone;
};

export type ProjectPrinciple = {
  name: string;
  colorHex?: string;
  accentTone?: AccentTone;
};

export type ProjectEmbeddedFrame = {
  sourceUrl: string;
  title?: string;
  widthPixels?: number;
  heightPixels?: number;
};

export type ProjectExternalReference = {
  label: string;
  url: string;
};

export type ProjectCategory = "custom" | "government" | "industry" | "research";

export type AcademicDegree =
  | "Bachelor of Arts in Experience Architecture, Michigan State University"
  | "Master of Science in User Experience, Michigan State University";

export type Project = {
  identifier: string;
  /* When true, the project is excluded from public listings and has no public detail route. */
  unpublished?: boolean;
  featured?: boolean;
  featuredSequence?: number;
  demonstratedCapability?: string;
  archived?: boolean;
  category?: ProjectCategory;
  academicDegree?: AcademicDegree;
  version?: string;
  name: string;
  /* Optional graphic symbol displayed on navigation hover states and project summary cards. */
  symbol?: string;
  systemType: string;
  operationalStatus: ProjectOperationalStatus;
  /* Single-sentence factual summary displayed on project summary cards. */
  summary?: string;
  description: string;
  primaryUrl?: string;
  externalReferences?: ProjectExternalReference[];
  organizations?: ProjectOrganization[];
  principles?: ProjectPrinciple[];
  capabilities?: string[];
  releaseDate?: string;
  embeddedFrame?: ProjectEmbeddedFrame;
  /* Optional structured Markdown technical case study rendered on the project detail route. */
  caseStudy?: string;
  /* Administration flag indicating that the project record is incomplete. */
  requiresRevision?: boolean;
  /* Administration notes enumerating missing documentation or verification items. */
  revisionNotes?: string[];
  /* Internal curation note stored in projects.json. */
  curationNote?: string;
};

export const principleColorMap: Partial<Record<string, string>> = rawPrincipleColorMap;

function normalizePrincipleEntry(
  entry: string | ProjectPrinciple,
  defaultAccentTone?: AccentTone,
): ProjectPrinciple {
  if (typeof entry === "string") {
    return {
      name: entry,
      colorHex: principleColorMap[entry],
      accentTone: defaultAccentTone,
    };
  }
  return {
    name: entry.name,
    colorHex: entry.colorHex ?? principleColorMap[entry.name],
    accentTone: entry.accentTone ?? defaultAccentTone,
  };
}

function resolveProjectPrinciples(project: Project): ProjectPrinciple[] {
  const defaultAccentTone = project.organizations?.[0]?.accentTone ?? "muted";
  if (project.principles && project.principles.length > 0) {
    return project.principles.map((principle) =>
      normalizePrincipleEntry(principle, defaultAccentTone),
    );
  }
  return [normalizePrincipleEntry("magnificent humanity", defaultAccentTone)];
}

const storedProjects: Project[] = rawProjectRecords as Project[];

export const projects: Project[] = storedProjects
  .filter((project) => !project.unpublished)
  .map((project) => ({
    ...project,
    principles: resolveProjectPrinciples(project),
  }));

export const homepageSelectedIdentifiers = new Set([
  "saintstombs",
  "heirloom",
  "water-withdrawal-assessment-tool",
  "digital-guidelines",
  "general-motors",
  "national-science-fiction-museum",
  "listening-to-users",
  "healthy-habits",
]);

export function getActiveProjects(): Project[] {
  return projects.filter((project) => !project.archived);
}

export function getFeaturedProjects(): Project[] {
  return projects
    .filter((project) => !project.archived && project.featured)
    .sort(
      (firstProject, secondProject) =>
        (firstProject.featuredSequence ?? 0) - (secondProject.featuredSequence ?? 0),
    );
}

export function getArchivedProjects(): Project[] {
  return projects.filter((project) => Boolean(project.archived));
}

export function getProjectByIdentifier(identifier: string): Project | undefined {
  return projects.find((project) => project.identifier === identifier);
}

export function getProjectIdentifiers(): string[] {
  return projects.map((project) => project.identifier);
}

const OPERATIONAL_STATUS_LABELS: Record<ProjectOperationalStatus, string> = {
  OPERATIONAL: "Operational",
  "IN DEVELOPMENT": "In Development",
  COMPLETED: "Completed",
  UNSUPPORTED: "Unsupported",
  DEPRECATED: "Deprecated",
  PRELIMINARY: "Preliminary",
};

export function formatOperationalStatus(status: ProjectOperationalStatus): string {
  return OPERATIONAL_STATUS_LABELS[status] ?? status;
}

export function getProjectReleaseLabel(project: Project): string {
  return project.releaseDate ?? formatOperationalStatus(project.operationalStatus);
}

export type PrincipleSummary = {
  name: string;
  identifier: string;
  colorHex?: string;
  projectCount: number;
};

export function normalizeIdentifier(inputText: string): string {
  return inputText
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const LOWERCASE_TITLE_PARTICLES = new Set([
  "of",
  "on",
  "in",
  "to",
  "for",
  "and",
  "the",
  "a",
  "an",
]);

export function formatPrincipleTitle(principleName: string): string {
  const tokens = principleName.trim().split(/\s+/);
  return tokens
    .map((token, tokenIndex) => {
      const lowercaseToken = token.toLowerCase();
      if (tokenIndex > 0 && LOWERCASE_TITLE_PARTICLES.has(lowercaseToken)) {
        return lowercaseToken;
      }
      return token.charAt(0).toUpperCase() + token.slice(1);
    })
    .join(" ");
}

export function getAllPrincipleSummaries(): PrincipleSummary[] {
  const summariesByIdentifier = new Map<string, PrincipleSummary>();

  for (const project of projects) {
    const countedInProject = new Set<string>();
    for (const principle of project.principles ?? []) {
      const principleName = principle.name?.trim();
      if (!principleName) continue;
      const identifier = normalizeIdentifier(principleName);
      if (!identifier || countedInProject.has(identifier)) continue;
      countedInProject.add(identifier);

      const existingSummary = summariesByIdentifier.get(identifier);
      if (existingSummary) {
        existingSummary.projectCount += 1;
      } else {
        summariesByIdentifier.set(identifier, {
          name: principleName,
          identifier,
          colorHex: principle.colorHex ?? principleColorMap[principleName],
          projectCount: 1,
        });
      }
    }
  }

  return Array.from(summariesByIdentifier.values()).sort(
    (firstSummary, secondSummary) =>
      secondSummary.projectCount - firstSummary.projectCount ||
      firstSummary.name.localeCompare(secondSummary.name),
  );
}

export function getPrincipleSummaryByIdentifier(
  identifierOrName: string,
): PrincipleSummary | undefined {
  const normalizedIdentifier = normalizeIdentifier(identifierOrName);
  const activeSummary = getAllPrincipleSummaries().find(
    (summary) => summary.identifier === normalizedIdentifier,
  );
  if (activeSummary) return activeSummary;

  for (const [principleName, colorHex] of Object.entries(principleColorMap)) {
    if (normalizeIdentifier(principleName) === normalizedIdentifier) {
      return {
        name: principleName,
        identifier: normalizedIdentifier,
        colorHex,
        projectCount: 0,
      };
    }
  }

  return undefined;
}

export function getProjectsByPrincipleIdentifier(identifierOrName: string): Project[] {
  const normalizedIdentifier = normalizeIdentifier(identifierOrName);
  return projects.filter((project) =>
    (project.principles ?? []).some(
      (principle) => normalizeIdentifier(principle.name ?? "") === normalizedIdentifier,
    ),
  );
}

export const CATEGORY_SEQUENCE_CODES: Record<ProjectCategory, string> = {
  custom: "01",
  government: "02",
  industry: "03",
  research: "04",
};

const CATEGORY_CATALOG_PREFIXES: Record<ProjectCategory, string> = {
  custom: "CUS",
  government: "GOV",
  industry: "IND",
  research: "RES",
};

const projectCatalogCodeMap: Map<string, string> = (() => {
  const codeMap = new Map<string, string>();
  const prefixCounters: Record<string, number> = {};
  for (const project of projects) {
    const prefix = project.archived
      ? "ARC"
      : project.category
        ? CATEGORY_CATALOG_PREFIXES[project.category]
        : "SYS";
    const nextSequence = (prefixCounters[prefix] ?? 0) + 1;
    prefixCounters[prefix] = nextSequence;
    codeMap.set(project.identifier, `${prefix}-${String(nextSequence).padStart(2, "0")}`);
  }
  return codeMap;
})();

export function getProjectCatalogCode(project: Project): string {
  return projectCatalogCodeMap.get(project.identifier) ?? "SYS-00";
}

export type OperationalStatusTone = "operational" | "development" | "completed" | "inactive";

export function getOperationalStatusTone(
  status: ProjectOperationalStatus,
): OperationalStatusTone {
  switch (status) {
    case "OPERATIONAL":
      return "operational";
    case "IN DEVELOPMENT":
    case "PRELIMINARY":
      return "development";
    case "COMPLETED":
      return "completed";
    case "UNSUPPORTED":
    case "DEPRECATED":
      return "inactive";
  }
}
