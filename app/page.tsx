import Link from "next/link";
import { ChevronRightIcon } from "@/app/components/InterfaceIcons";
import { IntroductionSection } from "@/app/components/IntroductionSection";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import { ProjectSummaryCard } from "@/app/components/ProjectSummaryCard";
import allHeadlinePhrases from "./data/headline_phrases.json";
import {
  homepageSelectedIdentifiers,
  principleColorMap,
  projects,
  type Project,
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

function sortProjectsByReleaseDateDescending(projectList: Project[]): Project[] {
  return [...projectList].sort(
    (firstProject, secondProject) =>
      parseReleaseDateTimestamp(secondProject.releaseDate) -
      parseReleaseDateTimestamp(firstProject.releaseDate),
  );
}

const activeProjects = projects.filter((project) => !project.archived);
const featuredProjects = activeProjects
  .filter((project) => project.featured)
  .sort(
    (firstProject, secondProject) =>
      (firstProject.featuredSequence ?? 0) - (secondProject.featuredSequence ?? 0),
  );
const selectedHomepageProjects = activeProjects.filter((project) =>
  homepageSelectedIdentifiers.has(project.identifier),
);
const customProjects = selectedHomepageProjects.filter(
  (project) => project.category === "custom",
);
const governmentProjects = sortProjectsByReleaseDateDescending(
  selectedHomepageProjects.filter((project) => project.category === "government"),
);
const industryProjects = sortProjectsByReleaseDateDescending(
  selectedHomepageProjects.filter((project) => project.category === "industry"),
);
const researchProjects = sortProjectsByReleaseDateDescending(
  selectedHomepageProjects.filter((project) => project.category === "research"),
);

function computeCardHoverStyle(project: Project): React.CSSProperties {
  const primaryPrinciple = project.principles?.[0];
  return primaryPrinciple?.name
    ? computePrincipleHoverVariables(primaryPrinciple.name, primaryPrinciple.colorHex)
    : {};
}

function renderProjectSummaryCard(project: Project) {
  const accentTone = project.organizations?.[0]?.accentTone ?? "muted";
  const isFeatured = Boolean(project.featured);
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
        <span>{formatUppercasePreservingTrademarks(project.systemType)}</span>
        <span className="project-card-header-end">
          {isFeatured && <span className="featured-indicator">Featured</span>}
          {project.symbol && (
            <span className="project-card-symbol" aria-hidden="true">
              {project.symbol}
            </span>
          )}
        </span>
      </div>
      <h3>{project.name}</h3>
      <p>{project.summary || project.description}</p>
      {isFeatured && project.demonstratedCapability && (
        <p className="demonstrated-capability">
          <strong>Demonstrated capability:</strong> {project.demonstratedCapability}
        </p>
      )}
      <ProjectPrincipleList
        principles={project.principles ?? []}
        className="project-card-principles"
        ariaLabel={`${project.name} principles`}
      />
      <span className="project-card-action" aria-hidden="true">
        View project
      </span>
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
      />

      {featuredProjects.length > 0 && (
        <section
          className="catalog-section homepage-section"
          id="featured"
          aria-labelledby="featured-heading"
        >
          <div className="section-heading">
            <h2 id="featured-heading">Featured Projects</h2>
          </div>
          <div className="project-grid">
            {featuredProjects.map(renderProjectSummaryCard)}
          </div>
        </section>
      )}

      <section
        className="catalog-section homepage-section"
        id="custom"
        aria-labelledby="custom-heading"
      >
        <div className="section-heading">
          <h2 id="custom-heading">
            <Link href="/categories/custom" className="section-heading-link">
              <span>🧵 Custom</span>
              <span className="section-heading-chevron" aria-hidden="true">
                <ChevronRightIcon size="1em" />
              </span>
            </Link>
          </h2>
        </div>

        <div className="project-grid">
          {customProjects.map(renderProjectSummaryCard)}
        </div>
      </section>

      <section
        className="catalog-section homepage-section"
        id="government"
        aria-labelledby="government-heading"
      >
        <div className="section-heading">
          <h2 id="government-heading">
            <Link href="/categories/government" className="section-heading-link">
              <span>🏛️ Government</span>
              <span className="section-heading-chevron" aria-hidden="true">
                <ChevronRightIcon size="1em" />
              </span>
            </Link>
          </h2>
        </div>

        <div className="project-grid">
          {governmentProjects.map(renderProjectSummaryCard)}
        </div>
      </section>

      <section
        className="catalog-section homepage-section"
        id="industry"
        aria-labelledby="industry-heading"
      >
        <div className="section-heading">
          <h2 id="industry-heading">
            <Link href="/categories/industry" className="section-heading-link">
              <span>🏭 Industry</span>
              <span className="section-heading-chevron" aria-hidden="true">
                <ChevronRightIcon size="1em" />
              </span>
            </Link>
          </h2>
        </div>

        <div className="project-grid">
          {industryProjects.map(renderProjectSummaryCard)}
        </div>
      </section>

      <section
        className="catalog-section homepage-section"
        id="research"
        aria-labelledby="research-heading"
      >
        <div className="section-heading">
          <h2 id="research-heading">
            <Link href="/categories/research" className="section-heading-link">
              <span>📚 Research</span>
              <span className="section-heading-chevron" aria-hidden="true">
                <ChevronRightIcon size="1em" />
              </span>
            </Link>
          </h2>
        </div>

        <div className="project-grid">
          {researchProjects.map(renderProjectSummaryCard)}
        </div>
      </section>
    </PageLayout>
  );
}
