import { searchableProjects, type SearchableProject } from "@/app/data/projects-client";

export function searchProjects(query: string): SearchableProject[] {
  if (!query.trim()) {
    return searchableProjects;
  }

  const lowerQuery = query.toLowerCase();

  return searchableProjects.filter((project) => {
    // Search in name
    if (project.name.toLowerCase().includes(lowerQuery)) return true;

    // Search in tagline & description
    if (project.tagline?.toLowerCase().includes(lowerQuery)) return true;
    if (project.description.toLowerCase().includes(lowerQuery)) return true;

    // Search in type
    if (project.type.toLowerCase().includes(lowerQuery)) return true;

    // Search in client names
    if (project.clients?.some((client) => client.name.toLowerCase().includes(lowerQuery)))
      return true;

    // Search in project values
    if (project.values?.some((val) => val.text.toLowerCase().includes(lowerQuery))) return true;

    return false;
  });
}
