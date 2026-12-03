import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BreadcrumbNavigation,
  type BreadcrumbEntry,
} from "@/app/components/BreadcrumbNavigation";
import { CaseStudyMarkdownRenderer } from "@/app/components/CaseStudyMarkdownRenderer";
import { ArrowUpRightIcon } from "@/app/components/InterfaceIcons";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectPrincipleList } from "@/app/components/ProjectPrincipleList";
import {
  formatOperationalStatus,
  getOperationalStatusTone,
  getProjectByIdentifier,
  getProjectCatalogCode,
  getProjectIdentifiers,
  type ProjectCategory,
} from "@/app/data/project_catalog";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";

const CATEGORY_DISPLAY_LABELS: Record<ProjectCategory, string> = {
  custom: "Custom",
  government: "Government",
  industry: "Industry",
  research: "Research",
};

type ProjectDetailRouteProperties = {
  params: Promise<{ identifier: string }>;
};

function parseAcademicDegree(academicDegree: string): {
  programLabel: string;
  institutionName: string;
} {
  const abbreviatedProgramLabels: Record<string, string> = {
    "Bachelor of Arts in Experience Architecture": "B.A., Experience Architecture",
    "Master of Science in User Experience": "M.S., User Experience",
  };
  const [programName, institutionPart] = academicDegree.split(
    ", Michigan State University",
  );
  return {
    programLabel:
      abbreviatedProgramLabels[programName.trim()] ?? programName.trim(),
    institutionName: institutionPart !== undefined ? "Michigan State University" : "",
  };
}

export function generateStaticParams() {
  return getProjectIdentifiers().map((identifier) => ({ identifier }));
}

export async function generateMetadata({
  params,
}: ProjectDetailRouteProperties): Promise<Metadata> {
  const { identifier } = await params;
  const project = getProjectByIdentifier(identifier);

  if (!project) {
    return {
      title: "Project Not Found | Archangel Laboratories",
    };
  }

  return {
    title: `${project.name} | Archangel Laboratories`,
    description: project.summary || project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailRouteProperties) {
  const { identifier } = await params;
  const project = getProjectByIdentifier(identifier);

  if (!project) {
    notFound();
  }

  const catalogCode = getProjectCatalogCode(project);
  const statusTone = getOperationalStatusTone(project.operationalStatus);

  const outboundReferences = [
    ...(project.primaryUrl?.trim()
      ? [{ label: "Open system", url: project.primaryUrl.trim() }]
      : []),
    ...(project.externalReferences ?? []).filter((reference) => reference.url?.trim()),
  ];

  const breadcrumbEntries: BreadcrumbEntry[] = [{ label: "Index", url: "/" }];
  if (project.archived) {
    breadcrumbEntries.push({ label: "Project Archive", url: "/archive" });
  } else if (project.category) {
    breadcrumbEntries.push({
      label: CATEGORY_DISPLAY_LABELS[project.category],
      url: `/categories/${project.category}`,
    });
  }
  breadcrumbEntries.push({ label: catalogCode });

  const isPortraitEmbeddedFrame = Boolean(
    project.embeddedFrame?.widthPixels &&
      project.embeddedFrame?.heightPixels &&
      project.embeddedFrame.widthPixels < project.embeddedFrame.heightPixels,
  );

  const landscapeEmbeddedFrame =
    project.embeddedFrame && !isPortraitEmbeddedFrame ? (
      <section
        className="project-detail-embed project-detail-embed-landscape"
        aria-label={`${project.name} embedded frame`}
      >
        <iframe
          src={project.embeddedFrame.sourceUrl}
          title={project.embeddedFrame.title ?? `${project.name} embedded frame`}
          style={{
            width: "100%",
            height: project.embeddedFrame.heightPixels
              ? `${project.embeddedFrame.heightPixels}px`
              : "450px",
          }}
          allowFullScreen
        />
      </section>
    ) : null;

  const parsedDegree = project.academicDegree
    ? parseAcademicDegree(project.academicDegree)
    : null;

  const headerContent = (
    <div
      className={`project-detail-header-content ${project.embeddedFrame && isPortraitEmbeddedFrame ? "project-detail-header-content--portrait" : ""}`}
    >
      <div className="project-detail-header-copy">
        <dl className="project-telemetry-strip" aria-label="System metadata">
          <div className="project-telemetry-cell">
            <dt className="project-telemetry-key">Catalog ID</dt>
            <dd className="project-telemetry-value">{catalogCode}</dd>
          </div>
          <div className="project-telemetry-cell">
            <dt className="project-telemetry-key">System Type</dt>
            <dd className="project-telemetry-value">
              {formatUppercasePreservingTrademarks(project.systemType)}
            </dd>
          </div>
          <div className="project-telemetry-cell">
            <dt className="project-telemetry-key">Status</dt>
            <dd className="project-telemetry-value">
              <span className="status-indicator" data-status-tone={statusTone}>
                {formatOperationalStatus(project.operationalStatus)}
              </span>
            </dd>
          </div>
          {project.releaseDate?.trim() ? (
            <div className="project-telemetry-cell">
              <dt className="project-telemetry-key">Release</dt>
              <dd className="project-telemetry-value">
                {formatUppercasePreservingTrademarks(project.releaseDate.trim())}
              </dd>
            </div>
          ) : null}
          {parsedDegree ? (
            <div className="project-telemetry-cell">
              <dt className="project-telemetry-key">Program</dt>
              <dd className="project-telemetry-value">
                <span className="academic-degree-metadata" title={project.academicDegree}>
                  {parsedDegree.programLabel}
                  {parsedDegree.institutionName ? ` · ${parsedDegree.institutionName}` : ""}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>

        <h1>{project.name}</h1>

        <ProjectPrincipleList
          principles={project.principles ?? []}
          className="project-detail-principles"
          ariaLabel={`${project.name} principles`}
        />

        <p className="introductory-paragraph">{project.description || project.summary}</p>
      </div>

      {project.embeddedFrame && isPortraitEmbeddedFrame ? (
        <section
          className="project-detail-embed project-detail-embed-portrait"
          aria-label={`${project.name} embedded frame`}
        >
          <iframe
            src={project.embeddedFrame.sourceUrl}
            title={project.embeddedFrame.title ?? `${project.name} embedded frame`}
            style={{
              width: "100%",
              height: project.embeddedFrame.heightPixels
                ? `${project.embeddedFrame.heightPixels}px`
                : "450px",
            }}
            allowFullScreen
          />
        </section>
      ) : null}
    </div>
  );

  return (
    <PageLayout>
      <article className="project-detail">
        <header className="project-detail-header">
          <BreadcrumbNavigation entries={breadcrumbEntries} />
          {headerContent}
        </header>

        {landscapeEmbeddedFrame}

        {project.capabilities?.length || outboundReferences.length ? (
          <div className="project-detail-specifications">
            {project.capabilities?.length ? (
              <section
                className="project-detail-panel"
                aria-labelledby="capabilities-heading"
              >
                <div className="section-heading compact">
                  <span className="section-code-prefix">SPECIFICATION // CAPABILITIES</span>
                  <h2 id="capabilities-heading">Capabilities</h2>
                </div>
                <ul className="capability-list">
                  {project.capabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {outboundReferences.length ? (
              <section
                className="project-detail-panel"
                aria-labelledby="external-references-heading"
              >
                <div className="section-heading compact">
                  <span className="section-code-prefix">EXTERNAL LINKS</span>
                  <h2 id="external-references-heading">External References</h2>
                </div>
                <div className="action-row">
                  {outboundReferences.map((reference, referenceIndex) => (
                    <a
                      key={reference.url}
                      href={reference.url}
                      className={
                        referenceIndex === 0 ? "button-primary" : "button-secondary"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{reference.label}</span>
                      <ArrowUpRightIcon size="0.95em" className="inline-icon" />
                      <span className="visually-hidden">
                        {" "}
                        (opens in a new browser tab)
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {project.caseStudy?.trim() ? (
          <section
            className="project-detail-case-study"
            aria-label={`${project.name} technical case study`}
          >
            <CaseStudyMarkdownRenderer markdown={project.caseStudy} />
          </section>
        ) : null}
      </article>
    </PageLayout>
  );
}
