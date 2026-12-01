"use client";

import { useState, useSyncExternalStore } from "react";
import { PauseFilledIcon, PlayFilledIcon } from "@/app/components/InterfaceIcons";
import {
  SequentialPhraseDisplay,
  type HeadlinePhraseRecord,
} from "@/app/components/SequentialPhraseDisplay";

type IntroductionSectionProperties = {
  phrases: Array<string | HeadlinePhraseRecord>;
  principleColorMap: Partial<Record<string, string>>;
  contactEmailAddress: string;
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
}: IntroductionSectionProperties) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotionPreference,
    readReducedMotionPreference,
    () => false,
  );
  const [paused, setPaused] = useState(false);

  return (
    <section
      className="introduction-section homepage-section"
      aria-labelledby="introduction-heading"
    >
      <div className="introduction-content">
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
                <PlayFilledIcon size="0.95rem" />
              ) : (
                <PauseFilledIcon size="0.95rem" />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
