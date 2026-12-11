import { ArrowUpRightIcon } from "@/app/components/SfSymbols";
import { SiteHeader } from "@/app/components/SiteHeader";
import type { NavProject } from "@/app/data/projects-client";
import { getActiveProjects } from "@/app/data/projects";
import siteConfig from "@/app/data/site-config.json";

const navProjects: NavProject[] = getActiveProjects().map((project) => ({
  id: project.id,
  name: project.name,
  emoji: project.emoji,
  section: project.section,
}));

type PageLayoutProps = {
  children: React.ReactNode;
  hideFooter?: boolean;
};

export function PageLayout({ children, hideFooter = false }: PageLayoutProps) {
  return (
    <div className="site-shell min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader navProjects={navProjects} />
      <main id="main-content" className="site-main" tabIndex={-1}>
        {children}
      </main>
      {!hideFooter && (
        <footer className="site-footer">
          <p>Designed and engineered by Archangel Laboratories.</p>
          <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
          <a href="https://x.com/ArchangelLabs" target="_blank" rel="noopener noreferrer">
            <span>{siteConfig.twitterHandle ?? "@ArchangelLabs"}</span>
            <ArrowUpRightIcon size="0.9em" className="inline-symbol" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </footer>
      )}
    </div>
  );
}
