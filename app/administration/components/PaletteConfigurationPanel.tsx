"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HERITAGE_PIGMENTS,
  PALETTE_VARIABLE_LABELS,
} from "./administration_types";

type PaletteConfigurationPanelProperties = {
  paletteVariables: Record<string, string>;
  principleColorMap: Record<string, string>;
  hasUnsavedModifications: boolean;
  onPaletteVariableChange: (variableName: string, colorValue: string) => void;
  onPrincipleColorChange: (principleName: string, colorHex: string) => void;
  onPrincipleColorAdd: (principleName: string, colorHex: string) => void;
  onPrincipleColorRemove: (principleName: string) => void;
  onRevertModifications: () => void;
  onSavePalette: () => void;
};

export function PaletteConfigurationPanel({
  paletteVariables,
  principleColorMap,
  hasUnsavedModifications,
  onPaletteVariableChange,
  onPrincipleColorChange,
  onPrincipleColorAdd,
  onPrincipleColorRemove,
  onRevertModifications,
  onSavePalette,
}: PaletteConfigurationPanelProperties) {
  const [selectedTargetKey, setSelectedTargetKey] = useState<string | null>(null);
  const [pigmentSearchQuery, setPigmentSearchQuery] = useState("");
  const [newPrincipleName, setNewPrincipleName] = useState("");
  const [newPrincipleColorHex, setNewPrincipleColorHex] = useState("#005ea8");

  useEffect(() => {
    const handleSaveShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSavePalette();
      }
    };
    window.addEventListener("keydown", handleSaveShortcut);
    return () => window.removeEventListener("keydown", handleSaveShortcut);
  }, [onSavePalette]);

  const selectedTargetDescription = useMemo(() => {
    if (!selectedTargetKey) return null;
    const separatorIndex = selectedTargetKey.indexOf(":");
    const targetScope = selectedTargetKey.slice(0, separatorIndex);
    const identifier = selectedTargetKey.slice(separatorIndex + 1);
    if (targetScope === "palette") {
      return `${PALETTE_VARIABLE_LABELS[identifier] ?? identifier} (${identifier})`;
    }
    return `Principle: ${identifier}`;
  }, [selectedTargetKey]);

  const assignPigmentToTarget = (colorHex: string) => {
    if (!selectedTargetKey) return;
    const separatorIndex = selectedTargetKey.indexOf(":");
    const targetScope = selectedTargetKey.slice(0, separatorIndex);
    const identifier = selectedTargetKey.slice(separatorIndex + 1);
    if (targetScope === "palette") {
      onPaletteVariableChange(identifier, colorHex);
    } else if (targetScope === "principle") {
      onPrincipleColorChange(identifier, colorHex);
    }
  };

  const matchingPigments = useMemo(() => {
    const normalizedQuery = pigmentSearchQuery.trim().toLowerCase();
    if (!normalizedQuery) return HERITAGE_PIGMENTS;
    return HERITAGE_PIGMENTS.filter(
      (pigment) =>
        pigment.name.toLowerCase().includes(normalizedQuery) ||
        pigment.sherwinWilliamsNumber.toLowerCase().includes(normalizedQuery) ||
        pigment.colorHex.toLowerCase().includes(normalizedQuery),
    );
  }, [pigmentSearchQuery]);

  const handleAddPrincipleForm = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = newPrincipleName.trim();
    if (!trimmedName) return;
    onPrincipleColorAdd(trimmedName, newPrincipleColorHex);
    setNewPrincipleName("");
  };

  const previewSurfaceStyle = {
    background: paletteVariables["--paper"] || "var(--paper)",
    color: paletteVariables["--ink"] || "var(--ink)",
    borderColor: paletteVariables["--hairline"] || "var(--hairline)",
  } as React.CSSProperties;

  return (
    <div>
      <div className="administration-panel-header">
        <div>
          <h2>Palette Variables and Principle Colors</h2>
          <p>
            Light-mode CSS custom properties in <code>global_styles.css</code> and base
            hexadecimal colors in <code>principle_colors.json</code>.
          </p>
        </div>
        <div className="administration-panel-actions">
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
            onClick={onSavePalette}
          >
            {hasUnsavedModifications ? "Save Palette *" : "Save Palette"}
          </button>
        </div>
      </div>

      <div className="administration-palette-preview" style={previewSurfaceStyle}>
        <div>
          <p
            style={{
              margin: "0 0 0.35rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: paletteVariables["--muted"] || "var(--muted)",
            }}
          >
            Light Color Scheme Sample
          </p>
          <h3
            style={{
              margin: "0 0 0.45rem",
              fontFamily: "var(--font-serif)",
              fontSize: "1.65rem",
              fontWeight: 500,
              color: paletteVariables["--ink"] || "var(--ink)",
            }}
          >
            Technology in service of{" "}
            <span style={{ color: paletteVariables["--blue"] || "var(--blue)" }}>
              justice.
            </span>
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "0.88rem",
              lineHeight: 1.45,
              color: paletteVariables["--muted"] || "var(--muted)",
            }}
          >
            Foreground and background contrast across Paper, Paper Warm, Ink, Muted, and
            semantic accent tokens.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "0.95rem 1.05rem",
            borderRadius: "0.85rem",
            background: paletteVariables["--paper-warm"] || "var(--paper-warm)",
            border: `1px solid ${paletteVariables["--hairline"] || "var(--hairline)"}`,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {[
              {
                label: "Primary",
                background: paletteVariables["--ink"] || "var(--ink)",
                foreground: paletteVariables["--paper"] || "var(--paper)",
              },
              {
                label: "Blue",
                background: paletteVariables["--blue"] || "var(--blue)",
                foreground: paletteVariables["--white"] || "#ffffff",
              },
              {
                label: "Red",
                background: paletteVariables["--red"] || "var(--red)",
                foreground: paletteVariables["--white"] || "#ffffff",
              },
              {
                label: "Green",
                background: paletteVariables["--green"] || "var(--green)",
                foreground: paletteVariables["--white"] || "#ffffff",
              },
              {
                label: "Amber",
                background: paletteVariables["--amber"] || "var(--amber)",
                foreground: paletteVariables["--white"] || "#ffffff",
              },
            ].map((sample) => (
              <span
                key={sample.label}
                style={{
                  padding: "0.35rem 0.75rem",
                  borderRadius: "999px",
                  background: sample.background,
                  color: sample.foreground,
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                {sample.label}
              </span>
            ))}
          </div>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              color: paletteVariables["--blue-dark"] || "var(--blue-dark)",
            }}
          >
            Paper Warm surface · Blue Dark link token
          </span>
        </div>
      </div>

      <div
        className="administration-subsection"
        style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}
      >
        <div className="administration-subsection-header">
          <h3 className="administration-subsection-title">
            Light Color Scheme Variables
          </h3>
        </div>
        <div className="administration-swatch-grid">
          {Object.entries(PALETTE_VARIABLE_LABELS).map(([variableName, displayLabel]) => {
            const currentValue = paletteVariables[variableName] ?? "";
            const targetKey = `palette:${variableName}`;
            const isSelected = selectedTargetKey === targetKey;
            return (
              <div
                key={variableName}
                className={`administration-swatch-card ${isSelected ? "is-active" : ""}`}
                onClick={() => setSelectedTargetKey(targetKey)}
              >
                <div className="administration-label">
                  <span>{displayLabel}</span>
                  <span className="administration-label-hint">{variableName}</span>
                </div>
                <div className="administration-swatch-controls">
                  <input
                    type="color"
                    className="administration-color-input"
                    value={currentValue.startsWith("#") ? currentValue : "#000000"}
                    onFocus={() => setSelectedTargetKey(targetKey)}
                    onChange={(event) =>
                      onPaletteVariableChange(variableName, event.target.value)
                    }
                    aria-label={`${displayLabel} color selector`}
                  />
                  <input
                    type="text"
                    className="administration-input administration-input--monospace"
                    value={currentValue}
                    onFocus={() => setSelectedTargetKey(targetKey)}
                    onChange={(event) =>
                      onPaletteVariableChange(variableName, event.target.value)
                    }
                    aria-label={`${displayLabel} hexadecimal value`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="administration-subsection">
        <div className="administration-subsection-header">
          <h3 className="administration-subsection-title">
            Principle Base Colors ({Object.keys(principleColorMap).length})
          </h3>
        </div>
        <div className="administration-swatch-grid">
          {Object.entries(principleColorMap).map(([principleName, colorHex]) => {
            const targetKey = `principle:${principleName}`;
            const isSelected = selectedTargetKey === targetKey;
            return (
              <div
                key={principleName}
                className={`administration-swatch-card ${isSelected ? "is-active" : ""}`}
                onClick={() => setSelectedTargetKey(targetKey)}
              >
                <div className="administration-label">
                  <span style={{ color: "var(--ink)" }}>{principleName}</span>
                  <button
                    type="button"
                    className="administration-icon-button"
                    style={{ width: 22, height: 22, fontSize: "0.72rem" }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onPrincipleColorRemove(principleName);
                    }}
                    title={`Delete ${principleName}`}
                    aria-label={`Delete ${principleName}`}
                  >
                    ×
                  </button>
                </div>
                <div className="administration-swatch-controls">
                  <input
                    type="color"
                    className="administration-color-input"
                    value={colorHex.startsWith("#") ? colorHex : "#888888"}
                    onFocus={() => setSelectedTargetKey(targetKey)}
                    onChange={(event) =>
                      onPrincipleColorChange(principleName, event.target.value)
                    }
                    aria-label={`${principleName} color selector`}
                  />
                  <input
                    type="text"
                    className="administration-input administration-input--monospace"
                    value={colorHex}
                    onFocus={() => setSelectedTargetKey(targetKey)}
                    onChange={(event) =>
                      onPrincipleColorChange(principleName, event.target.value)
                    }
                    aria-label={`${principleName} hexadecimal value`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <form className="administration-inline-addition" onSubmit={handleAddPrincipleForm}>
          <input
            type="color"
            className="administration-color-input"
            style={{ width: "2.15rem", height: "2.15rem" }}
            value={newPrincipleColorHex}
            onChange={(event) => setNewPrincipleColorHex(event.target.value)}
            aria-label="New principle color"
          />
          <input
            type="text"
            className="administration-input"
            style={{ maxWidth: "16rem" }}
            placeholder='Principle name (for example, "justice")'
            value={newPrincipleName}
            onChange={(event) => setNewPrincipleName(event.target.value)}
          />
          <button
            type="submit"
            className="administration-button administration-button--ghost administration-button--compact"
            disabled={!newPrincipleName.trim()}
          >
            + Add Principle Color
          </button>
        </form>
      </div>

      <div className="administration-subsection">
        <div className="administration-subsection-header">
          <div>
            <h3 className="administration-subsection-title">
              Sherwin-Williams Historic Pigments (1820–1920)
            </h3>
            <p className="administration-metric-metadata" style={{ margin: "0.25rem 0 0" }}>
              {selectedTargetDescription ? (
                <>
                  Target field:{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    {selectedTargetDescription}
                  </strong>
                </>
              ) : (
                "No target field selected. Activate a variable or principle card above before selecting a pigment."
              )}
            </p>
          </div>
          <div className="administration-search-container" style={{ maxWidth: "15rem" }}>
            <input
              type="search"
              className="administration-search-input"
              placeholder="Filter pigments…"
              value={pigmentSearchQuery}
              onChange={(event) => setPigmentSearchQuery(event.target.value)}
              aria-label="Filter historic pigments"
            />
          </div>
        </div>

        <div className="administration-pigment-grid">
          {matchingPigments.map((pigment) => (
            <button
              key={pigment.sherwinWilliamsNumber}
              type="button"
              className="administration-pigment-button"
              disabled={!selectedTargetKey}
              onClick={() => assignPigmentToTarget(pigment.colorHex)}
              title={`${pigment.name} · SW ${pigment.sherwinWilliamsNumber} · ${pigment.colorHex}`}
            >
              <span
                className="administration-pigment-sample"
                style={{ background: pigment.colorHex }}
              />
              <span style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: "0.72rem",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {pigment.name}
                </span>
                <span className="administration-metric-metadata">
                  SW {pigment.sherwinWilliamsNumber}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
