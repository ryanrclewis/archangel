"use client";

import { useMemo, useState } from "react";
import {
  normalizeIdentifier,
  type EditorialTheme,
  type HeadlinePhraseRecord,
} from "./administration_types";

type ThemeConfigurationPanelProperties = {
  themes: EditorialTheme[];
  activeThemeIdentifier: string | null;
  allHeadlinePhrases: HeadlinePhraseRecord[];
  principleColorMap: Record<string, string>;
  imageFilenames: string[];
  onApplyTheme: (identifier: string) => Promise<void>;
  onSaveTheme: (theme: EditorialTheme) => Promise<void>;
  onDeleteTheme: (identifier: string) => Promise<void>;
};

export function ThemeConfigurationPanel({
  themes,
  activeThemeIdentifier,
  allHeadlinePhrases,
  principleColorMap,
  imageFilenames,
  onApplyTheme,
  onSaveTheme,
  onDeleteTheme,
}: ThemeConfigurationPanelProperties) {
  const [editingTheme, setEditingTheme] = useState<EditorialTheme | null>(null);
  const [newThemeName, setNewThemeName] = useState("");
  const [phraseFilterQuery, setPhraseFilterQuery] = useState("");
  const [pendingDeletionIdentifier, setPendingDeletionIdentifier] = useState<
    string | null
  >(null);

  const distinctPhraseTexts = useMemo(() => {
    const encounteredTexts = new Set<string>();
    const orderedTexts: string[] = [];
    for (const phrase of allHeadlinePhrases) {
      if (phrase.phraseText && !encounteredTexts.has(phrase.phraseText)) {
        encounteredTexts.add(phrase.phraseText);
        orderedTexts.push(phrase.phraseText);
      }
    }
    return orderedTexts;
  }, [allHeadlinePhrases]);

  const matchingPhraseTexts = useMemo(() => {
    const normalizedQuery = phraseFilterQuery.trim().toLowerCase();
    if (!normalizedQuery) return distinctPhraseTexts;
    return distinctPhraseTexts.filter((phraseText) =>
      phraseText.toLowerCase().includes(normalizedQuery),
    );
  }, [distinctPhraseTexts, phraseFilterQuery]);

  const handleCreateThemeForm = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = newThemeName.trim();
    const generatedIdentifier = normalizeIdentifier(trimmedName);
    if (!generatedIdentifier) return;
    setEditingTheme({
      identifier: generatedIdentifier,
      name: trimmedName,
      backgroundImageFilename: imageFilenames[0] ?? "",
      enabledPhraseTexts: [],
    });
    setNewThemeName("");
  };

  const duplicateEditorialTheme = (sourceTheme: EditorialTheme) => {
    const existingIdentifiers = new Set(themes.map((theme) => theme.identifier));
    let sequenceNumber = 1;
    let candidateIdentifier = normalizeIdentifier(
      `${sourceTheme.identifier}-duplicate-${sequenceNumber}`,
    );
    while (existingIdentifiers.has(candidateIdentifier)) {
      sequenceNumber += 1;
      candidateIdentifier = normalizeIdentifier(
        `${sourceTheme.identifier}-duplicate-${sequenceNumber}`,
      );
    }
    setEditingTheme({
      ...sourceTheme,
      identifier: candidateIdentifier,
      name: `${sourceTheme.name} (Duplicate ${sequenceNumber})`,
      enabledPhraseTexts: [...sourceTheme.enabledPhraseTexts],
    });
  };

  if (editingTheme) {
    return (
      <div>
        <div className="administration-editor-bar">
          <div className="administration-editor-bar-start">
            <button
              type="button"
              className="administration-button administration-button--ghost administration-button--compact"
              onClick={() => setEditingTheme(null)}
            >
              ← Return
            </button>
            <h2>Editing Editorial Theme: {editingTheme.name || "Untitled"}</h2>
          </div>
          <div className="administration-panel-actions">
            <button
              type="button"
              className="administration-button administration-button--primary"
              onClick={async () => {
                await onSaveTheme(editingTheme);
                setEditingTheme(null);
              }}
            >
              Save Editorial Theme
            </button>
          </div>
        </div>

        <div className="administration-field-grid">
          <div className="administration-field">
            <label className="administration-label" htmlFor="editorial-theme-name">
              Editorial Theme Name
            </label>
            <input
              id="editorial-theme-name"
              className="administration-input"
              value={editingTheme.name}
              onChange={(event) =>
                setEditingTheme({ ...editingTheme, name: event.target.value })
              }
            />
          </div>
          <div className="administration-field">
            <label className="administration-label" htmlFor="editorial-theme-identifier">
              Editorial Theme Identifier
            </label>
            <input
              id="editorial-theme-identifier"
              className="administration-input administration-input--monospace"
              value={editingTheme.identifier}
              onChange={(event) =>
                setEditingTheme({
                  ...editingTheme,
                  identifier: normalizeIdentifier(event.target.value),
                })
              }
            />
          </div>
        </div>

        <div className="administration-subsection">
          <div className="administration-subsection-header">
            <h3 className="administration-subsection-title">Background Image</h3>
            <span className="administration-metric-metadata">
              Selected: {editingTheme.backgroundImageFilename || "None"}
            </span>
          </div>
          <div className="administration-image-grid">
            {imageFilenames.map((filename) => {
              const isSelected = filename === editingTheme.backgroundImageFilename;
              return (
                <button
                  key={filename}
                  type="button"
                  className={`administration-image-card ${isSelected ? "is-active" : ""}`}
                  onClick={() =>
                    setEditingTheme({
                      ...editingTheme,
                      backgroundImageFilename: filename,
                    })
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/${filename}`} alt={filename} />
                  <span className="administration-image-caption">
                    {isSelected ? "✓ " : ""}
                    {filename}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="administration-subsection">
          <div className="administration-subsection-header">
            <div>
              <h3 className="administration-subsection-title">
                Enabled Headline Phrases ({editingTheme.enabledPhraseTexts.length} of{" "}
                {distinctPhraseTexts.length})
              </h3>
            </div>
            <div className="administration-panel-actions">
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={() =>
                  setEditingTheme({
                    ...editingTheme,
                    enabledPhraseTexts: [...distinctPhraseTexts],
                  })
                }
              >
                Select All
              </button>
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={() =>
                  setEditingTheme({ ...editingTheme, enabledPhraseTexts: [] })
                }
              >
                Clear Selection
              </button>
            </div>
          </div>

          <div className="administration-toolbar">
            <div className="administration-search-container">
              <input
                type="search"
                className="administration-search-input"
                placeholder="Filter headline phrases…"
                value={phraseFilterQuery}
                onChange={(event) => setPhraseFilterQuery(event.target.value)}
              />
            </div>
          </div>

          <div className="administration-phrase-selection-grid">
            {matchingPhraseTexts.map((phraseText) => {
              const isEnabled = editingTheme.enabledPhraseTexts.includes(phraseText);
              const principleKey = phraseText.replace(/[.,!?;:]+$/, "");
              const indicatorColor = principleColorMap[principleKey] ?? "var(--muted)";
              return (
                <label
                  key={phraseText}
                  className="administration-checkbox-control"
                  style={{
                    justifyContent: "flex-start",
                    opacity: isEnabled ? 1 : 0.65,
                    borderColor: isEnabled ? "var(--ink)" : "var(--hairline)",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={(event) =>
                      setEditingTheme({
                        ...editingTheme,
                        enabledPhraseTexts: event.target.checked
                          ? [...editingTheme.enabledPhraseTexts, phraseText]
                          : editingTheme.enabledPhraseTexts.filter(
                              (candidate) => candidate !== phraseText,
                            ),
                      })
                    }
                  />
                  <span
                    className="administration-color-indicator"
                    style={{ background: indicatorColor }}
                  />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {phraseText}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="administration-panel-header">
        <div>
          <h2>Editorial Themes</h2>
          <p>
            Named configurations in <code>themes.json</code> pairing a background image
            with an enabled subset of headline phrases.
          </p>
        </div>
      </div>

      <div className="administration-theme-grid">
        {themes.map((theme) => {
          const isActiveTheme = theme.identifier === activeThemeIdentifier;
          const isAwaitingDeletionConfirmation =
            pendingDeletionIdentifier === theme.identifier;
          return (
            <div
              key={theme.identifier}
              className={`administration-theme-card ${isActiveTheme ? "is-active" : ""}`}
            >
              <div className="administration-theme-thumbnail">
                {theme.backgroundImageFilename && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`/${theme.backgroundImageFilename}`}
                    alt={theme.name}
                  />
                )}
                {isActiveTheme && (
                  <span className="administration-theme-thumbnail-badge">
                    ✓ Active Editorial Theme
                  </span>
                )}
              </div>
              <div className="administration-theme-body">
                <div>
                  <h3>{theme.name}</h3>
                  <p className="administration-theme-metadata">
                    {theme.enabledPhraseTexts.length} phrases ·{" "}
                    {theme.backgroundImageFilename || "no image"}
                  </p>
                </div>

                {theme.enabledPhraseTexts.length > 0 && (
                  <div
                    className="administration-preset-badge-list"
                    style={{ marginTop: 0 }}
                  >
                    {theme.enabledPhraseTexts.slice(0, 6).map((phraseText) => {
                      const principleKey = phraseText.replace(/[.,!?;:]+$/, "");
                      return (
                        <span key={phraseText} className="administration-badge">
                          <span
                            className="administration-color-indicator"
                            style={{
                              background:
                                principleColorMap[principleKey] ?? "var(--muted)",
                            }}
                          />
                          {phraseText}
                        </span>
                      );
                    })}
                    {theme.enabledPhraseTexts.length > 6 && (
                      <span className="administration-badge">
                        +{theme.enabledPhraseTexts.length - 6} additional
                      </span>
                    )}
                  </div>
                )}

                <div className="administration-theme-footer">
                  {!isActiveTheme ? (
                    <button
                      type="button"
                      className="administration-button administration-button--primary administration-button--compact"
                      onClick={() => onApplyTheme(theme.identifier)}
                    >
                      Activate
                    </button>
                  ) : (
                    <span className="administration-badge administration-badge--green">
                      Active
                    </span>
                  )}

                  <button
                    type="button"
                    className="administration-button administration-button--ghost administration-button--compact"
                    onClick={() => setEditingTheme(theme)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="administration-button administration-button--ghost administration-button--compact"
                    onClick={() => duplicateEditorialTheme(theme)}
                  >
                    Duplicate
                  </button>

                  {isAwaitingDeletionConfirmation ? (
                    <>
                      <button
                        type="button"
                        className="administration-button administration-button--danger administration-button--compact"
                        onClick={async () => {
                          setPendingDeletionIdentifier(null);
                          await onDeleteTheme(theme.identifier);
                        }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="administration-button administration-button--ghost administration-button--compact"
                        onClick={() => setPendingDeletionIdentifier(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="administration-button administration-button--danger-ghost administration-button--compact"
                      onClick={() => setPendingDeletionIdentifier(theme.identifier)}
                      style={{ marginLeft: "auto" }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form className="administration-inline-addition" onSubmit={handleCreateThemeForm}>
        <input
          className="administration-input"
          style={{ maxWidth: "18rem" }}
          value={newThemeName}
          onChange={(event) => setNewThemeName(event.target.value)}
          placeholder="New editorial theme name…"
        />
        <button
          type="submit"
          className="administration-button administration-button--primary administration-button--compact"
          disabled={!newThemeName.trim()}
        >
          + Create Editorial Theme
        </button>
      </form>
    </div>
  );
}
