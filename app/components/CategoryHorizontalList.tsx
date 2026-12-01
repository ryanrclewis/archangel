"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/app/components/InterfaceIcons";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import type { Project } from "@/app/data/project_catalog";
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
        <h2 id="category-gallery-heading">Cataloged Projects</h2>
        <div className="category-gallery-controls">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canScrollBackward}
            aria-label="Scroll to previous projects"
          >
            <ChevronLeftIcon size="1.15rem" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canScrollForward}
            aria-label="Scroll to next projects"
          >
            <ChevronRightIcon size="1.15rem" />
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
                aria-label={`${project.name} — View project`}
              />
              <div
                className="category-project-artwork"
                data-tone={project.organizations?.[0]?.accentTone ?? "muted"}
              >
                <div className="category-project-artwork-footer">
                  {project.symbol && (
                    <span className="category-project-symbol" aria-hidden="true">
                      {project.symbol}
                    </span>
                  )}
                </div>
              </div>
              <div className="category-project-metadata">
                <span>{formatUppercasePreservingTrademarks(project.systemType)}</span>
              </div>
              <h3>{project.name}</h3>
              <p>{project.summary || project.description}</p>
              <ProjectPrincipleList
                principles={project.principles ?? []}
                className="category-project-principles"
                ariaLabel={`${project.name} principles`}
              />
              <span className="category-project-action" aria-hidden="true">
                View project
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
