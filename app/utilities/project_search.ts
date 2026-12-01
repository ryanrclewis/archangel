import { projects, type Project } from "@/app/data/project_catalog";

export function searchProjectsByQuery(queryText: string): Project[] {
  if (!queryText.trim()) {
    return projects;
  }

  const normalizedQuery = queryText.toLowerCase();

  return projects.filter((project) => {
    if (project.name.toLowerCase().includes(normalizedQuery)) return true;
    if (project.summary?.toLowerCase().includes(normalizedQuery)) return true;
    if (project.description.toLowerCase().includes(normalizedQuery)) return true;
    if (project.systemType.toLowerCase().includes(normalizedQuery)) return true;

    if (
      project.organizations?.some((organization) =>
        organization.name.toLowerCase().includes(normalizedQuery),
      )
    ) {
      return true;
    }

    if (
      project.principles?.some((principle) =>
        principle.name.toLowerCase().includes(normalizedQuery),
      )
    ) {
      return true;
    }

    return false;
  });
}
