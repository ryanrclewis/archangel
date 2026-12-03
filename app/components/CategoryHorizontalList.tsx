"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/app/components/InterfaceIcons";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import {
  formatOperationalStatus,
  getOperationalStatusTone,
  getProjectCatalogCode,
  type Project,
} from "@/app/data/project_catalog";
import { computePrincipleHoverVariables } from "@/app/utilities/principle_color_computation";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";

type CategoryHorizontalListProperties = {
  projects: Project[];
};

export function CategoryHorizontalList({ projects }: CategoryHorizontalListProperties) {
  const scrollContainerReference = useRef<HTMLDivElement>(null);
  const [canScrollBackward, setCanScrollBackward] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(true);

  const updateScrollBoundaries = useCallback(() => {
    const containerElement = scrollContainerReference.current;
    if (!containerElement) return;
    const maximumScrollOffset = containerElement.scrollWidth - containerElement.clientWidth;
    setCanScrollBackward(containerElement.scrollLeft > 4);
    setCanScrollForward(maximumScrollOffset - containerElement.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const containerElement = scrollContainerReference.current;
    if (!containerElement) return;
    updateScrollBoundaries();
    containerElement.addEventListener("scroll", updateScrollBoundaries, { passive: true });
    window.addEventListener("resize", updateScrollBoundaries);
    return () => {
      containerElement.removeEventListener("scroll", updateScrollBoundaries);
      window.removeEventListener("resize", updateScrollBoundaries);
    };
  }, [updateScrollBoundaries, projects.length]);

  const scrollByDirection = (direction: -1 | 1) => {
    const containerElement = scrollContainerReference.current;
    if (!containerElement) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    containerElement.scrollBy({
      left: direction * Math.min(containerElement.clientWidth * 0.78, 440),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section className="category-gallery-section" aria-labelledby="category-gallery-heading">
      <div className="category-gallery-heading">
        <div>
          <span className="section-code-prefix">
            CATALOGED SPECIFICATIONS ({String(projects.length).padStart(2, "0")})
          </span>
          <h2 id="category-gallery-heading">Cataloged Projects</h2>
        </div>
        <div className="category-gallery-controls">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canScrollBackward}
            aria-label="Scroll to previous projects"
          >
            <ChevronLeftIcon size="1.05rem" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canScrollForward}
            aria-label="Scroll to next projects"
          >
            <ChevronRightIcon size="1.05rem" />
          </button>
        </div>
      </div>

      <div
        className="category-horizontal-list"
        ref={scrollContainerReference}
        role="region"
        tabIndex={0}
        aria-label="Category projects"
      >
        {projects.map((project) => {
          const primaryPrinciple = project.principles?.[0];
          const hoverVariables = primaryPrinciple?.name
            ? computePrincipleHoverVariables(primaryPrinciple.name, primaryPrinciple.colorHex)
            : undefined;
          const catalogCode = getProjectCatalogCode(project);
          const statusTone = getOperationalStatusTone(project.operationalStatus);
          const hasCaseStudy = Boolean(project.caseStudy?.trim());

          return (
            <article
              className="category-project-card"
              key={project.identifier}
              data-project={project.identifier}
              style={hoverVariables}
            >
              <Link
                href={`/projects/${project.identifier}`}
                className="card-overlay-link"
                aria-label={`${project.name} — Open specification`}
              />
              <div className="category-project-schematic-strip">
                <span className="catalog-serial-code">{catalogCode}</span>
                <span className="status-indicator" data-status-tone={statusTone}>
                  {formatOperationalStatus(project.operationalStatus)}
                </span>
              </div>
              <div className="category-project-metadata">
                <span>{formatUppercasePreservingTrademarks(project.systemType)}</span>
                {project.releaseDate?.trim() ? (
                  <span>
                    {formatUppercasePreservingTrademarks(project.releaseDate.trim())}
                  </span>
                ) : hasCaseStudy ? (
                  <span className="case-study-indicator">Case Study</span>
                ) : null}
              </div>
              <h3>{project.name}</h3>
              <p>{project.summary || project.description}</p>
              <ProjectPrincipleList
                principles={project.principles ?? []}
                className="category-project-principles"
                ariaLabel={`${project.name} principles`}
              />
              <span className="category-project-action" aria-hidden="true">
                <span>Open specification</span>
                <ArrowRightIcon size="0.9em" />
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
