import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BreadcrumbNav, type BreadcrumbItem } from "@/app/components/BreadcrumbNav";
import { PageLayout } from "@/app/components/PageLayout";
import { ProjectClients } from "@/app/components/ProjectClients";
import { CaseStudyMarkdown } from "@/app/components/CaseStudyMarkdown";
import { ProjectInquiryForm } from "@/app/components/ProjectInquiryForm";
import { ArrowUpRightIcon } from "@/app/components/SfSymbols";
import { formatUppercaseLabel } from "@/app/utils/brandText";
import { sanitizeUrl } from "@/app/utils/safeUrl";
import { getProjectById, getProjectIds, type ProjectSection } from "../../data/projects";
import siteConfig from "../../data/site-config.json";

const SECTION_LABELS: Record<ProjectSection, string> = {
  bespoke: "Bespoke",
  government: "Government",
  industry: "Industry",
  research: "Research",
};

type RouteProps = {
  params: Promise<{ slug: string }>;
};

function formatDegree(degree: string): { abbr: string; institution: string } {
  const abbrMap: Record<string, string> = {
    "Bachelor of Arts in Experience Architecture": "B.A., Experience Architecture",
    "Master of Science in User Experience": "M.S., User Experience",
  };
  const [program, institution] = degree.split(", Michigan State University");
  return {
    abbr: abbrMap[program.trim()] ?? program.trim(),
    institution: institution ? "Michigan State University" : "",
  };
}

export function generateStaticParams() {
  return getProjectIds().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectById(slug);

  if (!project) {
    return {
      title: "Project Not Found | Archangel Laboratories",
    };
  }

  return {
    title: `${project.name} | Archangel Laboratories`,
    description: project.tagline || project.description,
  };
}

export default async function ProjectPage({ params }: RouteProps) {
  const { slug } = await params;
  const project = getProjectById(slug);

  if (!project) {
    notFound();
  }

  const projectLinks = [
    ...(project.url?.trim() ? [{ label: "Open project", href: project.url.trim() }] : []),
    ...(project.externalLinks ?? []).filter((link) => link.href?.trim()),
  ]
    .map((link) => ({ ...link, href: sanitizeUrl(link.href) }))
    .filter((link): link is { label: string; href: string } => Boolean(link.href));

  const safeEmbedSrc = sanitizeUrl(project.embed?.src, {
    allowMailto: false,
    allowHash: false,
  });

  const breadcrumbs: BreadcrumbItem[] = [{ label: "Home", href: "/" }];
  if (project.archived) {
    breadcrumbs.push({ label: "Project Archive", href: "/archive" });
  } else if (project.section) {
    breadcrumbs.push({
      label: SECTION_LABELS[project.section],
      href: `/categories/${project.section}`,
    });
  }
  breadcrumbs.push({ label: project.name });

  const isPortraitEmbed = Boolean(
    project.embed?.width && project.embed?.height && project.embed.width < project.embed.height,
  );

  const landscapeEmbed = project.embed && safeEmbedSrc && !isPortraitEmbed ? (
    <section className="detail-embed detail-embed-landscape" aria-label={`${project.name} embed`}>
      <iframe
        src={safeEmbedSrc}
        title={project.embed.title ?? `${project.name} embed`}
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        referrerPolicy="no-referrer"
        style={{
          border: "1px solid var(--hairline)",
          width: "100%",
          height: project.embed.height ? `${project.embed.height}px` : "450px",
        }}
        allowFullScreen
      />
    </section>
  ) : null;

  const heroContent = (
    <div className={`detail-hero-content ${project.embed && isPortraitEmbed ? "detail-hero-content--portrait" : ""}`}>
      <div className="detail-hero-copy">
        <h1>{project.name}</h1>
        <div className="detail-meta">
          <span>{formatUppercaseLabel(project.type)}</span>
          {project.launchDate?.trim() ? <span>{formatUppercaseLabel(project.launchDate.trim())}</span> : null}
          {project.degree && (() => {
            const { abbr, institution } = formatDegree(project.degree);
            return (
              <span className="degree-meta" title={project.degree}>
                {abbr} · {institution}
              </span>
            );
          })()}
        </div>
        <ProjectClients values={project.values ?? []} className="detail-clients" ariaLabel={`${project.name} phrases`} />
        <p className="lede">{project.description || project.tagline}</p>
      </div>

      {project.embed && safeEmbedSrc && isPortraitEmbed ? (
        <section className="detail-embed detail-embed-portrait" aria-label={`${project.name} embed`}>
          <iframe
            src={safeEmbedSrc}
            title={project.embed.title ?? `${project.name} embed`}
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            referrerPolicy="no-referrer"
            style={{
              border: "1px solid var(--hairline)",
              width: "100%",
              height: project.embed.height ? `${project.embed.height}px` : "450px",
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
        <header className="detail-hero">
          <BreadcrumbNav items={breadcrumbs} />
          {heroContent}
        </header>

        {landscapeEmbed}

        {project.features?.length || projectLinks.length ? (
          <div className="detail-grid">
            {project.features?.length ? (
              <section className="detail-section" aria-labelledby="highlights-title">
                <div className="section-heading compact">
                  <h2 id="highlights-title">Highlights</h2>
                </div>
                <ul className="feature-list">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {projectLinks.length ? (
              <section className="detail-section" aria-labelledby="resources-title">
                <div className="section-heading compact">
                  <h2 id="resources-title">Links</h2>
                </div>
                <div className="action-row">
                  {projectLinks.map((link, index) => {
                    const isAnchorLink = link.href.startsWith("#");
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        className={index === 0 ? "button-primary" : "button-secondary"}
                        target={isAnchorLink ? undefined : "_blank"}
                        rel={isAnchorLink ? undefined : "noopener noreferrer"}
                      >
                        <span>{link.label}</span>
                        {!isAnchorLink && (
                          <>
                            <ArrowUpRightIcon size="0.95em" className="inline-symbol" />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </>
                        )}
                      </a>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {project.caseStudy?.trim() ? (
          <section className="detail-case-study" aria-label={`${project.name} case study`}>
            <CaseStudyMarkdown markdown={project.caseStudy} />
          </section>
        ) : null}

        {project.inquiryType ? (
          <ProjectInquiryForm
            inquiryType={project.inquiryType}
            contactEmail={siteConfig.contactEmail}
          />
        ) : null}
      </article>
    </PageLayout>
  );
}
