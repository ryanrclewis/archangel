"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArchangelMarkIcon,
  ArchiveCategoryIcon,
  ArrowRightIcon,
  CategorySchematicIcon,
  ChevronRightIcon,
  CrossMarkIcon,
  MagnifyingGlassIcon,
  ThreeHorizontalLinesIcon,
} from "@/app/components/InterfaceIcons";
import {
  CATEGORY_SEQUENCE_CODES,
  getProjectCatalogCode,
  projects,
  type ProjectCategory,
} from "@/app/data/project_catalog";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";

const NAVIGATION_CATEGORIES: Array<{
  category: ProjectCategory;
  label: string;
  sequenceCode: string;
}> = [
  { category: "custom", label: "Custom", sequenceCode: CATEGORY_SEQUENCE_CODES.custom },
  {
    category: "government",
    label: "Government",
    sequenceCode: CATEGORY_SEQUENCE_CODES.government,
  },
  {
    category: "industry",
    label: "Industry",
    sequenceCode: CATEGORY_SEQUENCE_CODES.industry,
  },
  {
    category: "research",
    label: "Research",
    sequenceCode: CATEGORY_SEQUENCE_CODES.research,
  },
];

const PANEL_DISMISS_DELAY_MS = 180;

function collectFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

function subscribeStaticStore(): () => void {
  return () => {};
}

function detectAppleOperatingSystem(): boolean {
  if (typeof navigator === "undefined") return true;
  const reportedPlatform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
      ?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /(Mac|iPhone|iPad|iPod)/i.test(reportedPlatform);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [expandedDrawerCategory, setExpandedDrawerCategory] =
    useState<ProjectCategory | null>(null);
  const [openCategory, setOpenCategory] = useState<ProjectCategory | null>(null);
  const [displayedCategory, setDisplayedCategory] = useState<ProjectCategory | null>(null);
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  const [isWindowScrolled, setIsWindowScrolled] = useState(false);
  const isAppleOperatingSystem = useSyncExternalStore(
    subscribeStaticStore,
    detectAppleOperatingSystem,
    () => true,
  );

  const dismissTimerReference = useRef<number | null>(null);
  const mobileDrawerReference = useRef<HTMLDivElement>(null);
  const drawerCloseButtonReference = useRef<HTMLButtonElement>(null);
  const drawerOpenButtonReference = useRef<HTMLButtonElement>(null);
  const wasMobileDrawerOpenReference = useRef(false);

  const cancelDismissTimer = useCallback(() => {
    if (dismissTimerReference.current !== null) {
      window.clearTimeout(dismissTimerReference.current);
      dismissTimerReference.current = null;
    }
  }, []);

  const openCategoryPanel = useCallback(
    (category: ProjectCategory) => {
      cancelDismissTimer();
      window.dispatchEvent(
        new CustomEvent("project-search-dialog-close", {
          detail: { reason: "navigation-switch" },
        }),
      );
      setOpenCategory(category);
      setDisplayedCategory(category);
    },
    [cancelDismissTimer],
  );

  const closeCategoryPanel = useCallback(() => {
    cancelDismissTimer();
    setOpenCategory(null);
  }, [cancelDismissTimer]);

  const schedulePanelDismissal = useCallback(() => {
    cancelDismissTimer();
    dismissTimerReference.current = window.setTimeout(() => {
      dismissTimerReference.current = null;
      setOpenCategory(null);
      window.dispatchEvent(
        new CustomEvent("project-search-dialog-close", {
          detail: { reason: "pointer-leave" },
        }),
      );
    }, PANEL_DISMISS_DELAY_MS);
  }, [cancelDismissTimer]);

  const openSearchDialogFromHover = useCallback(() => {
    cancelDismissTimer();
    setOpenCategory(null);
    window.dispatchEvent(
      new CustomEvent("project-search-dialog-open", { detail: { trigger: "hover" } }),
    );
  }, [cancelDismissTimer]);

  const openSearchDialogFromClick = useCallback(() => {
    cancelDismissTimer();
    setOpenCategory(null);
    window.dispatchEvent(
      new CustomEvent("project-search-dialog-open", { detail: { trigger: "click" } }),
    );
  }, [cancelDismissTimer]);

  useEffect(() => {
    const updateScrollState = () => {
      setIsWindowScrolled(window.scrollY > 4);
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileDrawerOpen(false);
        setOpenCategory(null);
      }
    };

    const handleSearchDialogState = (event: Event) => {
      const eventDetail = (event as CustomEvent<{ open?: boolean }>).detail;
      const dialogOpen = Boolean(eventDetail?.open);
      setIsSearchDialogOpen(dialogOpen);
      if (dialogOpen) {
        setOpenCategory(null);
        setIsMobileDrawerOpen(false);
      }
    };

    const handleDialogPointerEnter = () => cancelDismissTimer();
    const handleDialogPointerLeave = () => schedulePanelDismissal();

    window.addEventListener("keydown", handleEscapeKey);
    window.addEventListener("project-search-dialog-state", handleSearchDialogState);
    window.addEventListener("project-search-dialog-pointer-enter", handleDialogPointerEnter);
    window.addEventListener("project-search-dialog-pointer-leave", handleDialogPointerLeave);

    return () => {
      cancelDismissTimer();
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("keydown", handleEscapeKey);
      window.removeEventListener("project-search-dialog-state", handleSearchDialogState);
      window.removeEventListener(
        "project-search-dialog-pointer-enter",
        handleDialogPointerEnter,
      );
      window.removeEventListener(
        "project-search-dialog-pointer-leave",
        handleDialogPointerLeave,
      );
    };
  }, [cancelDismissTimer, schedulePanelDismissal]);

  useEffect(() => {
    if (isMobileDrawerOpen) {
      wasMobileDrawerOpenReference.current = true;
      const previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => drawerCloseButtonReference.current?.focus());

      const constrainTabFocus = (event: KeyboardEvent) => {
        if (event.key !== "Tab") return;
        const focusableElements = collectFocusableElements(mobileDrawerReference.current);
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
    }

    if (wasMobileDrawerOpenReference.current) {
      wasMobileDrawerOpenReference.current = false;
      drawerOpenButtonReference.current?.focus();
    }
  }, [isMobileDrawerOpen]);

  const isHeaderOverlayOpen = Boolean(openCategory || isSearchDialogOpen);
  const displayedCategoryMeta = NAVIGATION_CATEGORIES.find(
    (entry) => entry.category === displayedCategory,
  );
  const displayedCategoryProjects = displayedCategory
    ? projects.filter(
        (project) => project.category === displayedCategory && !project.archived,
      )
    : [];

  const shortcutNotation = isAppleOperatingSystem ? "⌘K" : "Ctrl K";
  const shortcutSpokenLabel = isAppleOperatingSystem ? "Command K" : "Control K";

  return (
    <>
      <header
        className={`site-header ${isWindowScrolled ? "is-scrolled" : ""} ${isHeaderOverlayOpen ? "is-overlay-open" : ""}`.trim()}
        aria-label="Site header"
        onMouseEnter={cancelDismissTimer}
        onMouseLeave={(event) => {
          const destinationElement = event.relatedTarget;
          if (
            destinationElement instanceof Element &&
            (destinationElement.closest(".search-dialog") ||
              destinationElement.closest(".site-navigation-panel"))
          ) {
            return;
          }
          schedulePanelDismissal();
        }}
      >
        <Link className="site-identity" href="/" onClick={closeCategoryPanel}>
          <span className="site-identity-mark" aria-hidden="true">
            <ArchangelMarkIcon size="1.75rem" />
          </span>
          <span>Archangel Laboratories</span>
        </Link>

        <button
          ref={drawerOpenButtonReference}
          type="button"
          className="navigation-menu-button"
          aria-label="Open navigation menu"
          aria-controls="mobile-navigation-drawer"
          aria-expanded={isMobileDrawerOpen}
          onClick={() => setIsMobileDrawerOpen(true)}
        >
          <ThreeHorizontalLinesIcon size="1.25rem" />
        </button>

        <nav
          className={`site-navigation ${isHeaderOverlayOpen ? "has-active-item" : ""}`}
          aria-label="Primary navigation"
        >
          {NAVIGATION_CATEGORIES.map(({ category, label, sequenceCode }) => {
            const isCurrentRoute = pathname === `/categories/${category}`;
            return (
              <div
                className={`site-navigation-item ${openCategory === category ? "is-open" : ""}`}
                key={category}
                onMouseEnter={() => openCategoryPanel(category)}
              >
                <Link
                  href={`/categories/${category}`}
                  aria-current={isCurrentRoute ? "page" : undefined}
                  aria-expanded={openCategory === category}
                  onClick={closeCategoryPanel}
                >
                  <span className="navigation-code" aria-hidden="true">
                    {sequenceCode}
                  </span>
                  <span className="navigation-label">{label}</span>
                </Link>
              </div>
            );
          })}
          <div className="site-navigation-item">
            <Link
              href="/archive"
              aria-current={pathname === "/archive" ? "page" : undefined}
              onClick={closeCategoryPanel}
              onMouseEnter={closeCategoryPanel}
            >
              <span className="navigation-label">Archive</span>
            </Link>
          </div>
          <button
            type="button"
            className={`search-dialog-trigger ${isSearchDialogOpen ? "is-open" : ""}`}
            onClick={openSearchDialogFromClick}
            onMouseEnter={openSearchDialogFromHover}
            aria-label={`Search projects (${shortcutSpokenLabel})`}
            aria-expanded={isSearchDialogOpen}
            aria-controls="project-search-dialog"
            title={`Search projects (${shortcutNotation})`}
          >
            <MagnifyingGlassIcon size="0.95rem" />
            <span className="navigation-label">Search</span>
            <kbd className="keyboard-shortcut-indicator" aria-hidden="true">
              {shortcutNotation}
            </kbd>
          </button>
        </nav>
      </header>

      <div
        className={`site-navigation-backdrop ${openCategory ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={closeCategoryPanel}
      />

      <div
        className={`site-navigation-panel ${openCategory ? "is-open" : ""}`}
        aria-hidden={!openCategory}
        inert={!openCategory}
        onMouseEnter={cancelDismissTimer}
        onMouseLeave={(event) => {
          const destinationElement = event.relatedTarget;
          if (destinationElement instanceof Element && destinationElement.closest(".site-header")) {
            return;
          }
          schedulePanelDismissal();
        }}
      >
        <div className="site-navigation-panel-content">
          {displayedCategoryMeta && (
            <div className="site-navigation-panel-header">
              <span>
                CAT. {displayedCategoryMeta.sequenceCode} — {displayedCategoryMeta.label} (
                {displayedCategoryProjects.length} active)
              </span>
              <Link
                href={`/categories/${displayedCategoryMeta.category}`}
                onClick={closeCategoryPanel}
              >
                <span>Open category catalog</span>
                <ArrowRightIcon size="0.9em" />
              </Link>
            </div>
          )}
          <div
            className={`site-navigation-project-list ${displayedCategoryProjects.length > 5 ? "is-multi-column" : ""}`}
          >
            {displayedCategoryProjects.map((project) => (
              <Link
                key={project.identifier}
                href={`/projects/${project.identifier}`}
                onClick={closeCategoryPanel}
              >
                <span className="site-navigation-project-code">
                  {getProjectCatalogCode(project)}
                </span>
                <span>{project.name}</span>
                <span className="site-navigation-project-type">
                  {formatUppercasePreservingTrademarks(project.systemType)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`drawer-backdrop ${isMobileDrawerOpen ? "is-open" : ""}`}
        onClick={() => setIsMobileDrawerOpen(false)}
        aria-hidden="true"
      />
      <div
        id="mobile-navigation-drawer"
        ref={mobileDrawerReference}
        className={`mobile-navigation-drawer ${isMobileDrawerOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        aria-hidden={!isMobileDrawerOpen}
        inert={!isMobileDrawerOpen}
      >
        <div className="drawer-content">
          <div className="drawer-header">
            <span className="drawer-title">Index Navigation</span>
            <button
              ref={drawerCloseButtonReference}
              type="button"
              className="drawer-close-button"
              aria-label="Close navigation menu"
              onClick={() => setIsMobileDrawerOpen(false)}
            >
              <CrossMarkIcon size="1.05rem" />
            </button>
          </div>

          <nav className="drawer-navigation" aria-label="Mobile navigation">
            {NAVIGATION_CATEGORIES.map(({ category, label, sequenceCode }) => {
              const categoryProjects = projects.filter(
                (project) => project.category === category && !project.archived,
              );
              const isExpanded = expandedDrawerCategory === category;
              const isCurrentRoute = pathname === `/categories/${category}`;
              return (
                <div className="drawer-navigation-group" key={category}>
                  <div className="drawer-navigation-row">
                    <Link
                      href={`/categories/${category}`}
                      aria-current={isCurrentRoute ? "page" : undefined}
                      onClick={() => setIsMobileDrawerOpen(false)}
                    >
                      <CategorySchematicIcon category={category} size="1rem" />
                      <span className="navigation-code" aria-hidden="true">
                        {sequenceCode}
                      </span>
                      <span>{label}</span>
                    </Link>
                    {categoryProjects.length > 0 && (
                      <button
                        type="button"
                        className="drawer-expand-button"
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? "Collapse" : "Expand"} ${label} projects`}
                        onClick={() =>
                          setExpandedDrawerCategory(isExpanded ? null : category)
                        }
                      >
                        <ChevronRightIcon size="1rem" />
                      </button>
                    )}
                  </div>
                  {isExpanded && categoryProjects.length > 0 && (
                    <div className="drawer-sublist">
                      {categoryProjects.map((project) => (
                        <Link
                          key={project.identifier}
                          href={`/projects/${project.identifier}`}
                          onClick={() => setIsMobileDrawerOpen(false)}
                        >
                          <span className="navigation-code">
                            {getProjectCatalogCode(project)}
                          </span>
                          <span>{project.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="drawer-navigation-group">
              <div className="drawer-navigation-row">
                <Link
                  href="/archive"
                  aria-current={pathname === "/archive" ? "page" : undefined}
                  onClick={() => setIsMobileDrawerOpen(false)}
                >
                  <ArchiveCategoryIcon size="1rem" />
                  <span>Archive</span>
                </Link>
              </div>
            </div>

            <button
              type="button"
              className="drawer-action-button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                window.dispatchEvent(
                  new CustomEvent("project-search-dialog-open", {
                    detail: { trigger: "click" },
                  }),
                );
              }}
            >
              <MagnifyingGlassIcon size="1rem" />
              <span>Search Catalog</span>
            </button>
          </nav>
        </div>
      </div>
    </>
  );
}
