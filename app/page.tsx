import Link from "next/link";
import {
  ArrowRightIcon,
  CategorySchematicIcon,
  ChevronRightIcon,
} from "@/app/components/InterfaceIcons";
import { IntroductionSection } from "@/app/components/IntroductionSection";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import { ProjectSummaryCard } from "@/app/components/ProjectSummaryCard";
import allHeadlinePhrases from "./data/headline_phrases.json";
import {
  CATEGORY_SEQUENCE_CODES,
  formatOperationalStatus,
  getAllPrincipleSummaries,
  getOperationalStatusTone,
  getProjectCatalogCode,
  homepageSelectedIdentifiers,
  principleColorMap,
  projects,
  type Project,
  type ProjectCategory,
} from "./data/project_catalog";
import siteConfiguration from "./data/site_configuration.json";
import editorialThemes from "./data/themes.json";
import { computePrincipleHoverVariables } from "./utilities/principle_color_computation";
import { formatUppercasePreservingTrademarks } from "./utilities/trademark_casing";

const activeEditorialTheme = editorialThemes.find(
  (theme) => theme.identifier === siteConfiguration.activeThemeIdentifier,
);

const activeHeadlinePhrases = (() => {
  if (!activeEditorialTheme) {
    return allHeadlinePhrases.filter((phrase) => phrase.enabled !== false);
  }
  const preferCivicArchiveUrls = activeEditorialTheme.identifier === "america-250";
  const isCivicArchiveUrl = (url?: string) =>
    Boolean(url && /(archives\.gov|senate\.gov)/i.test(url));

  const deduplicatedPhrases = new Map<string, (typeof allHeadlinePhrases)[number]>();
  for (const phrase of allHeadlinePhrases) {
    if (!activeEditorialTheme.enabledPhraseTexts.includes(phrase.phraseText)) continue;
    const existingPhrase = deduplicatedPhrases.get(phrase.phraseText);
    if (!existingPhrase) {
      deduplicatedPhrases.set(phrase.phraseText, phrase);
    } else if (
      isCivicArchiveUrl(phrase.referenceUrl) === preferCivicArchiveUrls &&
      isCivicArchiveUrl(existingPhrase.referenceUrl) !== preferCivicArchiveUrls
    ) {
      deduplicatedPhrases.set(phrase.phraseText, phrase);
    }
  }
  return Array.from(deduplicatedPhrases.values());
})();

const MONTH_ABBREVIATION_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function parseReleaseDateTimestamp(releaseDate?: string): number {
  if (!releaseDate?.trim()) return Number.NEGATIVE_INFINITY;
  const tokens = releaseDate.trim().split(/\s+/);
  if (tokens.length !== 2) return Number.NEGATIVE_INFINITY;
  const monthAbbreviation = tokens[0].slice(0, 3).toLowerCase();
  const yearNumber = Number(tokens[1]);
  const monthNumber = MONTH_ABBREVIATION_INDEX[monthAbbreviation];
  if (Number.isNaN(yearNumber) || monthNumber === undefined) {
    return Number.NEGATIVE_INFINITY;
  }
  return Date.UTC(yearNumber, monthNumber, 1);
}

function sortCategoryProjectsForDirectory(projectList: Project[]): Project[] {
  return [...projectList].sort((firstProject, secondProject) => {
    const firstSelected = homepageSelectedIdentifiers.has(firstProject.identifier) ? 1 : 0;
    const secondSelected = homepageSelectedIdentifiers.has(secondProject.identifier) ? 1 : 0;
    if (firstSelected !== secondSelected) return secondSelected - firstSelected;
    const firstHasCaseStudy = firstProject.caseStudy?.trim() ? 1 : 0;
    const secondHasCaseStudy = secondProject.caseStudy?.trim() ? 1 : 0;
    if (firstHasCaseStudy !== secondHasCaseStudy) {
      return secondHasCaseStudy - firstHasCaseStudy;
    }
    return (
      parseReleaseDateTimestamp(secondProject.releaseDate) -
      parseReleaseDateTimestamp(firstProject.releaseDate)
    );
  });
}

const activeProjects = projects.filter((project) => !project.archived);
const explicitlyFeaturedProjects = activeProjects
  .filter((project) => project.featured)
  .sort(
    (firstProject, secondProject) =>
      (firstProject.featuredSequence ?? 0) - (secondProject.featuredSequence ?? 0),
  );
const caseStudyProjects = activeProjects.filter((project) =>
  Boolean(project.caseStudy?.trim()),
);
const dossierProjects =
  explicitlyFeaturedProjects.length > 0 ? explicitlyFeaturedProjects : caseStudyProjects;
const dossierSectionHeading =
  explicitlyFeaturedProjects.length > 0 ? "Featured Specifications" : "Technical Case Studies";

const CATEGORY_DIRECTORY_SECTIONS: Array<{
  category: ProjectCategory;
  title: string;
  maximumRows: number;
}> = [
  { category: "custom", title: "Custom", maximumRows: 6 },
  { category: "government", title: "Government", maximumRows: 6 },
  { category: "industry", title: "Industry", maximumRows: 6 },
  { category: "research", title: "Research", maximumRows: 6 },
];

const catalogTelemetry = {
  totalActiveProjects: activeProjects.length,
  operationalProjectCount: activeProjects.filter(
    (project) => project.operationalStatus === "OPERATIONAL",
  ).length,
  caseStudyCount: caseStudyProjects.length,
  principleCount: getAllPrincipleSummaries().length,
};

function computeCardHoverStyle(project: Project): React.CSSProperties {
  const primaryPrinciple = project.principles?.[0];
  return primaryPrinciple?.name
    ? computePrincipleHoverVariables(primaryPrinciple.name, primaryPrinciple.colorHex)
    : {};
}

function renderSpecificationSheet(project: Project) {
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
          <span>{formatUppercasePreservingTrademarks(project.systemType)}</span>
        </span>
        <span className="project-card-header-end">
          {isFeatured && <span className="featured-indicator">Featured</span>}
          {hasCaseStudy && <span className="case-study-indicator">Case Study</span>}
          <span className="status-indicator" data-status-tone={statusTone}>
            {formatOperationalStatus(project.operationalStatus)}
          </span>
        </span>
      </div>

      <h3>{project.name}</h3>
      <p>{project.summary || project.description}</p>

      {project.demonstratedCapability && (
        <p className="demonstrated-capability">
          <strong>Demonstrated capability:</strong> {project.demonstratedCapability}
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
}

function renderDirectoryRow(project: Project) {
  const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
  const catalogCode = getProjectCatalogCode(project);
  const statusTone = getOperationalStatusTone(project.operationalStatus);
  const hasCaseStudy = Boolean(project.caseStudy?.trim());

  return (
    <ProjectSummaryCard
      key={project.identifier}
      project={project}
      className="catalog-directory-row"
      data-tone={accentTone}
      data-project={project.identifier}
      style={computeCardHoverStyle(project)}
    >
      <span className="catalog-directory-code">{catalogCode}</span>

      <div className="catalog-directory-primary">
        <div className="catalog-directory-title-line">
          <span className="catalog-directory-title">{project.name}</span>
          {hasCaseStudy && <span className="case-study-indicator">Case Study</span>}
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
}

export default function IndexPage() {
  return (
    <PageLayout>
      <IntroductionSection
        phrases={activeHeadlinePhrases}
        principleColorMap={principleColorMap}
        contactEmailAddress={siteConfiguration.contactEmailAddress}
        editorialThemeName={activeEditorialTheme?.name ?? "Standard"}
        telemetry={catalogTelemetry}
      />

      {dossierProjects.length > 0 && (
        <section
          className="catalog-section homepage-section"
          id="specifications"
          aria-labelledby="specifications-heading"
        >
          <div className="section-heading-bar">
            <div className="section-heading-title-group">
              <span className="section-code-prefix">
                SEC. 00 // PRIMARY ENGINEERING DOSSIERS
              </span>
              <h2 id="specifications-heading">{dossierSectionHeading}</h2>
            </div>
            <div className="section-heading-meta">
              <span>{String(dossierProjects.length).padStart(2, "0")} SPECIFICATIONS</span>
            </div>
          </div>
          <div className="project-grid">
            {dossierProjects.map(renderSpecificationSheet)}
          </div>
        </section>
      )}

      {CATEGORY_DIRECTORY_SECTIONS.map(({ category, title, maximumRows }) => {
        const allCategoryProjects = sortCategoryProjectsForDirectory(
          activeProjects.filter((project) => project.category === category),
        );
        const visibleCategoryProjects = allCategoryProjects.slice(0, maximumRows);
        const sequenceCode = CATEGORY_SEQUENCE_CODES[category];

        return (
          <section
            key={category}
            className="catalog-section homepage-section"
            id={category}
            aria-labelledby={`${category}-heading`}
          >
            <div className="section-heading-bar">
              <div className="section-heading-title-group">
                <span className="section-code-prefix">
                  <CategorySchematicIcon category={category} size="0.95rem" />
                  <span>
                    SEC. {sequenceCode} {"//"} CATEGORY DIRECTORY
                  </span>
                </span>
                <h2 id={`${category}-heading`}>
                  <Link href={`/categories/${category}`} className="section-heading-link">
                    <span>{title}</span>
                    <span className="section-heading-chevron" aria-hidden="true">
                      <ChevronRightIcon size="1em" />
                    </span>
                  </Link>
                </h2>
              </div>

              <div className="section-heading-meta">
                <span>
                  SHOWING {String(visibleCategoryProjects.length).padStart(2, "0")} OF{" "}
                  {String(allCategoryProjects.length).padStart(2, "0")}
                </span>
                <Link href={`/categories/${category}`} className="section-directory-link">
                  <span>Open category</span>
                  <ArrowRightIcon size="0.9em" />
                </Link>
              </div>
            </div>

            <div className="catalog-directory">
              <div className="catalog-directory-header" aria-hidden="true">
                <span>ID</span>
                <span>System Specification</span>
                <span>Classification / Release</span>
                <span>Principles</span>
                <span>Status</span>
              </div>
              {visibleCategoryProjects.map(renderDirectoryRow)}
              {allCategoryProjects.length > visibleCategoryProjects.length && (
                <div className="catalog-directory-footer">
                  <span>
                    {allCategoryProjects.length - visibleCategoryProjects.length} additional{" "}
                    {title.toLowerCase()} records cataloged
                  </span>
                  <Link href={`/categories/${category}`}>
                    <span>
                      View all {allCategoryProjects.length} {title.toLowerCase()} records
                    </span>
                    <ArrowRightIcon size="0.9em" />
                  </Link>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </PageLayout>
  );
}
