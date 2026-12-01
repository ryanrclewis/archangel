"use client";

import { useMemo, useState } from "react";
import { CATEGORY_OPTIONS, type Project } from "./administration_types";

export type CatalogVisibilityFilter =
  | "all"
  | "published"
  | "featured"
  | "requires-revision"
  | "unpublished"
  | "archived";

type ProjectCatalogPanelProperties = {
  projects: Project[];
  visibilityFilter: CatalogVisibilityFilter;
  onVisibilityFilterChange: (nextFilter: CatalogVisibilityFilter) => void;
  onSelectProject: (project: Project) => void;
  onCreateProject: (defaultCategory?: string) => void;
  onDuplicateProject: (project: Project) => void;
  onToggleUnpublished: (identifier: string) => void;
  onToggleRequiresRevision: (identifier: string) => void;
  onDismissRevisionNote: (identifier: string, noteIndex: number) => void;
  onDeleteProject: (identifier: string) => void;
  onReorderProjects: (reorderedProjects: Project[]) => void;
};

function enumerateMissingFields(project: Project): string[] {
  const missingFields: string[] = [];
  const wordCount = (project.description ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (wordCount === 0) {
    missingFields.push("No description");
  } else if (wordCount < 40) {
    missingFields.push(`Description under 40 words (${wordCount} words)`);
  }
  if (!project.capabilities?.length) {
    missingFields.push("No capabilities");
  }
  const hasExternalArtifact =
    Boolean(project.primaryUrl?.trim()) ||
    Boolean(project.externalReferences?.length) ||
    Boolean(project.embeddedFrame?.sourceUrl?.trim());
  if (!hasExternalArtifact) {
    missingFields.push("No URL or embedded frame");
  }
  if (!project.releaseDate?.trim()) {
    missingFields.push("No release date");
  }
  if (!project.category) {
    missingFields.push("No category");
  }
  return missingFields;
}

export function ProjectCatalogPanel({
  projects,
  visibilityFilter,
  onVisibilityFilterChange,
  onSelectProject,
  onCreateProject,
  onDuplicateProject,
  onToggleUnpublished,
  onToggleRequiresRevision,
  onDismissRevisionNote,
  onDeleteProject,
  onReorderProjects,
}: ProjectCatalogPanelProperties) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDeletionIdentifier, setPendingDeletionIdentifier] = useState<
    string | null
  >(null);
  const [expandedRevisionNotes, setExpandedRevisionNotes] = useState<
    Record<string, boolean>
  >({});

  const revisionQueueCount = useMemo(
    () => projects.filter((project) => project.requiresRevision).length,
    [projects],
  );

  const categoryCounts = useMemo(() => {
    const baseList =
      visibilityFilter === "requires-revision"
        ? projects.filter((project) => project.requiresRevision)
        : projects;
    const counts: Record<string, number> = { all: baseList.length };
    for (const option of CATEGORY_OPTIONS) {
      counts[option.identifier] = baseList.filter(
        (project) => project.category === option.identifier,
      ).length;
    }
    return counts;
  }, [projects, visibilityFilter]);

  const matchingProjects = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (selectedCategory !== "all" && project.category !== selectedCategory) {
        return false;
      }
      if (
        visibilityFilter === "published" &&
        (project.unpublished || project.archived)
      ) {
        return false;
      }
      if (visibilityFilter === "unpublished" && !project.unpublished) return false;
      if (visibilityFilter === "featured" && !project.featured) return false;
      if (visibilityFilter === "archived" && !project.archived) return false;
      if (visibilityFilter === "requires-revision" && !project.requiresRevision) {
        return false;
      }
      if (!normalizedQuery) return true;

      const searchableText = [
        project.name,
        project.identifier,
        project.systemType,
        project.operationalStatus,
        project.category,
        project.summary,
        project.description,
        ...(project.organizations ?? []).map((organization) => organization.name),
        ...(project.principles ?? []).map((principle) => principle.name),
        ...(project.revisionNotes ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [projects, selectedCategory, visibilityFilter, searchQuery]);

  const canReorderWithinCategory =
    selectedCategory !== "all" &&
    visibilityFilter === "all" &&
    !searchQuery.trim();

  const reorderWithinCategory = (filteredIndex: number, offset: -1 | 1) => {
    const destinationFilteredIndex = filteredIndex + offset;
    if (
      destinationFilteredIndex < 0 ||
      destinationFilteredIndex >= matchingProjects.length
    ) {
      return;
    }

    const firstProject = matchingProjects[filteredIndex];
    const secondProject = matchingProjects[destinationFilteredIndex];
    const firstGlobalIndex = projects.findIndex(
      (project) => project.identifier === firstProject.identifier,
    );
    const secondGlobalIndex = projects.findIndex(
      (project) => project.identifier === secondProject.identifier,
    );
    if (firstGlobalIndex === -1 || secondGlobalIndex === -1) return;

    const reorderedProjects = [...projects];
    [reorderedProjects[firstGlobalIndex], reorderedProjects[secondGlobalIndex]] = [
      reorderedProjects[secondGlobalIndex],
      reorderedProjects[firstGlobalIndex],
    ];
    onReorderProjects(reorderedProjects);
  };

  const toggleRevisionNotesExpansion = (identifier: string) => {
    setExpandedRevisionNotes((previousState) => ({
      ...previousState,
      [identifier]: !previousState[identifier],
    }));
  };

  const resolveStatusBadgeModifier = (status: Project["operationalStatus"]) => {
    if (status === "OPERATIONAL") return "administration-badge--green";
    if (status === "IN DEVELOPMENT" || status === "PRELIMINARY") {
      return "administration-badge--blue";
    }
    if (status === "DEPRECATED" || status === "UNSUPPORTED") {
      return "administration-badge--amber";
    }
    return "";
  };

  return (
    <div>
      <div className="administration-panel-header">
        <div>
          <h2>Project Catalog</h2>
          <p>
            Project records stored in <code>projects.json</code>, filtered by publication
            state, revision status, or category.
          </p>
        </div>
        <div className="administration-panel-actions">
          <button
            type="button"
            className="administration-button administration-button--primary"
            onClick={() => onCreateProject(selectedCategory)}
          >
            + Create Project
          </button>
        </div>
      </div>

      <div className="administration-toolbar">
        <div className="administration-search-container">
          <input
            type="search"
            className="administration-search-input"
            placeholder="Search projects, organizations, or revision notes…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search projects"
          />
          {searchQuery && (
            <button
              type="button"
              className="administration-search-clear-button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
            >
              ×
            </button>
          )}
        </div>

        <div
          className="administration-filter-group"
          role="group"
          aria-label="Filter by publication or revision status"
        >
          {(
            [
              ["all", "All"],
              ["published", "Published"],
              ["featured", "Featured"],
              ["requires-revision", "Requires Revision"],
              ["unpublished", "Unpublished"],
              ["archived", "Archived"],
            ] as const
          ).map(([filterIdentifier, label]) => (
            <button
              key={filterIdentifier}
              type="button"
              className={`administration-filter-button ${filterIdentifier === "requires-revision" ? "administration-filter-button--amber" : ""} ${visibilityFilter === filterIdentifier ? "is-active" : ""}`}
              onClick={() => onVisibilityFilterChange(filterIdentifier)}
            >
              {filterIdentifier === "requires-revision" && revisionQueueCount > 0 && (
                <span className="administration-filter-indicator" aria-hidden="true" />
              )}
              {label}
              {filterIdentifier === "requires-revision" && (
                <span>{revisionQueueCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="administration-toolbar" style={{ marginTop: "-0.35rem" }}>
        <div
          className="administration-filter-group"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            className={`administration-filter-button ${selectedCategory === "all" ? "is-active" : ""}`}
            onClick={() => setSelectedCategory("all")}
          >
            All Categories <span>{categoryCounts.all}</span>
          </button>
          {CATEGORY_OPTIONS.map((option) => (
            <button
              key={option.identifier}
              type="button"
              className={`administration-filter-button ${selectedCategory === option.identifier ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(option.identifier)}
            >
              {option.label} <span>{categoryCounts[option.identifier] ?? 0}</span>
            </button>
          ))}
        </div>

        <span className="administration-metric-metadata">
          Displaying {matchingProjects.length} of {projects.length}
          {canReorderWithinCategory ? " · Category ordering enabled" : ""}
        </span>
      </div>

      {visibilityFilter === "requires-revision" && (
        <div
          className="administration-notice administration-notice--amber"
          role="note"
        >
          <div>
            <strong>Revision Queue ({revisionQueueCount} projects)</strong>
            <p
              style={{
                margin: "0.25rem 0 0",
                color: "var(--muted)",
                fontSize: "0.82rem",
              }}
            >
              Revision notes identify missing documentation, empirical measurements, or
              external references on each flagged project record.
            </p>
          </div>
        </div>
      )}

      {matchingProjects.length === 0 ? (
        <div className="administration-empty-state">
          <p>
            {visibilityFilter === "requires-revision" &&
            !searchQuery.trim() &&
            selectedCategory === "all"
              ? "Zero project records are flagged as requiring revision."
              : "Zero project records match the active filters."}
          </p>
          <button
            type="button"
            className="administration-button administration-button--ghost administration-button--compact"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              onVisibilityFilterChange("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="administration-project-list">
          {matchingProjects.map((project, resultIndex) => {
            const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
            const isAwaitingDeletionConfirmation =
              pendingDeletionIdentifier === project.identifier;
            const revisionNotes = project.revisionNotes ?? [];
            const missingFields = project.requiresRevision
              ? enumerateMissingFields(project)
              : [];
            const displayRevisionNotes =
              project.requiresRevision &&
              (visibilityFilter === "requires-revision" ||
                Boolean(expandedRevisionNotes[project.identifier]));

            return (
              <div
                key={project.identifier || `project-${resultIndex}`}
                className={`administration-project-card ${project.unpublished ? "is-unpublished" : ""} ${project.requiresRevision && visibilityFilter === "requires-revision" ? "is-flagged" : ""}`}
              >
                <div className="administration-project-row">
                  <div
                    className="administration-project-symbol-tile"
                    data-tone={accentTone}
                    aria-hidden="true"
                    onClick={() => onSelectProject(project)}
                    style={{ cursor: "pointer" }}
                  >
                    {project.symbol || (project.name || "?").slice(0, 1).toUpperCase()}
                  </div>

                  <div
                    className="administration-project-summary"
                    onClick={() => onSelectProject(project)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectProject(project);
                      }
                    }}
                  >
                    <div className="administration-project-title-row">
                      <span className="administration-project-name">
                        {project.name || "(untitled)"}
                      </span>
                      <span
                        className={`administration-badge ${resolveStatusBadgeModifier(project.operationalStatus)}`}
                      >
                        {project.operationalStatus}
                      </span>
                      {project.category ? (
                        <span className="administration-badge administration-badge--blue">
                          {project.category}
                        </span>
                      ) : (
                        <span className="administration-badge administration-badge--red">
                          No category
                        </span>
                      )}
                      {project.featured && (
                        <span className="administration-badge administration-badge--ink">
                          Featured
                        </span>
                      )}
                      {project.requiresRevision && (
                        <span className="administration-badge administration-badge--amber">
                          Requires Revision
                          {revisionNotes.length ? ` · ${revisionNotes.length} notes` : ""}
                        </span>
                      )}
                      {project.unpublished && (
                        <span className="administration-badge">Unpublished</span>
                      )}
                      {project.archived && (
                        <span className="administration-badge">Archived</span>
                      )}
                      {project.systemType && (
                        <span className="administration-metric-metadata">
                          {project.systemType}
                        </span>
                      )}
                    </div>
                    <p className="administration-project-description">
                      {project.summary ||
                        project.description ||
                        "No summary or description recorded."}
                    </p>
                  </div>

                  <div className="administration-project-actions">
                    {canReorderWithinCategory && (
                      <>
                        <button
                          type="button"
                          className="administration-icon-button"
                          disabled={resultIndex === 0}
                          onClick={() => reorderWithinCategory(resultIndex, -1)}
                          title="Move upward"
                          aria-label={`Move ${project.name} upward`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="administration-icon-button"
                          disabled={resultIndex === matchingProjects.length - 1}
                          onClick={() => reorderWithinCategory(resultIndex, 1)}
                          title="Move downward"
                          aria-label={`Move ${project.name} downward`}
                        >
                          ↓
                        </button>
                      </>
                    )}

                    {project.requiresRevision &&
                      visibilityFilter !== "requires-revision" &&
                      revisionNotes.length > 0 && (
                        <button
                          type="button"
                          className="administration-button administration-button--ghost administration-button--compact"
                          onClick={() =>
                            toggleRevisionNotesExpansion(project.identifier)
                          }
                          aria-expanded={displayRevisionNotes}
                        >
                          {displayRevisionNotes
                            ? "Hide Notes"
                            : `Notes (${revisionNotes.length})`}
                        </button>
                      )}

                    {visibilityFilter === "requires-revision" && (
                      <button
                        type="button"
                        className="administration-button administration-button--ghost administration-button--compact"
                        onClick={() => onToggleRequiresRevision(project.identifier)}
                        title="Clear revision flag"
                      >
                        ✓ Clear Flag
                      </button>
                    )}

                    {!project.unpublished && project.identifier && (
                      <a
                        href={`/projects/${project.identifier}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="administration-button administration-button--ghost administration-button--compact"
                        title="Open public project route"
                      >
                        Open ↗
                      </a>
                    )}

                    <button
                      type="button"
                      className="administration-button administration-button--ghost administration-button--compact"
                      onClick={() => onToggleUnpublished(project.identifier)}
                      title={
                        project.unpublished
                          ? "Publish project record"
                          : "Unpublish project record"
                      }
                    >
                      {project.unpublished ? "Publish" : "Unpublish"}
                    </button>

                    <button
                      type="button"
                      className="administration-button administration-button--ghost administration-button--compact"
                      onClick={() => onDuplicateProject(project)}
                      title="Duplicate project record"
                    >
                      Duplicate
                    </button>

                    {isAwaitingDeletionConfirmation ? (
                      <>
                        <button
                          type="button"
                          className="administration-button administration-button--danger administration-button--compact"
                          onClick={() => {
                            setPendingDeletionIdentifier(null);
                            onDeleteProject(project.identifier);
                          }}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          className="administration-button administration-button--ghost administration-button--compact"
                          onClick={() => setPendingDeletionIdentifier(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="administration-button administration-button--danger-ghost administration-button--compact"
                        onClick={() =>
                          setPendingDeletionIdentifier(project.identifier)
                        }
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {displayRevisionNotes && (
                  <div className="administration-revision-panel-inline">
                    <div className="administration-revision-inline-header">
                      <span className="administration-revision-inline-title">
                        Recorded Revision Notes
                      </span>
                      {missingFields.length > 0 && (
                        <div
                          className="administration-missing-field-list"
                          aria-label="Missing fields"
                        >
                          {missingFields.map((missingField) => (
                            <span
                              key={missingField}
                              className="administration-badge administration-badge--red"
                            >
                              {missingField}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {revisionNotes.length > 0 ? (
                      <ul className="administration-revision-list">
                        {revisionNotes.map((noteText, noteIndex) => (
                          <li
                            key={noteIndex}
                            className="administration-revision-item"
                          >
                            <button
                              type="button"
                              className="administration-revision-resolve-button"
                              onClick={() =>
                                onDismissRevisionNote(project.identifier, noteIndex)
                              }
                              title="Resolve and remove revision note"
                              aria-label={`Resolve revision note: ${noteText}`}
                            >
                              ✓
                            </button>
                            <span>{noteText}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p
                        className="administration-metric-metadata"
                        style={{ margin: 0 }}
                      >
                        Zero revision notes remain on this record.
                      </p>
                    )}

                    <div className="administration-revision-inline-footer">
                      <button
                        type="button"
                        className="administration-button administration-button--primary administration-button--compact"
                        onClick={() => onSelectProject(project)}
                      >
                        Edit Project →
                      </button>
                      {visibilityFilter !== "requires-revision" && (
                        <button
                          type="button"
                          className="administration-button administration-button--ghost administration-button--compact"
                          onClick={() =>
                            onToggleRequiresRevision(project.identifier)
                          }
                        >
                          ✓ Clear Flag
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
