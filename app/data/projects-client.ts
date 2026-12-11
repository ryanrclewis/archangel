import projectsSearchData from "./projects-search.json";
import valueColorsData from "./value-colors.json";
import type {
  ProjectClient,
  ProjectClientTone,
  ProjectSection,
  ProjectStatus,
  ProjectTag,
  ProjectValue,
} from "./projects";

export type SearchableProject = {
  id: string;
  hidden?: boolean;
  featured?: boolean;
  featuredOrder?: number;
  archived?: boolean;
  section?: ProjectSection;
  name: string;
  emoji?: string;
  type: string;
  status: ProjectStatus;
  tagline?: string;
  description: string;
  url?: string;
  clients?: ProjectClient[];
  values?: ProjectValue[];
};

export type NavProject = {
  id: string;
  name: string;
  emoji?: string;
  section?: ProjectSection;
};

export const clientValueColors: Partial<Record<string, string>> = valueColorsData;

function normalizeValueItem(
  item: string | ProjectValue,
  tone?: ProjectClientTone,
): ProjectValue {
  if (typeof item === "string") {
    return { text: item, color: clientValueColors[item], tone };
  }
  return {
    text: item.text,
    color: item.color ?? clientValueColors[item.text],
    tone: item.tone ?? tone,
  };
}

function resolveValues(project: SearchableProject): ProjectValue[] {
  const tone = project.clients?.[0]?.tone ?? "muted";
  if (project.values && project.values.length) {
    return project.values.map((v) => normalizeValueItem(v, tone));
  }
  return [normalizeValueItem("magnificent humanity", tone)];
}

export const searchableProjects: SearchableProject[] = (
  projectsSearchData as SearchableProject[]
)
  .filter((project) => !project.hidden)
  .map((project) => ({
    ...project,
    values: resolveValues(project),
  }));

export function tagToSlugClient(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MINOR_TITLE_WORDS = new Set(["of", "on", "in", "to", "for", "and", "the", "a", "an"]);

export function formatTagTitleClient(name: string): string {
  const words = name.trim().split(/\s+/);
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && MINOR_TITLE_WORDS.has(lower)) return lower;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function getAllSearchableProjectTags(): ProjectTag[] {
  const counts = new Map<string, ProjectTag>();

  for (const project of searchableProjects) {
    const seen = new Set<string>();
    for (const val of project.values ?? []) {
      const name = val.text?.trim();
      if (!name) continue;
      const slug = tagToSlugClient(name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      const existing = counts.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(slug, {
          name,
          slug,
          color: val.color ?? clientValueColors[name],
          count: 1,
        });
      }
    }
  }

  return Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}
