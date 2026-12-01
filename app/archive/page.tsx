import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbNavigation } from "@/app/components/BreadcrumbNavigation";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import { ProjectSummaryCard } from "@/app/components/ProjectSummaryCard";
import { getArchivedProjects, type Project } from "@/app/data/project_catalog";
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
          <div className="archive-list">
            {archivedProjects.map((project) => {
              const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
              return (
                <ProjectSummaryCard
                  key={project.identifier}
                  project={project}
                  className="archive-row"
                  data-tone={accentTone}
                  style={computeRowHoverStyle(project)}
                >
                  <div className="archive-row-content">
                    <span className="archive-project-name">{project.name}</span>
                    <ProjectPrincipleList
                      principles={project.principles ?? []}
                      className="archive-row-principles"
                      ariaLabel={`${project.name} principles`}
                    />
                  </div>
                  <span className="archive-system-type">
                    {formatUppercasePreservingTrademarks(project.systemType)}
                  </span>
                </ProjectSummaryCard>
              );
            })}
          </div>
        )}
      </section>
    </PageLayout>
  );
}
