"use client";

import { useEffect, useMemo, useState } from "react";
import { computePhraseAccentVariables } from "@/app/utilities/principle_color_computation";
import type { HeadlinePhraseRecord } from "./administration_types";

type HeadlinePhrasePanelProperties = {
  phrases: HeadlinePhraseRecord[];
  principleColorMap: Record<string, string>;
  activeThemeName: string | null;
  activeThemePhraseTexts: string[] | null;
  hasUnsavedModifications: boolean;
  onPhrasesChange: (phrases: HeadlinePhraseRecord[]) => void;
  onPrincipleColorChange: (principleName: string, colorHex: string) => void;
  onSavePhrases: () => void;
  onRevertModifications: () => void;
  onOpenThemesSection: () => void;
};

export function HeadlinePhrasePanel({
  phrases,
  principleColorMap,
  activeThemeName,
  activeThemePhraseTexts,
  hasUnsavedModifications,
  onPhrasesChange,
  onPrincipleColorChange,
  onSavePhrases,
  onRevertModifications,
  onOpenThemesSection,
}: HeadlinePhrasePanelProperties) {
  const [stateFilter, setStateFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewSampleIndex, setPreviewSampleIndex] = useState(0);

  const enabledPhrases = useMemo(
    () => phrases.filter((phrase) => phrase.enabled !== false && phrase.phraseText.trim()),
    [phrases],
  );

  const previewPhraseSequence = useMemo(() => {
    if (activeThemePhraseTexts && activeThemePhraseTexts.length > 0) {
      return activeThemePhraseTexts.map((phraseText) => ({ phraseText }));
    }
    return enabledPhrases;
  }, [activeThemePhraseTexts, enabledPhrases]);

  useEffect(() => {
    if (previewPhraseSequence.length <= 1) return;
    const intervalHandle = window.setInterval(() => {
      setPreviewSampleIndex(
        (previousIndex) => (previousIndex + 1) % previewPhraseSequence.length,
      );
    }, 2400);
    return () => window.clearInterval(intervalHandle);
  }, [previewPhraseSequence.length]);

  useEffect(() => {
    const handleSaveShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSavePhrases();
      }
    };
    window.addEventListener("keydown", handleSaveShortcut);
    return () => window.removeEventListener("keydown", handleSaveShortcut);
  }, [onSavePhrases]);

  const updatePhraseField = (
    phraseIndex: number,
    fieldName: keyof HeadlinePhraseRecord,
    fieldValue: string | boolean,
  ) => {
    const updatedPhrases = [...phrases];
    updatedPhrases[phraseIndex] = {
      ...updatedPhrases[phraseIndex],
      [fieldName]: fieldValue,
    };
    onPhrasesChange(updatedPhrases);
  };

  const appendPhraseRecord = () =>
    onPhrasesChange([
      ...phrases,
      { phraseText: "", referenceUrl: "", enabled: true },
    ]);

  const removePhraseRecord = (targetIndex: number) =>
    onPhrasesChange(
      phrases.filter((_, candidateIndex) => candidateIndex !== targetIndex),
    );

  const reorderPhraseRecord = (sourceIndex: number, offset: -1 | 1) => {
    const destinationIndex = sourceIndex + offset;
    if (destinationIndex < 0 || destinationIndex >= phrases.length) return;
    const updatedPhrases = [...phrases];
    [updatedPhrases[sourceIndex], updatedPhrases[destinationIndex]] = [
      updatedPhrases[destinationIndex],
      updatedPhrases[sourceIndex],
    ];
    onPhrasesChange(updatedPhrases);
  };

  const filteredIndexedPhrases = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return phrases
      .map((phrase, index) => ({ phrase, index }))
      .filter(({ phrase }) => {
        const isEnabled = phrase.enabled !== false;
        if (stateFilter === "enabled" && !isEnabled) return false;
        if (stateFilter === "disabled" && isEnabled) return false;
        if (!normalizedQuery) return true;
        return (
          phrase.phraseText.toLowerCase().includes(normalizedQuery) ||
          (phrase.referenceUrl ?? "").toLowerCase().includes(normalizedQuery)
        );
      });
  }, [phrases, stateFilter, searchQuery]);

  const activePreviewPhrase =
    previewPhraseSequence.length > 0
      ? previewPhraseSequence[previewSampleIndex % previewPhraseSequence.length]
      : phrases[0];
  const previewText = activePreviewPhrase?.phraseText || "magnificent humanity.";
  const previewPrincipleKey = previewText.replace(/[.,!?;:]+$/, "");
  const previewAccentVariables = computePhraseAccentVariables(
    previewText,
    principleColorMap[previewPrincipleKey],
  );

  return (
    <div>
      <div className="administration-panel-header">
        <div>
          <h2>Headline Phrases</h2>
          <p>
            Sequential phrases, primary source URLs, and principle colors stored in{" "}
            <code>headline_phrases.json</code>.
          </p>
        </div>
        <div className="administration-panel-actions">
          <button
            type="button"
            className="administration-button administration-button--ghost"
            onClick={appendPhraseRecord}
          >
            + Add Phrase
          </button>
          {hasUnsavedModifications && (
            <button
              type="button"
              className="administration-button administration-button--ghost"
              onClick={onRevertModifications}
            >
              Revert
            </button>
          )}
          <button
            type="button"
            className="administration-button administration-button--primary"
            onClick={onSavePhrases}
          >
            {hasUnsavedModifications ? "Save Phrases *" : "Save Phrases"}
          </button>
        </div>
      </div>

      <div className="administration-phrase-preview">
        <span className="administration-metric-label">
          Introduction Heading Sample ·{" "}
          {activeThemeName
            ? `${activeThemeName} editorial theme (${previewPhraseSequence.length} phrases)`
            : `${enabledPhrases.length} enabled phrases`}
        </span>
        <p className="administration-phrase-headline">
          Technology in service of{" "}
          <span className="phrase-sequence-link" style={previewAccentVariables}>
            {previewText}
          </span>
        </p>
      </div>

      {activeThemeName && (
        <div className="administration-notice">
          <span>
            Active editorial theme <strong>{activeThemeName}</strong> determines the
            subset of phrases rendered on the index page.
          </span>
          <button
            type="button"
            className="administration-button administration-button--ghost administration-button--compact"
            onClick={onOpenThemesSection}
          >
            Open Editorial Themes →
          </button>
        </div>
      )}

      <div className="administration-toolbar">
        <div className="administration-search-container">
          <input
            type="search"
            className="administration-search-input"
            placeholder="Search phrases or URLs…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search headline phrases"
          />
          {searchQuery && (
            <button
              type="button"
              className="administration-search-clear-button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
            >
              ×
            </button>
          )}
        </div>

        <div className="administration-filter-group">
          <button
            type="button"
            className={`administration-filter-button ${stateFilter === "all" ? "is-active" : ""}`}
            onClick={() => setStateFilter("all")}
          >
            All ({phrases.length})
          </button>
          <button
            type="button"
            className={`administration-filter-button ${stateFilter === "enabled" ? "is-active" : ""}`}
            onClick={() => setStateFilter("enabled")}
          >
            Enabled ({enabledPhrases.length})
          </button>
          <button
            type="button"
            className={`administration-filter-button ${stateFilter === "disabled" ? "is-active" : ""}`}
            onClick={() => setStateFilter("disabled")}
          >
            Disabled ({phrases.length - enabledPhrases.length})
          </button>
        </div>
      </div>

      <div className="administration-repeater">
        {filteredIndexedPhrases.map(({ phrase, index }) => {
          const principleKey = phrase.phraseText.replace(/[.,!?;:]+$/, "");
          const colorHex = principleColorMap[principleKey] ?? "#888888";
          const isEnabled = phrase.enabled !== false;
          const canReorder = stateFilter === "all" && !searchQuery.trim();

          return (
            <div
              key={index}
              className={`administration-phrase-row ${!isEnabled ? "is-disabled" : ""}`}
            >
              <input
                type="color"
                className="administration-color-input"
                style={{ width: "2.2rem", height: "2.2rem" }}
                value={colorHex.startsWith("#") ? colorHex : "#888888"}
                title={`Color for "${principleKey || "phrase"}"`}
                onChange={(event) => {
                  if (principleKey) {
                    onPrincipleColorChange(principleKey, event.target.value);
                  }
                }}
              />
              <input
                className="administration-input"
                placeholder="Phrase text (for example, justice.)"
                value={phrase.phraseText}
                onChange={(event) =>
                  updatePhraseField(index, "phraseText", event.target.value)
                }
              />
              <input
                className="administration-input administration-input--monospace"
                placeholder="Primary source URL (optional)"
                value={phrase.referenceUrl ?? ""}
                onChange={(event) =>
                  updatePhraseField(index, "referenceUrl", event.target.value)
                }
              />
              <div className="administration-phrase-controls">
                {phrase.referenceUrl && (
                  <a
                    href={phrase.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="administration-icon-button"
                    title="Open primary source URL"
                  >
                    ↗
                  </a>
                )}
                <button
                  type="button"
                  className={`administration-filter-button ${isEnabled ? "is-active" : ""}`}
                  style={{ minHeight: 30, padding: "0.2rem 0.65rem" }}
                  onClick={() => updatePhraseField(index, "enabled", !isEnabled)}
                  title={isEnabled ? "Disable phrase" : "Enable phrase"}
                >
                  {isEnabled ? "Enabled" : "Disabled"}
                </button>
                {canReorder && (
                  <>
                    <button
                      type="button"
                      className="administration-icon-button"
                      disabled={index === 0}
                      onClick={() => reorderPhraseRecord(index, -1)}
                      title="Move upward"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="administration-icon-button"
                      disabled={index === phrases.length - 1}
                      onClick={() => reorderPhraseRecord(index, 1)}
                      title="Move downward"
                    >
                      ↓
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="administration-icon-button"
                  onClick={() => removePhraseRecord(index)}
                  title="Delete phrase"
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
