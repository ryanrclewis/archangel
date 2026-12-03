"use client";

import { useState, useSyncExternalStore } from "react";
import {
  MagnifyingGlassIcon,
  PauseFilledIcon,
  PlayFilledIcon,
} from "@/app/components/InterfaceIcons";
import {
  SequentialPhraseDisplay,
  type HeadlinePhraseRecord,
} from "@/app/components/SequentialPhraseDisplay";

type CatalogTelemetryMetrics = {
  totalActiveProjects: number;
  operationalProjectCount: number;
  caseStudyCount: number;
  principleCount: number;
};

type IntroductionSectionProperties = {
  phrases: Array<string | HeadlinePhraseRecord>;
  principleColorMap: Partial<Record<string, string>>;
  contactEmailAddress: string;
  editorialThemeName: string;
  telemetry: CatalogTelemetryMetrics;
};

function readReducedMotionPreference(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeReducedMotionPreference(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mediaQueryList = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQueryList.addEventListener?.("change", onStoreChange);
  return () => mediaQueryList.removeEventListener?.("change", onStoreChange);
}

export function IntroductionSection({
  phrases,
  principleColorMap,
  contactEmailAddress,
  editorialThemeName,
  telemetry,
}: IntroductionSectionProperties) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotionPreference,
    readReducedMotionPreference,
    () => false,
  );
  const [paused, setPaused] = useState(false);

  const openSearchDialog = () => {
    window.dispatchEvent(
      new CustomEvent("project-search-dialog-open", { detail: { trigger: "click" } }),
    );
  };

  return (
    <section
      className="introduction-section homepage-section"
      aria-labelledby="introduction-heading"
    >
      <div className="introduction-content">
        <div className="specification-document-bar">
          <span>DOC. AL-SPEC-2026</span>
          <span className="specification-document-divider" aria-hidden="true">
            /
          </span>
          <span>SYSTEMS CATALOG ({telemetry.totalActiveProjects} ACTIVE)</span>
          <span className="specification-document-divider" aria-hidden="true">
            /
          </span>
          <span className="status-indicator" data-status-tone="operational">
            Operational
          </span>
        </div>

        <h1 id="introduction-heading">
          Technology in service of{"\u00A0"}
          <br />
          <SequentialPhraseDisplay
            phrases={phrases}
            principleColorMap={principleColorMap}
            paused={paused}
          />
        </h1>

        <p className="introductory-paragraph">
          Archangel Laboratories designs and engineers software systems for households, civic
          organizations, industrial teams, and public institutions.
        </p>

        <div className="action-row">
          <a className="button-primary" href={`mailto:${contactEmailAddress}`}>
            Send Inquiry
          </a>
          <button type="button" className="button-secondary" onClick={openSearchDialog}>
            <MagnifyingGlassIcon size="0.9rem" />
            <span>Query Catalog</span>
          </button>
          {!prefersReducedMotion && phrases.length > 1 && (
            <button
              type="button"
              className="phrase-sequence-control-button"
              aria-pressed={paused}
              aria-label={paused ? "Resume phrase rotation" : "Pause phrase rotation"}
              title={paused ? "Resume phrase rotation" : "Pause phrase rotation"}
              onClick={() => setPaused((previousState) => !previousState)}
            >
              {paused ? (
                <PlayFilledIcon size="0.8rem" />
              ) : (
                <PauseFilledIcon size="0.8rem" />
              )}
              <span>{paused ? "Resume" : "Hold"}</span>
            </button>
          )}
        </div>
      </div>

      <aside className="editorial-specimen-plate" aria-label="Catalog specimen and metrics">
        <div className="editorial-specimen-header">
          <strong>FIG. 00 // SPECIMEN PLATE</strong>
          <span>THEME: {editorialThemeName}</span>
        </div>

        <div className="editorial-specimen-viewport" aria-hidden="true">
          <div className="editorial-specimen-image" />
          <div className="editorial-specimen-reticle" />
          <div className="editorial-specimen-reticle-marks">
            <div className="editorial-specimen-corner-row">
              <span>+ 00.0</span>
              <span>AL-00 +</span>
            </div>
            <div className="editorial-specimen-corner-row">
              <span>+ REF</span>
              <span>SPEC +</span>
            </div>
          </div>
        </div>

        <dl className="editorial-specimen-telemetry">
          <div className="editorial-specimen-cell">
            <dt className="editorial-specimen-label">Cataloged</dt>
            <dd className="editorial-specimen-value">
              {String(telemetry.totalActiveProjects).padStart(2, "0")}
            </dd>
          </div>
          <div className="editorial-specimen-cell">
            <dt className="editorial-specimen-label">Operational</dt>
            <dd className="editorial-specimen-value">
              {String(telemetry.operationalProjectCount).padStart(2, "0")}
            </dd>
          </div>
          <div className="editorial-specimen-cell">
            <dt className="editorial-specimen-label">Case Studies</dt>
            <dd className="editorial-specimen-value">
              {String(telemetry.caseStudyCount).padStart(2, "0")}
            </dd>
          </div>
          <div className="editorial-specimen-cell">
            <dt className="editorial-specimen-label">Principles</dt>
            <dd className="editorial-specimen-value">
              {String(telemetry.principleCount).padStart(2, "0")}
            </dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
