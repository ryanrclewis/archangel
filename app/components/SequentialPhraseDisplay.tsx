"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { computePhraseAccentVariables } from "@/app/utilities/principle_color_computation";

export type HeadlinePhraseRecord = {
  phraseText: string;
  referenceUrl?: string;
  enabled?: boolean;
};

type SequentialPhraseDisplayProperties = {
  phrases: Array<string | HeadlinePhraseRecord>;
  principleColorMap?: Partial<Record<string, string>>;
  characterInsertionIntervalMs?: number;
  characterDeletionIntervalMs?: number;
  dwellDurationMs?: number;
  paused?: boolean;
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

export function SequentialPhraseDisplay({
  phrases,
  principleColorMap = {},
  characterInsertionIntervalMs = 80,
  characterDeletionIntervalMs = 40,
  dwellDurationMs = 1400,
  paused = false,
}: SequentialPhraseDisplayProperties) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotionPreference,
    readReducedMotionPreference,
    () => false,
  );
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedCharacters, setDisplayedCharacters] = useState("");
  const [isDeletingCharacters, setIsDeletingCharacters] = useState(false);

  const isAnimationSuspended = prefersReducedMotion || paused;

  useEffect(() => {
    if (!phrases || phrases.length === 0 || isAnimationSuspended) return;

    const currentEntry = phrases[phraseIndex % phrases.length];
    const fullText =
      typeof currentEntry === "string" ? currentEntry : currentEntry.phraseText;

    let timerHandle: number;

    if (!isDeletingCharacters && displayedCharacters.length < fullText.length) {
      timerHandle = window.setTimeout(() => {
        setDisplayedCharacters(fullText.slice(0, displayedCharacters.length + 1));
      }, characterInsertionIntervalMs);
    } else if (isDeletingCharacters && displayedCharacters.length > 0) {
      timerHandle = window.setTimeout(() => {
        setDisplayedCharacters(fullText.slice(0, displayedCharacters.length - 1));
      }, characterDeletionIntervalMs);
    } else if (!isDeletingCharacters && displayedCharacters.length === fullText.length) {
      timerHandle = window.setTimeout(() => setIsDeletingCharacters(true), dwellDurationMs);
    } else if (isDeletingCharacters && displayedCharacters.length === 0) {
      timerHandle = window.setTimeout(() => {
        setIsDeletingCharacters(false);
        setPhraseIndex((previousIndex) => (previousIndex + 1) % phrases.length);
      }, characterInsertionIntervalMs);
    }

    return () => window.clearTimeout(timerHandle);
  }, [
    characterDeletionIntervalMs,
    characterInsertionIntervalMs,
    displayedCharacters,
    dwellDurationMs,
    isAnimationSuspended,
    isDeletingCharacters,
    phraseIndex,
    phrases,
  ]);

  if (!phrases || phrases.length === 0) return null;

  const activeEntry = phrases[phraseIndex % phrases.length];
  const referenceUrl =
    typeof activeEntry === "string" ? undefined : activeEntry.referenceUrl;
  const fullText =
    typeof activeEntry === "string" ? activeEntry : activeEntry.phraseText;
  const visibleCharacters = isAnimationSuspended ? fullText : displayedCharacters;
  const principleLookupKey = fullText.replace(/[.,!?;:]+$/, "");
  const explicitColorHex = principleColorMap[principleLookupKey] ?? undefined;
  const accentVariables = computePhraseAccentVariables(fullText, explicitColorHex);
  const isExternalUrl = Boolean(referenceUrl && /^https?:\/\//i.test(referenceUrl));

  const renderedSequence = (
    <>
      <span aria-hidden="true">{visibleCharacters}</span>
      {!isAnimationSuspended && (
        <span className="phrase-sequence-caret" aria-hidden="true">
          &nbsp;
        </span>
      )}
    </>
  );

  return (
    <span className="phrase-sequence">
      {referenceUrl ? (
        <a
          href={referenceUrl}
          className="phrase-sequence-link"
          target={isExternalUrl ? "_blank" : undefined}
          rel={isExternalUrl ? "noopener noreferrer" : undefined}
          aria-label={isExternalUrl ? `${fullText} (opens in a new browser tab)` : fullText}
          style={accentVariables}
        >
          {renderedSequence}
        </a>
      ) : (
        <span>
          <span className="visually-hidden">{fullText}</span>
          {renderedSequence}
        </span>
      )}
    </span>
  );
}
