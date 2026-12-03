"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  CrescentMoonIcon,
  HalfFilledCircleIcon,
  SunIcon,
} from "@/app/components/InterfaceIcons";

type ColorSchemePreference = "system" | "light" | "dark";
type ResolvedColorScheme = "light" | "dark";

const COLOR_SCHEME_STORAGE_KEY = "archangel-color-scheme";
const COLOR_SCHEME_CHANGE_EVENT = "archangel-color-scheme-change";

function readColorSchemePreference(): ColorSchemePreference {
  if (typeof window === "undefined") return "system";
  const storedPreference = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
  if (storedPreference === "light" || storedPreference === "dark") {
    return storedPreference;
  }
  return "system";
}

function readSystemColorScheme(): ResolvedColorScheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribeColorScheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mediaQueryList = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQueryList.addEventListener?.("change", onStoreChange);
  window.addEventListener(COLOR_SCHEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    mediaQueryList.removeEventListener?.("change", onStoreChange);
    window.removeEventListener(COLOR_SCHEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

const SUBSEQUENT_PREFERENCE: Record<ColorSchemePreference, ColorSchemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

const COLOR_SCHEME_LABELS: Record<ColorSchemePreference, string> = {
  system: "System Default",
  light: "Light",
  dark: "Dark",
};

const COLOR_SCHEME_SHORT_LABELS: Record<ColorSchemePreference, string> = {
  system: "SYS",
  light: "LGT",
  dark: "DRK",
};

export function ColorSchemeSelector() {
  const preference = useSyncExternalStore(
    subscribeColorScheme,
    readColorSchemePreference,
    () => "system" as ColorSchemePreference,
  );
  const systemColorScheme = useSyncExternalStore(
    subscribeColorScheme,
    readSystemColorScheme,
    () => "light" as ResolvedColorScheme,
  );

  const resolvedScheme: ResolvedColorScheme =
    preference === "system" ? systemColorScheme : preference;
  const isDarkScheme = resolvedScheme === "dark";

  useEffect(() => {
    if (preference === "light" || preference === "dark") {
      document.documentElement.dataset.theme = preference;
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [preference]);

  const advanceColorScheme = () => {
    const nextPreference = SUBSEQUENT_PREFERENCE[preference];
    if (nextPreference === "system") {
      window.localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
      document.documentElement.removeAttribute("data-theme");
    } else {
      window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, nextPreference);
      document.documentElement.dataset.theme = nextPreference;
    }
    window.dispatchEvent(new Event(COLOR_SCHEME_CHANGE_EVENT));
  };

  const nextPreference = SUBSEQUENT_PREFERENCE[preference];
  const controlDescription = `Color scheme: ${COLOR_SCHEME_LABELS[preference]}. Activate ${COLOR_SCHEME_LABELS[nextPreference]}.`;

  return (
    <button
      className={`color-scheme-selector ${isDarkScheme ? "is-dark" : "is-light"}`}
      type="button"
      aria-label={controlDescription}
      title={controlDescription}
      onClick={advanceColorScheme}
    >
      {preference === "system" ? (
        <HalfFilledCircleIcon className="color-scheme-selector-icon" />
      ) : preference === "light" ? (
        <SunIcon className="color-scheme-selector-icon" />
      ) : (
        <CrescentMoonIcon className="color-scheme-selector-icon" />
      )}
      <span aria-hidden="true">{COLOR_SCHEME_SHORT_LABELS[preference]}</span>
    </button>
  );
}
