"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ChevronRightIcon,
  CrossMarkIcon,
  MagnifyingGlassIcon,
  ThreeHorizontalLinesIcon,
} from "@/app/components/InterfaceIcons";
import { projects, type ProjectCategory } from "@/app/data/project_catalog";

const NAVIGATION_CATEGORIES: Array<{
  category: ProjectCategory;
  label: string;
  symbol: string;
}> = [
  { category: "custom", label: "Custom", symbol: "🧵" },
  { category: "government", label: "Government", symbol: "🏛️" },
  { category: "industry", label: "Industry", symbol: "🏭" },
  { category: "research", label: "Research", symbol: "📚" },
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
          <Image src="/icon.svg" alt="" width={32} height={32} priority />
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
          <ThreeHorizontalLinesIcon size="1.35rem" />
        </button>

        <nav
          className={`site-navigation ${isHeaderOverlayOpen ? "has-active-item" : ""}`}
          aria-label="Primary navigation"
        >
          {NAVIGATION_CATEGORIES.map(({ category, label, symbol }) => {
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
                  <span className="navigation-symbol" aria-hidden="true">
                    {symbol}
                  </span>
                  <span className="navigation-label">{label}</span>
                </Link>
              </div>
            );
          })}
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
            <span className="navigation-symbol" aria-hidden="true">
              🔍
            </span>
            <span className="navigation-label">Search</span>
            <kbd className="keyboard-shortcut-indicator" aria-hidden="true">
              {shortcutNotation}
            </kbd>
          </button>
        </nav>
      </header>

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
        {displayedCategory && (
          <div className="site-navigation-panel-content">
            <div
              className={`site-navigation-project-list ${
                displayedCategoryProjects.length > 5 ? "is-multi-column" : ""
              }`}
            >
              {displayedCategoryProjects.map((project) => (
                <Link
                  href={`/projects/${project.identifier}`}
                  key={project.identifier}
                  onClick={closeCategoryPanel}
                >
                  {project.symbol && (
                    <span className="site-navigation-project-symbol" aria-hidden="true">
                      {project.symbol}
                    </span>
                  )}
                  <span>{project.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        id="mobile-navigation-drawer"
        ref={mobileDrawerReference}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!isMobileDrawerOpen}
        inert={!isMobileDrawerOpen}
        className={`mobile-navigation-drawer ${isMobileDrawerOpen ? "is-open" : ""}`}
      >
        <div className="drawer-content">
          <div className="drawer-header">
            <span className="drawer-title">Navigation</span>
            <button
              ref={drawerCloseButtonReference}
              type="button"
              className="drawer-close-button"
              aria-label="Close navigation menu"
              onClick={() => setIsMobileDrawerOpen(false)}
            >
              <CrossMarkIcon size="1.25rem" />
            </button>
          </div>
          <nav className="drawer-navigation" aria-label="Mobile navigation">
            {NAVIGATION_CATEGORIES.map(({ category, label, symbol }) => {
              const isCurrentRoute = pathname === `/categories/${category}`;
              const isSublistExpanded = expandedDrawerCategory === category;
              const categoryProjects = projects.filter(
                (project) => project.category === category && !project.archived,
              );
              return (
                <div className="drawer-navigation-group" key={category}>
                  <div className="drawer-navigation-row">
                    <Link
                      href={`/categories/${category}`}
                      aria-current={isCurrentRoute ? "page" : undefined}
                      onClick={() => setIsMobileDrawerOpen(false)}
                    >
                      <span aria-hidden="true">{symbol}</span>
                      <span>{label}</span>
                    </Link>
                    {categoryProjects.length > 0 && (
                      <button
                        type="button"
                        className="drawer-expand-button"
                        aria-expanded={isSublistExpanded}
                        aria-label={`${isSublistExpanded ? "Collapse" : "Expand"} ${label} projects`}
                        onClick={() =>
                          setExpandedDrawerCategory((previousCategory) =>
                            previousCategory === category ? null : category,
                          )
                        }
                      >
                        <ChevronRightIcon size="1.05rem" />
                      </button>
                    )}
                  </div>
                  {isSublistExpanded && categoryProjects.length > 0 && (
                    <div className="drawer-sublist">
                      {categoryProjects.map((project) => (
                        <Link
                          key={project.identifier}
                          href={`/projects/${project.identifier}`}
                          onClick={() => setIsMobileDrawerOpen(false)}
                        >
                          {project.symbol && <span aria-hidden="true">{project.symbol}</span>}
                          <span>{project.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              className="drawer-action-button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                openSearchDialogFromClick();
              }}
            >
              <MagnifyingGlassIcon size="1.05rem" className="inline-icon" />
              <span>Search projects</span>
            </button>
          </nav>
        </div>
      </div>

      <div
        className={`drawer-backdrop ${isMobileDrawerOpen ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={() => setIsMobileDrawerOpen(false)}
      />

      <div
        className={`site-navigation-backdrop ${openCategory ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={closeCategoryPanel}
      />
    </>
  );
}
