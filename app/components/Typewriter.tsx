"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getPhraseAccentVars } from "@/app/utils/phraseStyles";
import { sanitizeUrl } from "@/app/utils/safeUrl";

export type TypewriterPhrase = {
  text: string;
  link?: string;
  enabled?: boolean;
};

type Props = {
  phrases: (string | TypewriterPhrase)[];
  valueColors?: Partial<Record<string, string>>;
  typingSpeed?: number;
  deletingSpeed?: number;
  pause?: number;
  initialPause?: number;
  paused?: boolean;
};

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener?.("change", onStoreChange);
  return () => mql.removeEventListener?.("change", onStoreChange);
}

function getPhraseText(item: string | TypewriterPhrase | undefined): string {
  if (!item) return "";
  return typeof item === "string" ? item : item.text;
}

export default function Typewriter({
  phrases,
  valueColors = {} as Partial<Record<string, string>>,
  typingSpeed = 80,
  deletingSpeed = 40,
  pause = 1400,
  initialPause = 2800,
  paused = false,
}: Props) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getPrefersReducedMotion,
    () => false,
  );
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState(() => getPhraseText(phrases?.[0]));
  const [isDeleting, setIsDeleting] = useState(false);
  const isInitialHoldRef = useRef(true);

  const isStatic = prefersReducedMotion || paused;

  useEffect(() => {
    if (!phrases || phrases.length === 0 || isStatic) return;

    const current = getPhraseText(phrases[index % phrases.length]);
    let timeout: number;

    if (!isDeleting && display.length < current.length) {
      timeout = window.setTimeout(() => {
        setDisplay(current.slice(0, display.length + 1));
      }, typingSpeed);
    } else if (isDeleting && display.length > 0) {
      timeout = window.setTimeout(() => {
        setDisplay(current.slice(0, display.length - 1));
      }, deletingSpeed);
    } else if (!isDeleting && display.length === current.length) {
      const holdMs = isInitialHoldRef.current ? initialPause : pause;
      timeout = window.setTimeout(() => {
        isInitialHoldRef.current = false;
        setIsDeleting(true);
      }, holdMs);
    } else if (isDeleting && display.length === 0) {
      timeout = window.setTimeout(() => {
        setIsDeleting(false);
        setIndex((i) => (i + 1) % phrases.length);
      }, typingSpeed);
    }

    return () => clearTimeout(timeout);
  }, [display, isDeleting, index, phrases, typingSpeed, deletingSpeed, pause, initialPause, isStatic]);

  if (!phrases || phrases.length === 0) return null;

  const phraseObj = phrases[index % phrases.length];
  const currentLink = sanitizeUrl(typeof phraseObj === "string" ? undefined : phraseObj.link);
  const currentText = getPhraseText(phraseObj);
  const visibleText = isStatic ? currentText : display;
  const lookupText = currentText.replace(/[.,!?;:]+$/, "");
  const valueColor = valueColors[lookupText] ?? undefined;
  const accentVars = getPhraseAccentVars(currentText, valueColor);
  const isExternal = Boolean(currentLink && /^https?:\/\//i.test(currentLink));

  const visualContent = (
    <span
      className={!isStatic ? "typewriter-text typewriter-text--caret" : "typewriter-text"}
      aria-hidden="true"
    >
      {visibleText || "\u200B"}
    </span>
  );

  return (
    <span className="typewriter-phrase">
      {currentLink ? (
        <a
          href={currentLink}
          className="typewriter-link"
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          aria-label={isExternal ? `${currentText} (opens in a new tab)` : currentText}
          style={accentVars}
        >
          {visualContent}
        </a>
      ) : (
        <span>
          <span className="sr-only">{currentText}</span>
          {visualContent}
        </span>
      )}
    </span>
  );
}
