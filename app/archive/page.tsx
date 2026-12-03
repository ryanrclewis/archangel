import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbNavigation } from "@/app/components/BreadcrumbNavigation";
import { ArchiveCategoryIcon, ArrowRightIcon } from "@/app/components/InterfaceIcons";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import { ProjectSummaryCard } from "@/app/components/ProjectSummaryCard";
import {
  formatOperationalStatus,
  getArchivedProjects,
  getOperationalStatusTone,
  getProjectCatalogCode,
  type Project,
} from "@/app/data/project_catalog";
import { computePrincipleHoverVariables } from "@/app/utilities/principle_color_computation";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";

export const metadata: Metadata = {
  title: "Project Archive | Archangel Laboratories",
  description:
    "Archived projects, superseded system versions, and completed studies retained for reference by Archangel Laboratories.",
};

function computeRowHoverStyle(project: Project): React.CSSProperties {
  const primaryPrinciple = project.principles?.[0];
  return primaryPrinciple?.name
    ? computePrincipleHoverVariables(primaryPrinciple.name, primaryPrinciple.colorHex)
    : {};
}

export default function ArchivePage() {
  const archivedProjects = getArchivedProjects();

  return (
    <PageLayout>
      <section className="archive-section" aria-labelledby="archive-page-heading">
        <div className="section-heading">
          <BreadcrumbNavigation
            entries={[
              { label: "Index", url: "/" },
              { label: "Project Archive" },
            ]}
          />
          <span className="section-code-prefix">
            <ArchiveCategoryIcon size="0.95rem" />
            <span>
              ARCHIVE INDEX // {String(archivedProjects.length).padStart(2, "0")} RECORDS
            </span>
          </span>
          <h1 id="archive-page-heading">Project Archive</h1>
          <p className="introductory-paragraph">
            Archived projects, superseded system versions, and completed studies retained
            for reference. Archived records remain indexed in the search dialog (
            <kbd className="keyboard-shortcut-indicator">⌘K</kbd> /{" "}
            <kbd className="keyboard-shortcut-indicator">Ctrl K</kbd>).
          </p>
        </div>

        {archivedProjects.length === 0 ? (
          <div className="archive-empty-state">
            <p>
              The project archive contains zero records. All published projects are listed
              on the index page.
            </p>
            <Link href="/" className="button-secondary">
              Return to index
            </Link>
          </div>
        ) : (
          <div className="catalog-directory">
            <div className="catalog-directory-header" aria-hidden="true">
              <span>ID</span>
              <span>System Specification</span>
              <span>Classification / Release</span>
              <span>Principles</span>
              <span>Status</span>
            </div>
            {archivedProjects.map((project) => {
              const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
              const catalogCode = getProjectCatalogCode(project);
              const statusTone = getOperationalStatusTone(project.operationalStatus);

              return (
                <ProjectSummaryCard
                  key={project.identifier}
                  project={project}
                  className="catalog-directory-row"
                  data-tone={accentTone}
                  style={computeRowHoverStyle(project)}
                >
                  <span className="catalog-directory-code">{catalogCode}</span>

                  <div className="catalog-directory-primary">
                    <div className="catalog-directory-title-line">
                      <span className="catalog-directory-title">{project.name}</span>
                    </div>
                    <p className="catalog-directory-summary">
                      {project.summary || project.description}
                    </p>
                  </div>

                  <div className="catalog-directory-classification">
                    <span>{formatUppercasePreservingTrademarks(project.systemType)}</span>
                    {project.releaseDate?.trim() && (
                      <span className="catalog-directory-date">
                        {formatUppercasePreservingTrademarks(project.releaseDate.trim())}
                      </span>
                    )}
                  </div>

                  <div className="catalog-directory-principles">
                    <ProjectPrincipleList
                      principles={(project.principles ?? []).slice(0, 2)}
                      ariaLabel={`${project.name} principles`}
                    />
                  </div>

                  <div className="catalog-directory-status">
                    <span className="status-indicator" data-status-tone={statusTone}>
                      {formatOperationalStatus(project.operationalStatus)}
                    </span>
                    <span className="catalog-directory-arrow" aria-hidden="true">
                      <ArrowRightIcon size="0.9rem" />
                    </span>
                  </div>
                </ProjectSummaryCard>
              );
            })}
          </div>
        )}
      </section>
    </PageLayout>
  );
}
