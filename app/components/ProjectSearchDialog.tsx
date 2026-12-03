"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightIcon,
  CrossMarkCircleFilledIcon,
  MagnifyingGlassIcon,
} from "@/app/components/InterfaceIcons";
import {
  formatOperationalStatus,
  formatPrincipleTitle,
  getAllPrincipleSummaries,
  getOperationalStatusTone,
  getProjectCatalogCode,
  projects,
  type Project,
} from "@/app/data/project_catalog";
import { computePrincipleBadgeVariables } from "@/app/utilities/principle_color_computation";
import { searchProjectsByQuery } from "@/app/utilities/project_search";

const REFERENCE_PROJECT_IDENTIFIERS = [
  "saintstombs",
  "pantrie",
  "water-withdrawal-assessment-tool",
  "general-motors",
  "national-science-fiction-museum",
  "listening-to-users",
];

function selectReferenceProjects(): Project[] {
  const activeProjects = projects.filter((project) => !project.archived);
  const featuredProjects = activeProjects
    .filter((project) => project.featured)
    .sort(
      (firstProject, secondProject) =>
        (firstProject.featuredSequence ?? 0) - (secondProject.featuredSequence ?? 0),
    );

  const selectedProjects: Project[] = [];
  const includedIdentifiers = new Set<string>();

  for (const project of featuredProjects) {
    if (includedIdentifiers.has(project.identifier)) continue;
    includedIdentifiers.add(project.identifier);
    selectedProjects.push(project);
  }

  for (const identifier of REFERENCE_PROJECT_IDENTIFIERS) {
    if (selectedProjects.length >= 6) break;
    const matchingProject = activeProjects.find(
      (project) => project.identifier === identifier,
    );
    if (matchingProject && !includedIdentifiers.has(matchingProject.identifier)) {
      includedIdentifiers.add(matchingProject.identifier);
      selectedProjects.push(matchingProject);
    }
  }

  return selectedProjects.slice(0, 6);
}

function collectFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function ProjectSearchDialog() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalPinned, setIsModalPinned] = useState(false);
  const [queryText, setQueryText] = useState("");
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);

  const dialogReference = useRef<HTMLDivElement>(null);
  const searchInputReference = useRef<HTMLInputElement>(null);
  const resultElementReferences = useRef<Array<HTMLLIElement | null>>([]);
  const priorFocusedElementReference = useRef<HTMLElement | null>(null);
  const isOpenReference = useRef(false);
  const isModalPinnedReference = useRef(false);
  const queryTextReference = useRef("");

  const matchingProjects = useMemo(() => searchProjectsByQuery(queryText), [queryText]);
  const principleSummaries = useMemo(() => getAllPrincipleSummaries(), []);
  const referenceProjects = useMemo(() => selectReferenceProjects(), []);
  const trimmedQuery = queryText.trim();
  const activeOptionIdentifier =
    trimmedQuery && matchingProjects[selectedResultIndex]
      ? `project-search-option-${matchingProjects[selectedResultIndex].identifier}`
      : undefined;

  const closeSearchDialog = useCallback(() => {
    isModalPinnedReference.current = false;
    setIsModalPinned(false);
    setIsOpen(false);
  }, []);

  useEffect(() => {
    queryTextReference.current = queryText;
  }, [queryText]);

  useEffect(() => {
    isOpenReference.current = isOpen;
    window.dispatchEvent(
      new CustomEvent("project-search-dialog-state", { detail: { open: isOpen } }),
    );

    if (!isOpen) {
      isModalPinnedReference.current = false;
      if (priorFocusedElementReference.current) {
        priorFocusedElementReference.current.focus();
        priorFocusedElementReference.current = null;
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isModalPinned) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const constrainTabFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusableElements = collectFocusableElements(dialogReference.current);
      if (focusableElements.length === 0) return;
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", constrainTabFocus);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", constrainTabFocus);
    };
  }, [isOpen, isModalPinned]);

  useEffect(() => {
    if (!isOpen || !trimmedQuery) return;
    resultElementReferences.current[selectedResultIndex]?.scrollIntoView({ block: "nearest" });
  }, [isOpen, trimmedQuery, selectedResultIndex]);

  const openSelectedProject = useCallback(
    (project: Project) => {
      const targetUrl = `/projects/${project.identifier}`;
      closeSearchDialog();
      router.push(targetUrl);
    },
    [closeSearchDialog, router],
  );

  useEffect(() => {
    const handleOpenEvent = (event?: Event) => {
      const triggerSource = (
        event as CustomEvent<{ trigger?: string }> | undefined
      )?.detail?.trigger;

      if (triggerSource === "hover") {
        if (!isOpenReference.current) {
          isModalPinnedReference.current = false;
          setIsModalPinned(false);
          setQueryText("");
          setSelectedResultIndex(0);
          setIsOpen(true);
        }
        return;
      }

      if (
        triggerSource === "click" &&
        isOpenReference.current &&
        isModalPinnedReference.current
      ) {
        isModalPinnedReference.current = false;
        setIsModalPinned(false);
        setIsOpen(false);
        return;
      }

      if (!isOpenReference.current && document.activeElement instanceof HTMLElement) {
        priorFocusedElementReference.current = document.activeElement;
      }
      isModalPinnedReference.current = true;
      setIsModalPinned(true);
      setQueryText("");
      setSelectedResultIndex(0);
      setIsOpen(true);
      requestAnimationFrame(() =>
        searchInputReference.current?.focus({ preventScroll: true }),
      );
    };

    const handleCloseEvent = (event?: Event) => {
      const closeReason = (
        event as CustomEvent<{ reason?: string }> | undefined
      )?.detail?.reason;
      if (
        closeReason === "pointer-leave" &&
        (isModalPinnedReference.current || queryTextReference.current.trim().length > 0)
      ) {
        return;
      }
      isModalPinnedReference.current = false;
      setIsModalPinned(false);
      setIsOpen(false);
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpenReference.current) {
          isModalPinnedReference.current = false;
          setIsModalPinned(false);
          setIsOpen(false);
        } else {
          handleOpenEvent();
        }
      } else if (event.key === "Escape" && isOpenReference.current) {
        event.preventDefault();
        isModalPinnedReference.current = false;
        setIsModalPinned(false);
        setIsOpen(false);
      }
    };

    window.addEventListener("project-search-dialog-open", handleOpenEvent);
    window.addEventListener("project-search-dialog-close", handleCloseEvent);
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("project-search-dialog-open", handleOpenEvent);
      window.removeEventListener("project-search-dialog-close", handleCloseEvent);
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && trimmedQuery && matchingProjects.length > 0) {
      event.preventDefault();
      setSelectedResultIndex(
        (currentIndex) => (currentIndex + 1) % matchingProjects.length,
      );
    } else if (event.key === "ArrowUp" && trimmedQuery && matchingProjects.length > 0) {
      event.preventDefault();
      setSelectedResultIndex(
        (currentIndex) =>
          (currentIndex - 1 + matchingProjects.length) % matchingProjects.length,
      );
    } else if (
      event.key === "Enter" &&
      trimmedQuery &&
      matchingProjects[selectedResultIndex]
    ) {
      event.preventDefault();
      openSelectedProject(matchingProjects[selectedResultIndex]);
    }
  };

  const statusAnnouncement = !trimmedQuery
    ? ""
    : matchingProjects.length === 0
      ? "0 matching projects"
      : `${matchingProjects.length} matching ${matchingProjects.length === 1 ? "project" : "projects"}`;

  return (
    <>
      <div
        className={`search-dialog-backdrop ${isOpen ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={closeSearchDialog}
      />
      <div
        id="project-search-dialog"
        ref={dialogReference}
        role="dialog"
        aria-modal={isModalPinned}
        aria-label="Search Archangel Laboratories projects"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`search-dialog ${isOpen ? "is-open" : ""} ${trimmedQuery ? "has-query" : ""}`}
        onMouseEnter={() =>
          window.dispatchEvent(new Event("project-search-dialog-pointer-enter"))
        }
        onMouseLeave={(event) => {
          const destinationElement = event.relatedTarget;
          if (destinationElement instanceof Element && destinationElement.closest(".site-header")) {
            return;
          }
          window.dispatchEvent(new Event("project-search-dialog-pointer-leave"));
        }}
      >
        <div className="search-dialog-content">
          <div className="search-dialog-input-container">
            <span className="search-dialog-icon" aria-hidden="true">
              <MagnifyingGlassIcon size="1.25rem" />
            </span>
            <input
              ref={searchInputReference}
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={Boolean(trimmedQuery && matchingProjects.length > 0)}
              aria-controls="project-search-listbox"
              aria-activedescendant={activeOptionIdentifier}
              placeholder="Search projects, organizations, or principles"
              value={queryText}
              onFocus={() => {
                isModalPinnedReference.current = true;
                setIsModalPinned(true);
              }}
              onChange={(event) => {
                const nextValue = event.target.value;
                if (nextValue.trim().length > 0) {
                  isModalPinnedReference.current = true;
                  setIsModalPinned(true);
                }
                setQueryText(nextValue);
                setSelectedResultIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              className="search-dialog-input"
              aria-label="Search projects"
              autoComplete="off"
            />
            {queryText.length > 0 && (
              <button
                type="button"
                className="search-dialog-clear-button"
                aria-label="Clear search query"
                onClick={() => {
                  setQueryText("");
                  setSelectedResultIndex(0);
                  searchInputReference.current?.focus();
                }}
              >
                <CrossMarkCircleFilledIcon size="1.2rem" />
              </button>
            )}
          </div>

          <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
            {statusAnnouncement}
          </div>

          <div className="search-dialog-results">
            {!trimmedQuery && principleSummaries.length > 0 && (
              <div className="search-dialog-principles">
                <p>Filter by Principle</p>
                <div
                  className="search-dialog-principles-track"
                  role="region"
                  aria-label="Principles"
                >
                  {principleSummaries.map((summary) => (
                    <Link
                      key={summary.identifier}
                      href={`/principles/${summary.identifier}`}
                      onClick={closeSearchDialog}
                      className="principle-badge principle-badge-link search-dialog-principle-badge"
                      style={computePrincipleBadgeVariables(summary.name, summary.colorHex)}
                    >
                      <span>{formatPrincipleTitle(summary.name)}</span>
                      <span className="search-dialog-principle-count">
                        {summary.projectCount}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div
              className={
                trimmedQuery
                  ? "search-dialog-matching-list"
                  : "search-dialog-reference-links"
              }
            >
              <p>
                {trimmedQuery
                  ? `Matching Specifications (${matchingProjects.length})`
                  : "Reference Specifications"}
              </p>
              {!trimmedQuery ? (
                <div className="search-dialog-reference-grid">
                  {referenceProjects.map((project) => (
                    <Link
                      key={project.identifier}
                      href={`/projects/${project.identifier}`}
                      onClick={closeSearchDialog}
                    >
                      <span className="site-navigation-project-code">
                        {getProjectCatalogCode(project)}
                      </span>
                      <span>{project.name}</span>
                      <ArrowRightIcon size="0.85rem" className="inline-icon" />
                    </Link>
                  ))}
                </div>
              ) : matchingProjects.length > 0 ? (
                <ul
                  id="project-search-listbox"
                  role="listbox"
                  aria-label="Matching projects"
                >
                  {matchingProjects.map((project, resultIndex) => {
                    const statusTone = getOperationalStatusTone(project.operationalStatus);
                    return (
                      <li
                        key={project.identifier}
                        id={`project-search-option-${project.identifier}`}
                        ref={(listItemElement) => {
                          resultElementReferences.current[resultIndex] = listItemElement;
                        }}
                        role="option"
                        aria-selected={resultIndex === selectedResultIndex}
                        className={`search-dialog-result-item ${resultIndex === selectedResultIndex ? "is-selected" : ""}`}
                        onClick={() => openSelectedProject(project)}
                        onMouseEnter={() => setSelectedResultIndex(resultIndex)}
                      >
                        <span className="site-navigation-project-code">
                          {getProjectCatalogCode(project)}
                        </span>
                        <span className="search-dialog-result-primary">
                          <span>{project.name}</span>
                        </span>
                        <span className="search-dialog-result-metadata">
                          <span
                            className="status-indicator"
                            data-status-tone={statusTone}
                          >
                            {formatOperationalStatus(project.operationalStatus)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="search-dialog-empty-state">
                  Zero projects match the current query.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
