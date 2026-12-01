"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";

type MermaidLibrary = {
  initialize: (configuration: Record<string, unknown>) => void;
  render: (elementIdentifier: string, diagramSource: string) => Promise<{ svg: string }>;
};

const MERMAID_MODULE_URL =
  "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

let cachedMermaidPromise: Promise<MermaidLibrary> | null = null;

function loadMermaidLibrary(): Promise<MermaidLibrary> {
  if (!cachedMermaidPromise) {
    cachedMermaidPromise = import(
      /* webpackIgnore: true */
      /* @vite-ignore */
      MERMAID_MODULE_URL
    ).then((loadedModule) => (loadedModule.default ?? loadedModule) as MermaidLibrary);
  }
  return cachedMermaidPromise;
}

function readIsDarkColorScheme(): boolean {
  if (typeof document === "undefined") return false;
  const explicitThemeAttribute = document.documentElement.dataset.theme;
  if (explicitThemeAttribute === "dark") return true;
  if (explicitThemeAttribute === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function subscribeDocumentColorScheme(onStoreChange: () => void): () => void {
  if (typeof document === "undefined") return () => {};

  const attributeObserver = new MutationObserver(onStoreChange);
  attributeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const mediaQueryList = window.matchMedia?.("(prefers-color-scheme: dark)");
  mediaQueryList?.addEventListener?.("change", onStoreChange);

  return () => {
    attributeObserver.disconnect();
    mediaQueryList?.removeEventListener?.("change", onStoreChange);
  };
}

type MermaidDiagramRendererProperties = {
  diagramSource: string;
};

function classifyDiagramType(diagramSource: string): string {
  const initialLine = diagramSource.trim().split("\n")[0]?.trim().toLowerCase() ?? "";
  if (initialLine.startsWith("sequencediagram")) return "Sequence diagram";
  if (initialLine.startsWith("erdiagram")) return "Entity-relationship diagram";
  if (initialLine.startsWith("statediagram")) return "State transition diagram";
  if (initialLine.startsWith("classdiagram")) return "Class structure diagram";
  if (initialLine.startsWith("flowchart") || initialLine.startsWith("graph")) {
    return "System architecture flowchart";
  }
  return "Architecture diagram";
}

export function MermaidDiagramRenderer({
  diagramSource,
}: MermaidDiagramRendererProperties) {
  const generatedIdentifier = useId();
  const sanitizedIdentifier = `mermaid-${generatedIdentifier.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [renderedSvgMarkup, setRenderedSvgMarkup] = useState<string | null>(null);
  const [renderingFailed, setRenderingFailed] = useState(false);
  const isDarkColorScheme = useSyncExternalStore(
    subscribeDocumentColorScheme,
    readIsDarkColorScheme,
    () => false,
  );
  const accessibleDiagramLabel = classifyDiagramType(diagramSource);

  useEffect(() => {
    let isComponentMounted = true;

    loadMermaidLibrary()
      .then(async (mermaidLibrary) => {
        const computedStyles = getComputedStyle(document.documentElement);
        const readCustomProperty = (propertyName: string, defaultValue: string) =>
          computedStyles.getPropertyValue(propertyName).trim() || defaultValue;

        const paperColor = readCustomProperty(
          "--paper",
          isDarkColorScheme ? "#171817" : "#f7f4ec",
        );
        const warmPaperColor = readCustomProperty(
          "--paper-warm",
          isDarkColorScheme ? "#2b2a25" : "#d9cfae",
        );
        const inkColor = readCustomProperty(
          "--ink",
          isDarkColorScheme ? "#f4f0e6" : "#101010",
        );
        const mutedColor = readCustomProperty(
          "--muted",
          isDarkColorScheme ? "#b8b0a2" : "#4a3a2c",
        );
        const hairlineColor = readCustomProperty(
          "--hairline",
          isDarkColorScheme ? "#5d594f" : "#c2b49a",
        );
        const blueColor = readCustomProperty(
          "--blue",
          isDarkColorScheme ? "#78b4e5" : "#005ea8",
        );
        const sansFontFamily = readCustomProperty(
          "--font-sans",
          '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
        );

        mermaidLibrary.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "base",
          themeVariables: {
            darkMode: isDarkColorScheme,
            background: paperColor,
            fontFamily: sansFontFamily,
            primaryColor: warmPaperColor,
            primaryTextColor: inkColor,
            primaryBorderColor: hairlineColor,
            secondaryColor: paperColor,
            secondaryTextColor: inkColor,
            secondaryBorderColor: blueColor,
            tertiaryColor: warmPaperColor,
            tertiaryTextColor: inkColor,
            tertiaryBorderColor: hairlineColor,
            lineColor: mutedColor,
            textColor: inkColor,
            mainBkg: warmPaperColor,
            nodeBorder: hairlineColor,
            clusterBkg: paperColor,
            clusterBorder: hairlineColor,
            edgeLabelBackground: paperColor,
          },
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: "basis",
          },
        });

        const renderElementIdentifier = `${sanitizedIdentifier}-${isDarkColorScheme ? "dark" : "light"}-${Date.now()}`;
        const renderResult = await mermaidLibrary.render(
          renderElementIdentifier,
          diagramSource,
        );
        if (isComponentMounted) {
          setRenderedSvgMarkup(renderResult.svg);
          setRenderingFailed(false);
        }
      })
      .catch(() => {
        if (isComponentMounted) setRenderingFailed(true);
      });

    return () => {
      isComponentMounted = false;
    };
  }, [diagramSource, isDarkColorScheme, sanitizedIdentifier]);

  if (renderedSvgMarkup) {
    return (
      <figure className="case-study-diagram" aria-label={accessibleDiagramLabel}>
        <div
          className="case-study-diagram-vector"
          dangerouslySetInnerHTML={{ __html: renderedSvgMarkup }}
        />
      </figure>
    );
  }

  return (
    <figure className="case-study-diagram" aria-label={accessibleDiagramLabel}>
      <pre className="case-study-code">
        <code>{diagramSource}</code>
      </pre>
      {renderingFailed && (
        <figcaption className="case-study-diagram-caption">
          Diagram source text displayed because the external Mermaid module at jsDelivr could
          not be loaded.
        </figcaption>
      )}
    </figure>
  );
}
