"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@/app/components/InterfaceIcons";
import { SiteHeader } from "@/app/components/SiteHeader";
import siteConfiguration from "@/app/data/site_configuration.json";

type PageLayoutProperties = {
  children: React.ReactNode;
  excludeFooter?: boolean;
};

export function PageLayout({ children, excludeFooter = false }: PageLayoutProperties) {
  return (
    <div className="site-shell min-h-screen">
      <a href="#main-content" className="skip-navigation-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="site-main" tabIndex={-1}>
        {children}
      </main>
      {!excludeFooter && (
        <footer className="site-footer">
          <p>Archangel Laboratories // Systems Catalog</p>
          <div className="site-footer-links">
            <Link href="/archive">Archive</Link>
            <a href={`mailto:${siteConfiguration.contactEmailAddress}`}>
              {siteConfiguration.contactEmailAddress}
            </a>
            <a
              href="https://x.com/ArchangelLabs"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{siteConfiguration.socialAccountHandle ?? "@ArchangelLabs"}</span>
              <ArrowUpRightIcon size="0.9em" className="inline-icon" />
              <span className="visually-hidden"> (opens in a new browser tab)</span>
            </a>
          </div>
        </footer>
      )}
    </div>
  );
}
