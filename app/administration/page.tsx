"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PageLayout } from "@/app/components/PageLayout";
import "./administration_styles.css";
import { BackgroundConfigurationPanel } from "./components/BackgroundConfigurationPanel";
import { HeadlinePhrasePanel } from "./components/HeadlinePhrasePanel";
import { PaletteConfigurationPanel } from "./components/PaletteConfigurationPanel";
import {
  ProjectCatalogPanel,
  type CatalogVisibilityFilter,
} from "./components/ProjectCatalogPanel";
import { ProjectEditorForm } from "./components/ProjectEditorForm";
import { ThemeConfigurationPanel } from "./components/ThemeConfigurationPanel";
import {
  createEmptyProjectRecord,
  normalizeIdentifier,
  type AdministrationSectionIdentifier,
  type EditorialTheme,
  type HeadlinePhraseRecord,
  type Project,
  type SiteConfiguration,
  type StatusNotification,
} from "./components/administration_types";

const PERMITTED_SECTION_IDENTIFIERS: AdministrationSectionIdentifier[] = [
  "projects",
  "themes",
  "phrases",
  "background",
  "palette",
];

export default function AdministrationPage() {
  const [activeSection, setActiveSection] =
    useState<AdministrationSectionIdentifier>("projects");
  const [isLoadingDatasets, setIsLoadingDatasets] = useState(true);

  const [paletteVariables, setPaletteVariables] = useState<Record<string, string>>({});
  const [savedPaletteVariables, setSavedPaletteVariables] = useState<
    Record<string, string>
  >({});
  const [principleColorMap, setPrincipleColorMap] = useState<Record<string, string>>(
    {},
  );
  const [savedPrincipleColorMap, setSavedPrincipleColorMap] = useState<
    Record<string, string>
  >({});
  const [headlinePhrases, setHeadlinePhrases] = useState<HeadlinePhraseRecord[]>([]);
  const [savedHeadlinePhrases, setSavedHeadlinePhrases] = useState<
    HeadlinePhraseRecord[]
  >([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editorialThemes, setEditorialThemes] = useState<EditorialTheme[]>([]);
  const [siteConfiguration, setSiteConfiguration] = useState<SiteConfiguration>({});
  const [publicImageFilenames, setPublicImageFilenames] = useState<string[]>([]);

  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingNewProject, setIsCreatingNewProject] = useState(false);
  const [visibilityFilter, setVisibilityFilter] =
    useState<CatalogVisibilityFilter>("all");

  const [notification, setNotification] = useState<StatusNotification | null>(null);
  const notificationTimerReference = useRef<number | null>(null);

  const [commitMessage, setCommitMessage] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);

  const displayNotification = useCallback(
    (
      messageText: string,
      severity: StatusNotification["severity"] = "success",
    ) => {
      setNotification({ messageText, severity });
      if (notificationTimerReference.current) {
        window.clearTimeout(notificationTimerReference.current);
      }
      notificationTimerReference.current = window.setTimeout(
        () => setNotification(null),
        3200,
      );
    },
    [],
  );

  useEffect(() => {
    const hashIdentifier = window.location.hash.replace(
      "#",
      "",
    ) as AdministrationSectionIdentifier;
    if (PERMITTED_SECTION_IDENTIFIERS.includes(hashIdentifier)) {
      setActiveSection(hashIdentifier);
    }
  }, []);

  const selectAdministrationSection = (
    nextSection: AdministrationSectionIdentifier,
  ) => {
    setActiveSection(nextSection);
    setEditingProject(null);
    setIsCreatingNewProject(false);
    window.history.replaceState(null, "", `#${nextSection}`);
  };

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      fetch("/api/administration/palette_tokens").then((response) => response.json()),
      fetch("/api/administration/principle_colors").then((response) =>
        response.json(),
      ),
      fetch("/api/administration/headline_phrases").then((response) =>
        response.json(),
      ),
      fetch("/api/administration/projects").then((response) => response.json()),
      fetch("/api/administration/themes").then((response) => response.json()),
      fetch("/api/administration/site_configuration").then((response) =>
        response.json(),
      ),
      fetch("/api/administration/background_images").then((response) =>
        response.json(),
      ),
    ])
      .then(
        ([
          loadedPalette,
          loadedPrincipleColors,
          loadedPhrases,
          loadedProjects,
          loadedThemesPayload,
          loadedSiteConfiguration,
          loadedImagesPayload,
        ]) => {
          if (!isMounted) return;
          setPaletteVariables(loadedPalette ?? {});
          setSavedPaletteVariables(loadedPalette ?? {});
          setPrincipleColorMap(loadedPrincipleColors ?? {});
          setSavedPrincipleColorMap(loadedPrincipleColors ?? {});
          setHeadlinePhrases(Array.isArray(loadedPhrases) ? loadedPhrases : []);
          setSavedHeadlinePhrases(Array.isArray(loadedPhrases) ? loadedPhrases : []);
          setProjects(Array.isArray(loadedProjects) ? loadedProjects : []);
          setEditorialThemes(loadedThemesPayload?.themes ?? []);
          setSiteConfiguration(loadedSiteConfiguration ?? {});
          setPublicImageFilenames(loadedImagesPayload?.imageFilenames ?? []);
        },
      )
      .catch(() => {
        if (isMounted) {
          displayNotification("Failed to load administration datasets.", "error");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingDatasets(false);
      });

    return () => {
      isMounted = false;
    };
  }, [displayNotification]);

  const hasUnsavedPaletteModifications = useMemo(
    () =>
      JSON.stringify(paletteVariables) !== JSON.stringify(savedPaletteVariables) ||
      JSON.stringify(principleColorMap) !== JSON.stringify(savedPrincipleColorMap),
    [
      paletteVariables,
      savedPaletteVariables,
      principleColorMap,
      savedPrincipleColorMap,
    ],
  );

  const hasUnsavedPhraseModifications = useMemo(
    () =>
      JSON.stringify(headlinePhrases) !== JSON.stringify(savedHeadlinePhrases) ||
      JSON.stringify(principleColorMap) !== JSON.stringify(savedPrincipleColorMap),
    [
      headlinePhrases,
      savedHeadlinePhrases,
      principleColorMap,
      savedPrincipleColorMap,
    ],
  );

  const persistProjectRecords = useCallback(
    async (updatedProjects: Project[], confirmationMessage: string) => {
      setProjects(updatedProjects);
      const response = await fetch("/api/administration/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProjects),
      });
      if (!response.ok) {
        displayNotification("Failed to write projects.json.", "error");
        return;
      }
      displayNotification(confirmationMessage);
    },
    [displayNotification],
  );

  const saveProjectRecord = async (
    updatedRecord: Project,
    originalIdentifier: string,
  ) => {
    const updatedProjects = isCreatingNewProject
      ? [...projects, updatedRecord]
      : projects.map((existingProject) =>
          existingProject.identifier === originalIdentifier
            ? updatedRecord
            : existingProject,
        );
    await persistProjectRecords(
      updatedProjects,
      isCreatingNewProject
        ? `Created project record "${updatedRecord.name}".`
        : `Saved project record "${updatedRecord.name}".`,
    );
    setEditingProject(null);
    setIsCreatingNewProject(false);
  };

  const deleteProjectRecord = async (identifier: string) => {
    const targetProject = projects.find(
      (project) => project.identifier === identifier,
    );
    await persistProjectRecords(
      projects.filter((project) => project.identifier !== identifier),
      targetProject
        ? `Deleted project record "${targetProject.name}".`
        : "Deleted project record.",
    );
  };

  const toggleProjectUnpublished = async (identifier: string) => {
    const targetProject = projects.find(
      (project) => project.identifier === identifier,
    );
    if (!targetProject) return;
    const nextUnpublishedState = !targetProject.unpublished;
    const updatedProjects = projects.map((project) =>
      project.identifier === identifier
        ? { ...project, unpublished: nextUnpublishedState }
        : project,
    );
    await persistProjectRecords(
      updatedProjects,
      nextUnpublishedState
        ? `Marked "${targetProject.name}" unpublished.`
        : `Marked "${targetProject.name}" published.`,
    );
  };

  const toggleProjectRequiresRevision = async (identifier: string) => {
    const targetProject = projects.find(
      (project) => project.identifier === identifier,
    );
    if (!targetProject) return;
    const nextRevisionState = !targetProject.requiresRevision;
    const updatedProjects = projects.map((project) => {
      if (project.identifier !== identifier) return project;
      const clonedProject = { ...project };
      if (nextRevisionState) {
        clonedProject.requiresRevision = true;
      } else {
        delete clonedProject.requiresRevision;
      }
      return clonedProject;
    });
    await persistProjectRecords(
      updatedProjects,
      nextRevisionState
        ? `Flagged "${targetProject.name}" as requiring revision.`
        : `Cleared revision flag on "${targetProject.name}".`,
    );
  };

  const dismissRevisionNote = async (identifier: string, noteIndex: number) => {
    const targetProject = projects.find(
      (project) => project.identifier === identifier,
    );
    if (!targetProject) return;
    const remainingNotes = (targetProject.revisionNotes ?? []).filter(
      (_, candidateIndex) => candidateIndex !== noteIndex,
    );
    const updatedProjects = projects.map((project) => {
      if (project.identifier !== identifier) return project;
      const clonedProject = { ...project };
      if (remainingNotes.length > 0) {
        clonedProject.revisionNotes = remainingNotes;
      } else {
        delete clonedProject.revisionNotes;
      }
      return clonedProject;
    });
    await persistProjectRecords(
      updatedProjects,
      `Resolved revision note on "${targetProject.name}".`,
    );
  };

  const duplicateProjectRecord = (sourceProject: Project) => {
    const baseIdentifier = normalizeIdentifier(
      `${sourceProject.identifier}-duplicate`,
    );
    let candidateIdentifier = baseIdentifier;
    let numericSuffix = 2;
    while (
      projects.some((project) => project.identifier === candidateIdentifier)
    ) {
      candidateIdentifier = `${baseIdentifier}-${numericSuffix}`;
      numericSuffix += 1;
    }
    setEditingProject({
      ...sourceProject,
      identifier: candidateIdentifier,
      name: `${sourceProject.name} (Duplicate)`,
      unpublished: true,
    });
    setIsCreatingNewProject(true);
  };

  const reorderProjects = async (reorderedProjects: Project[]) => {
    await persistProjectRecords(reorderedProjects, "Updated project sequence.");
  };

  const savePaletteAndPrincipleColors = useCallback(async () => {
    const [paletteResponse, principleColorsResponse] = await Promise.all([
      fetch("/api/administration/palette_tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paletteVariables),
      }),
      fetch("/api/administration/principle_colors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(principleColorMap),
      }),
    ]);
    if (!paletteResponse.ok || !principleColorsResponse.ok) {
      displayNotification("Failed to write palette configuration.", "error");
      return;
    }
    setSavedPaletteVariables(paletteVariables);
    setSavedPrincipleColorMap(principleColorMap);
    displayNotification("Saved palette variables and principle colors.");
  }, [paletteVariables, principleColorMap, displayNotification]);

  const saveHeadlinePhrasesAndColors = useCallback(async () => {
    const [phrasesResponse, principleColorsResponse] = await Promise.all([
      fetch("/api/administration/headline_phrases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(headlinePhrases),
      }),
      fetch("/api/administration/principle_colors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(principleColorMap),
      }),
    ]);
    if (!phrasesResponse.ok || !principleColorsResponse.ok) {
      displayNotification("Failed to write headline phrases.", "error");
      return;
    }
    setSavedHeadlinePhrases(headlinePhrases);
    setSavedPrincipleColorMap(principleColorMap);
    displayNotification("Saved headline phrases.");
  }, [headlinePhrases, principleColorMap, displayNotification]);

  const activateEditorialTheme = async (identifier: string) => {
    const response = await fetch("/api/administration/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operation: "apply", identifier }),
    });
    if (!response.ok) {
      displayNotification("Failed to activate editorial theme.", "error");
      return;
    }
    const selectedTheme = editorialThemes.find(
      (theme) => theme.identifier === identifier,
    );
    setSiteConfiguration((previousConfiguration) => ({
      ...previousConfiguration,
      activeThemeIdentifier: identifier,
      backgroundImageFilename:
        selectedTheme?.backgroundImageFilename ??
        previousConfiguration.backgroundImageFilename,
    }));
    displayNotification(
      `Activated editorial theme "${selectedTheme?.name ?? identifier}".`,
    );
  };

  const saveEditorialTheme = async (theme: EditorialTheme) => {
    const response = await fetch("/api/administration/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operation: "save", theme }),
    });
    if (!response.ok) {
      displayNotification("Failed to write editorial theme.", "error");
      return;
    }
    setEditorialThemes((previousThemes) => {
      const existingIndex = previousThemes.findIndex(
        (candidate) => candidate.identifier === theme.identifier,
      );
      return existingIndex >= 0
        ? previousThemes.map((candidate) =>
            candidate.identifier === theme.identifier ? theme : candidate,
          )
        : [...previousThemes, theme];
    });
    displayNotification(`Saved editorial theme "${theme.name}".`);
  };

  const deleteEditorialTheme = async (identifier: string) => {
    const targetTheme = editorialThemes.find(
      (theme) => theme.identifier === identifier,
    );
    const response = await fetch("/api/administration/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operation: "delete", identifier }),
    });
    if (!response.ok) {
      displayNotification("Failed to delete editorial theme.", "error");
      return;
    }
    setEditorialThemes((previousThemes) =>
      previousThemes.filter((theme) => theme.identifier !== identifier),
    );
    displayNotification(
      targetTheme
        ? `Deleted editorial theme "${targetTheme.name}".`
        : "Deleted editorial theme.",
    );
  };

  const persistSiteConfiguration = async (
    configurationUpdates: Partial<SiteConfiguration>,
    confirmationMessage: string,
  ) => {
    const response = await fetch("/api/administration/site_configuration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(configurationUpdates),
    });
    if (!response.ok) {
      displayNotification("Failed to write site_configuration.json.", "error");
      return;
    }
    setSiteConfiguration((previousConfiguration) => ({
      ...previousConfiguration,
      ...configurationUpdates,
    }));
    displayNotification(confirmationMessage);
  };

  const uploadBackgroundImage = async (selectedFile: File) => {
    const formData = new FormData();
    formData.append("file", selectedFile);
    const response = await fetch("/api/administration/background_images", {
      method: "POST",
      body: formData,
    });
    const responsePayload = await response.json();
    if (!response.ok || !responsePayload.succeeded) {
      displayNotification(
        responsePayload.errorMessage ?? "Image upload failed.",
        "error",
      );
      return;
    }
    setPublicImageFilenames(responsePayload.imageFilenames ?? []);
    await persistSiteConfiguration(
      { backgroundImageFilename: responsePayload.filename },
      `Uploaded and activated "${responsePayload.filename}".`,
    );
  };

  const deployManagedContent = async () => {
    setIsDeploying(true);
    try {
      const response = await fetch("/api/administration/deploy_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commitMessage:
            commitMessage.trim() || "Update managed site content and configuration",
        }),
      });
      const responsePayload = await response.json();
      if (responsePayload.succeeded) {
        if (responsePayload.skipped) {
          displayNotification(
            "No modified files require deployment.",
            "information",
          );
        } else {
          setCommitMessage("");
          displayNotification(
            `Deployed commit ${responsePayload.commitRevision}.`,
            "success",
          );
        }
      } else {
        displayNotification(
          `Deployment failed: ${responsePayload.errorMessage}`,
          "error",
        );
      }
    } catch {
      displayNotification("Network error during content deployment.", "error");
    } finally {
      setIsDeploying(false);
    }
  };

  const publishedCount = projects.filter(
    (project) => !project.unpublished && !project.archived,
  ).length;
  const unpublishedCount = projects.filter(
    (project) => project.unpublished,
  ).length;
  const revisionQueueCount = projects.filter(
    (project) => project.requiresRevision,
  ).length;
  const activeEditorialTheme =
    editorialThemes.find(
      (theme) => theme.identifier === siteConfiguration.activeThemeIdentifier,
    ) ?? null;
  const activePhraseCount = activeEditorialTheme
    ? activeEditorialTheme.enabledPhraseTexts.length
    : headlinePhrases.filter((phrase) => phrase.enabled !== false).length;

  return (
    <PageLayout>
      {notification && (
        <div
          className="administration-notification"
          data-severity={notification.severity ?? "success"}
          role="status"
          aria-live="polite"
        >
          <span
            className="administration-notification-indicator"
            aria-hidden="true"
          />
          <span>{notification.messageText}</span>
        </div>
      )}

      <div className="administration-page">
        <div className="administration-container">
          <header className="administration-header">
            <div>
              <p className="administration-heading-prefix">
                Archangel Laboratories · Local Administration Interface
              </p>
              <h1>Content and Configuration</h1>
              <p className="administration-subtitle">
                Local filesystem editor for project records, editorial themes, headline
                phrases, background images, and palette custom properties.
              </p>
            </div>

            <div className="administration-header-actions">
              <Link
                href="/"
                className="administration-button administration-button--ghost"
              >
                Open Index Page ↗
              </Link>
              <div className="administration-deployment-controls">
                <input
                  type="text"
                  className="administration-deployment-input"
                  placeholder="Commit message (optional)…"
                  value={commitMessage}
                  onChange={(event) => setCommitMessage(event.target.value)}
                  aria-label="Deployment commit message"
                />
                <button
                  type="button"
                  className="administration-button administration-button--accent"
                  onClick={deployManagedContent}
                  disabled={isDeploying}
                >
                  {isDeploying ? "Deploying…" : "↑ Deploy Content"}
                </button>
              </div>
            </div>
          </header>

          <section
            className="administration-metrics"
            aria-label="Catalog and configuration counts"
          >
            <div className="administration-metric-card">
              <span className="administration-metric-label">Projects</span>
              <span className="administration-metric-value">{projects.length}</span>
              <span className="administration-metric-metadata">
                {publishedCount} published · {unpublishedCount} unpublished
                {revisionQueueCount > 0 && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      className="administration-metric-link"
                      onClick={() => {
                        selectAdministrationSection("projects");
                        setVisibilityFilter("requires-revision");
                      }}
                    >
                      {revisionQueueCount} flagged
                    </button>
                  </>
                )}
              </span>
            </div>
            <div className="administration-metric-card">
              <span className="administration-metric-label">
                Active Editorial Theme
              </span>
              <span className="administration-metric-value">
                {activeEditorialTheme?.name ?? "Unassigned"}
              </span>
              <span className="administration-metric-metadata">
                {editorialThemes.length} stored themes
              </span>
            </div>
            <div className="administration-metric-card">
              <span className="administration-metric-label">Headline Phrases</span>
              <span className="administration-metric-value">{activePhraseCount}</span>
              <span className="administration-metric-metadata">
                of {headlinePhrases.length} stored phrases
              </span>
            </div>
            <div className="administration-metric-card">
              <span className="administration-metric-label">Background Image</span>
              <span
                className="administration-metric-value"
                title={siteConfiguration.backgroundImageFilename}
              >
                {siteConfiguration.backgroundImageFilename ?? "—"}
              </span>
              <span className="administration-metric-metadata">
                {publicImageFilenames.length} images in /public
              </span>
            </div>
          </section>

          {editingProject ? (
            <section className="administration-panel">
              <ProjectEditorForm
                project={editingProject}
                isNewRecord={isCreatingNewProject}
                existingIdentifiers={projects.map((project) => project.identifier)}
                principleColorMap={principleColorMap}
                onSaveProject={saveProjectRecord}
                onCancelEditing={() => {
                  setEditingProject(null);
                  setIsCreatingNewProject(false);
                }}
              />
            </section>
          ) : (
            <>
              <nav
                className="administration-section-tabs"
                aria-label="Administration sections"
              >
                <button
                  type="button"
                  className={`administration-section-tab ${activeSection === "projects" ? "is-active" : ""}`}
                  onClick={() => selectAdministrationSection("projects")}
                >
                  Projects{" "}
                  <span className="administration-tab-count">{projects.length}</span>
                </button>
                <button
                  type="button"
                  className={`administration-section-tab ${activeSection === "themes" ? "is-active" : ""}`}
                  onClick={() => selectAdministrationSection("themes")}
                >
                  Editorial Themes{" "}
                  <span className="administration-tab-count">
                    {editorialThemes.length}
                  </span>
                </button>
                <button
                  type="button"
                  className={`administration-section-tab ${activeSection === "phrases" ? "is-active" : ""}`}
                  onClick={() => selectAdministrationSection("phrases")}
                >
                  Headline Phrases{" "}
                  <span className="administration-tab-count">
                    {headlinePhrases.length}
                  </span>
                  {hasUnsavedPhraseModifications && (
                    <span
                      className="administration-tab-modified-indicator"
                      title="Unsaved modifications"
                    />
                  )}
                </button>
                <button
                  type="button"
                  className={`administration-section-tab ${activeSection === "background" ? "is-active" : ""}`}
                  onClick={() => selectAdministrationSection("background")}
                >
                  Background{" "}
                  <span className="administration-tab-count">
                    {publicImageFilenames.length}
                  </span>
                </button>
                <button
                  type="button"
                  className={`administration-section-tab ${activeSection === "palette" ? "is-active" : ""}`}
                  onClick={() => selectAdministrationSection("palette")}
                >
                  Palette
                  {hasUnsavedPaletteModifications && (
                    <span
                      className="administration-tab-modified-indicator"
                      title="Unsaved modifications"
                    />
                  )}
                </button>
              </nav>

              <section className="administration-panel">
                {isLoadingDatasets ? (
                  <div className="administration-empty-state">
                    <p>Loading administration datasets…</p>
                  </div>
                ) : (
                  <>
                    {activeSection === "projects" && (
                      <ProjectCatalogPanel
                        projects={projects}
                        visibilityFilter={visibilityFilter}
                        onVisibilityFilterChange={setVisibilityFilter}
                        onSelectProject={(selectedProject) => {
                          setEditingProject(selectedProject);
                          setIsCreatingNewProject(false);
                        }}
                        onCreateProject={(defaultCategory) => {
                          setEditingProject(
                            createEmptyProjectRecord(defaultCategory),
                          );
                          setIsCreatingNewProject(true);
                        }}
                        onDuplicateProject={duplicateProjectRecord}
                        onToggleUnpublished={toggleProjectUnpublished}
                        onToggleRequiresRevision={toggleProjectRequiresRevision}
                        onDismissRevisionNote={dismissRevisionNote}
                        onDeleteProject={deleteProjectRecord}
                        onReorderProjects={reorderProjects}
                      />
                    )}

                    {activeSection === "themes" && (
                      <ThemeConfigurationPanel
                        themes={editorialThemes}
                        activeThemeIdentifier={
                          siteConfiguration.activeThemeIdentifier ?? null
                        }
                        allHeadlinePhrases={headlinePhrases}
                        principleColorMap={principleColorMap}
                        imageFilenames={publicImageFilenames}
                        onApplyTheme={activateEditorialTheme}
                        onSaveTheme={saveEditorialTheme}
                        onDeleteTheme={deleteEditorialTheme}
                      />
                    )}

                    {activeSection === "phrases" && (
                      <HeadlinePhrasePanel
                        phrases={headlinePhrases}
                        principleColorMap={principleColorMap}
                        activeThemeName={activeEditorialTheme?.name ?? null}
                        activeThemePhraseTexts={
                          activeEditorialTheme?.enabledPhraseTexts ?? null
                        }
                        hasUnsavedModifications={hasUnsavedPhraseModifications}
                        onPhrasesChange={setHeadlinePhrases}
                        onPrincipleColorChange={(principleName, colorHex) =>
                          setPrincipleColorMap((previousMap) => ({
                            ...previousMap,
                            [principleName]: colorHex,
                          }))
                        }
                        onSavePhrases={saveHeadlinePhrasesAndColors}
                        onRevertModifications={() => {
                          setHeadlinePhrases(savedHeadlinePhrases);
                          setPrincipleColorMap(savedPrincipleColorMap);
                        }}
                        onOpenThemesSection={() =>
                          selectAdministrationSection("themes")
                        }
                      />
                    )}

                    {activeSection === "background" && (
                      <BackgroundConfigurationPanel
                        key={`${siteConfiguration.contactEmailAddress ?? ""}-${siteConfiguration.socialAccountHandle ?? ""}`}
                        siteConfiguration={siteConfiguration}
                        imageFilenames={publicImageFilenames}
                        onSelectBackgroundImage={(filename) =>
                          persistSiteConfiguration(
                            { backgroundImageFilename: filename },
                            `Set active background image to "${filename}".`,
                          )
                        }
                        onUploadBackgroundImage={uploadBackgroundImage}
                        onSaveContactConfiguration={(updates) =>
                          persistSiteConfiguration(
                            updates,
                            "Saved public contact addresses.",
                          )
                        }
                      />
                    )}

                    {activeSection === "palette" && (
                      <PaletteConfigurationPanel
                        paletteVariables={paletteVariables}
                        principleColorMap={principleColorMap}
                        hasUnsavedModifications={hasUnsavedPaletteModifications}
                        onPaletteVariableChange={(variableName, colorValue) =>
                          setPaletteVariables((previousVariables) => ({
                            ...previousVariables,
                            [variableName]: colorValue,
                          }))
                        }
                        onPrincipleColorChange={(principleName, colorHex) =>
                          setPrincipleColorMap((previousMap) => ({
                            ...previousMap,
                            [principleName]: colorHex,
                          }))
                        }
                        onPrincipleColorAdd={(principleName, colorHex) =>
                          setPrincipleColorMap((previousMap) => ({
                            ...previousMap,
                            [principleName]: colorHex,
                          }))
                        }
                        onPrincipleColorRemove={(principleName) =>
                          setPrincipleColorMap((previousMap) => {
                            const updatedMap = { ...previousMap };
                            delete updatedMap[principleName];
                            return updatedMap;
                          })
                        }
                        onRevertModifications={() => {
                          setPaletteVariables(savedPaletteVariables);
                          setPrincipleColorMap(savedPrincipleColorMap);
                        }}
                        onSavePalette={savePaletteAndPrincipleColors}
                      />
                    )}
                  </>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
