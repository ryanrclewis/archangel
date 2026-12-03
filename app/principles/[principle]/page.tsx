import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbNavigation } from "@/app/components/BreadcrumbNavigation";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/app/components/InterfaceIcons";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import { ProjectSummaryCard } from "@/app/components/ProjectSummaryCard";
import { getPrincipleCitation } from "@/app/data/principle_citations";
import {
  formatOperationalStatus,
  formatPrincipleTitle,
  getAllPrincipleSummaries,
  getOperationalStatusTone,
  getPrincipleSummaryByIdentifier,
  getProjectCatalogCode,
  getProjectsByPrincipleIdentifier,
  type Project,
} from "@/app/data/project_catalog";
import {
  computePrincipleBadgeVariables,
  computePrincipleHoverVariables,
} from "@/app/utilities/principle_color_computation";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";
import "./principle_styles.css";

type PrincipleRouteProperties = {
  params: Promise<{ principle: string }>;
};

export function generateStaticParams() {
  return getAllPrincipleSummaries().map((summary) => ({
    principle: summary.identifier,
  }));
}

export async function generateMetadata({
  params,
}: PrincipleRouteProperties): Promise<Metadata> {
  const { principle: principleIdentifier } = await params;
  const summary = getPrincipleSummaryByIdentifier(principleIdentifier);
  if (!summary) {
    return { title: "Principle Not Found | Archangel Laboratories" };
  }

  const formattedTitle = formatPrincipleTitle(summary.name);
  const citation = getPrincipleCitation(summary.identifier);
  return {
    title: `${formattedTitle} | Archangel Laboratories`,
    description:
      citation?.description ??
      `Projects associated with ${summary.name} in the Archangel Laboratories catalog.`,
  };
}

function computeCardHoverStyle(project: Project): React.CSSProperties {
  const primaryPrinciple = project.principles?.[0];
  return primaryPrinciple?.name
    ? computePrincipleHoverVariables(primaryPrinciple.name, primaryPrinciple.colorHex)
    : {};
}

export default async function PrinciplePage({ params }: PrincipleRouteProperties) {
  const { principle: principleIdentifier } = await params;
  const summary = getPrincipleSummaryByIdentifier(principleIdentifier);

  if (!summary) notFound();

  const matchingProjects = getProjectsByPrincipleIdentifier(summary.identifier);
  const allPrincipleSummaries = getAllPrincipleSummaries();
  const formattedTitle = formatPrincipleTitle(summary.name);
  const citation = getPrincipleCitation(summary.identifier);
  const principleAccentVariables = computePrincipleHoverVariables(
    summary.name,
    summary.colorHex,
  );

  return (
    <PageLayout>
      <div className="principle-page">
        <section className="principle-header" aria-labelledby="principle-page-heading">
          <BreadcrumbNavigation
            entries={[
              { label: "Index", url: "/" },
              { label: formattedTitle },
            ]}
          />
          <div className="principle-header-metadata">
            <span
              className="principle-badge"
              style={computePrincipleBadgeVariables(summary.name, summary.colorHex)}
            >
              {formattedTitle}
            </span>
            <span className="principle-project-count">
              {String(matchingProjects.length).padStart(2, "0")}{" "}
              {matchingProjects.length === 1 ? "RECORD" : "RECORDS"}
            </span>
          </div>

          <h1 id="principle-page-heading">{formattedTitle}</h1>
          <p className="principle-description">
            {citation
              ? citation.description
              : `Projects in the Archangel Laboratories catalog associated with ${summary.name}.`}
          </p>
          {citation && (
            <div className="principle-citation-row" style={principleAccentVariables}>
              <a
                href={citation.sourceUrl}
                className="principle-citation-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  Primary source: <em>{citation.documentTitle}</em> ({citation.author},{" "}
                  {citation.publicationYear})
                </span>
                <ArrowUpRightIcon size="0.95em" className="inline-icon" />
                <span className="visually-hidden"> (opens in a new browser tab)</span>
              </a>
            </div>
          )}

          <nav className="principle-selector" aria-label="All catalog principles">
            {allPrincipleSummaries.map((candidateSummary) => {
              const isCurrentPrinciple = candidateSummary.identifier === summary.identifier;
              return (
                <Link
                  key={candidateSummary.identifier}
                  href={`/principles/${candidateSummary.identifier}`}
                  className={`principle-badge principle-badge-link principle-selector-badge ${isCurrentPrinciple ? "is-current" : ""}`}
                  style={computePrincipleBadgeVariables(
                    candidateSummary.name,
                    candidateSummary.colorHex,
                  )}
                  aria-current={isCurrentPrinciple ? "page" : undefined}
                >
                  <span>{formatPrincipleTitle(candidateSummary.name)}</span>
                  <span className="search-dialog-principle-count">
                    {candidateSummary.projectCount}
                  </span>
                </Link>
              );
            })}
          </nav>
        </section>

        <section
          className="principle-projects-section"
          aria-label={`Projects associated with ${summary.name}`}
        >
          {matchingProjects.length === 0 ? (
            <div className="principle-empty-state">
              <p>
                Zero published projects are associated with the principle &ldquo;
                {summary.name}&rdquo;.
              </p>
              <Link href="/" className="button-secondary">
                Return to index
              </Link>
            </div>
          ) : (
            <div className="project-grid">
              {matchingProjects.map((project) => {
                const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
                const isFeatured = Boolean(project.featured);
                const hasCaseStudy = Boolean(project.caseStudy?.trim());
                const catalogCode = getProjectCatalogCode(project);
                const statusTone = getOperationalStatusTone(project.operationalStatus);

                return (
                  <ProjectSummaryCard
                    key={project.identifier}
                    project={project}
                    className={`project-card ${isFeatured ? "project-card--featured" : ""}`}
                    data-tone={accentTone}
                    data-project={project.identifier}
                    style={computeCardHoverStyle(project)}
                  >
                    <div className="project-card-header">
                      <span className="project-card-header-start">
                        <span className="catalog-serial-code">{catalogCode}</span>
                        <span>
                          {project.category
                            ? `${formatUppercasePreservingTrademarks(project.category)} · `
                            : ""}
                          {formatUppercasePreservingTrademarks(project.systemType)}
                        </span>
                      </span>
                      <span className="project-card-header-end">
                        {isFeatured && (
                          <span className="featured-indicator">Featured</span>
                        )}
                        {hasCaseStudy && (
                          <span className="case-study-indicator">Case Study</span>
                        )}
                        <span className="status-indicator" data-status-tone={statusTone}>
                          {formatOperationalStatus(project.operationalStatus)}
                        </span>
                      </span>
                    </div>
                    <h3>{project.name}</h3>
                    <p>{project.summary || project.description}</p>
                    {project.demonstratedCapability && (
                      <p className="demonstrated-capability">
                        <strong>Demonstrated capability:</strong>{" "}
                        {project.demonstratedCapability}
                      </p>
                    )}
                    <div className="project-card-footer">
                      <ProjectPrincipleList
                        principles={project.principles ?? []}
                        className="project-card-principles"
                        ariaLabel={`${project.name} principles`}
                      />
                      <span className="project-card-action" aria-hidden="true">
                        <span>Open specification</span>
                        <ArrowRightIcon size="0.95em" />
                      </span>
                    </div>
                  </ProjectSummaryCard>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PageLayout>
  );
}
