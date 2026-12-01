"use client";

import Link from "next/link";
import type { Project } from "@/app/data/project_catalog";

type ProjectSummaryCardProperties = {
  project: Project;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  [attributeName: `data-${string}`]: string | undefined;
};

export function ProjectSummaryCard({
  project,
  children,
  className,
  style,
  ...dataAttributes
}: ProjectSummaryCardProperties) {
  return (
    <div className={className} style={style} {...dataAttributes}>
      <Link
        href={`/projects/${project.identifier}`}
        className="card-overlay-link"
        aria-label={project.name}
      />
      {children}
    </div>
  );
}
