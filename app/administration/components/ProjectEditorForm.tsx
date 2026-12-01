"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ACCENT_TONE_OPTIONS,
  CATEGORY_OPTIONS,
  OPERATIONAL_STATUS_OPTIONS,
  normalizeIdentifier,
  type AccentTone,
  type Project,
  type ProjectEmbeddedFrame,
  type ProjectExternalReference,
  type ProjectOperationalStatus,
  type ProjectOrganization,
} from "./administration_types";

type ProjectEditorFormProperties = {
  project: Project;
  isNewRecord: boolean;
  existingIdentifiers: string[];
  principleColorMap: Record<string, string>;
  onSaveProject: (project: Project, originalIdentifier: string) => void;
  onCancelEditing: () => void;
};

export function ProjectEditorForm({
  project,
  isNewRecord,
  existingIdentifiers,
  principleColorMap,
  onSaveProject,
  onCancelEditing,
}: ProjectEditorFormProperties) {
  const [draftProject, setDraftProject] = useState<Project>({ ...project });
  const [identifierManuallyEdited, setIdentifierManuallyEdited] = useState(
    !isNewRecord && Boolean(project.identifier),
  );
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const originalIdentifier = project.identifier;

  const hasUnsavedModifications = useMemo(
    () => JSON.stringify(draftProject) !== JSON.stringify(project),
    [draftProject, project],
  );

  const updateField = <FieldKey extends keyof Project>(
    fieldKey: FieldKey,
    fieldValue: Project[FieldKey],
  ) => {
    setValidationMessage(null);
    setDraftProject((previousDraft) => ({ ...previousDraft, [fieldKey]: fieldValue }));
  };

  const handleNameInput = (updatedName: string) => {
    setValidationMessage(null);
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      name: updatedName,
      identifier:
        !identifierManuallyEdited && isNewRecord
          ? normalizeIdentifier(updatedName)
          : previousDraft.identifier,
    }));
  };

  const submitProjectRecord = () => {
    const normalizedIdentifier = normalizeIdentifier(draftProject.identifier);
    if (!normalizedIdentifier) {
      setValidationMessage("Project identifier is required.");
      return;
    }
    if (!draftProject.name.trim()) {
      setValidationMessage("Project name is required.");
      return;
    }
    const hasIdentifierCollision = existingIdentifiers.some(
      (existingIdentifier) =>
        existingIdentifier === normalizedIdentifier &&
        (isNewRecord || existingIdentifier !== originalIdentifier),
    );
    if (hasIdentifierCollision) {
      setValidationMessage(
        `Project identifier "${normalizedIdentifier}" is already assigned to another record.`,
      );
      return;
    }

    const sanitizedEmbeddedFrame = draftProject.embeddedFrame?.sourceUrl?.trim()
      ? draftProject.embeddedFrame
      : undefined;
    const sanitizedExternalReferences = (
      draftProject.externalReferences ?? []
    ).filter((reference) => reference.label.trim() && reference.url.trim());
    const sanitizedCapabilities = (draftProject.capabilities ?? []).filter(
      (capability) => capability.trim(),
    );
    const sanitizedOrganizations = (draftProject.organizations ?? []).filter(
      (organization) => organization.name.trim(),
    );
    const sanitizedPrinciples = (draftProject.principles ?? []).filter((principle) =>
      principle.name.trim(),
    );
    const sanitizedRevisionNotes = (draftProject.revisionNotes ?? []).filter((note) =>
      note.trim(),
    );

    onSaveProject(
      {
        ...draftProject,
        identifier: normalizedIdentifier,
        name: draftProject.name.trim(),
        symbol: draftProject.symbol?.trim() ? draftProject.symbol.trim() : undefined,
        summary: draftProject.summary?.trim()
          ? draftProject.summary.trim()
          : undefined,
        primaryUrl: draftProject.primaryUrl?.trim()
          ? draftProject.primaryUrl.trim()
          : undefined,
        embeddedFrame: sanitizedEmbeddedFrame,
        externalReferences: sanitizedExternalReferences.length
          ? sanitizedExternalReferences
          : undefined,
        capabilities: sanitizedCapabilities.length
          ? sanitizedCapabilities
          : undefined,
        organizations: sanitizedOrganizations.length
          ? sanitizedOrganizations
          : undefined,
        principles: sanitizedPrinciples.length ? sanitizedPrinciples : undefined,
        caseStudy: draftProject.caseStudy?.trim()
          ? draftProject.caseStudy
          : undefined,
        requiresRevision: draftProject.requiresRevision || undefined,
        revisionNotes: sanitizedRevisionNotes.length
          ? sanitizedRevisionNotes
          : undefined,
      },
      originalIdentifier,
    );
  };

  useEffect(() => {
    const handleSaveShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        submitProjectRecord();
      }
    };
    window.addEventListener("keydown", handleSaveShortcut);
    return () => window.removeEventListener("keydown", handleSaveShortcut);
  });

  const updateOrganization = (
    organizationIndex: number,
    fieldKey: keyof ProjectOrganization,
    fieldValue: string,
  ) =>
    setDraftProject((previousDraft) => {
      const organizations = [...(previousDraft.organizations ?? [])];
      organizations[organizationIndex] = {
        ...organizations[organizationIndex],
        [fieldKey]: fieldValue,
      };
      return { ...previousDraft, organizations };
    });

  const appendOrganization = () =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      organizations: [
        ...(previousDraft.organizations ?? []),
        { name: "", accentTone: "muted" },
      ],
    }));

  const removeOrganization = (organizationIndex: number) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      organizations: (previousDraft.organizations ?? []).filter(
        (_, candidateIndex) => candidateIndex !== organizationIndex,
      ),
    }));

  const updatePrincipleName = (principleIndex: number, principleName: string) =>
    setDraftProject((previousDraft) => {
      const principles = [...(previousDraft.principles ?? [])];
      principles[principleIndex] = {
        ...principles[principleIndex],
        name: principleName,
      };
      return { ...previousDraft, principles };
    });

  const appendPrinciple = (principleName = "") =>
    setDraftProject((previousDraft) => {
      if (
        principleName &&
        (previousDraft.principles ?? []).some(
          (principle) => principle.name === principleName,
        )
      ) {
        return previousDraft;
      }
      return {
        ...previousDraft,
        principles: [...(previousDraft.principles ?? []), { name: principleName }],
      };
    });

  const removePrinciple = (principleIndex: number) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      principles: (previousDraft.principles ?? []).filter(
        (_, candidateIndex) => candidateIndex !== principleIndex,
      ),
    }));

  const updateCapability = (capabilityIndex: number, capabilityText: string) =>
    setDraftProject((previousDraft) => {
      const capabilities = [...(previousDraft.capabilities ?? [])];
      capabilities[capabilityIndex] = capabilityText;
      return { ...previousDraft, capabilities };
    });

  const appendCapability = () =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      capabilities: [...(previousDraft.capabilities ?? []), ""],
    }));

  const removeCapability = (capabilityIndex: number) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      capabilities: (previousDraft.capabilities ?? []).filter(
        (_, candidateIndex) => candidateIndex !== capabilityIndex,
      ),
    }));

  const updateExternalReference = (
    referenceIndex: number,
    fieldKey: keyof ProjectExternalReference,
    fieldValue: string,
  ) =>
    setDraftProject((previousDraft) => {
      const externalReferences = [...(previousDraft.externalReferences ?? [])];
      externalReferences[referenceIndex] = {
        ...externalReferences[referenceIndex],
        [fieldKey]: fieldValue,
      };
      return { ...previousDraft, externalReferences };
    });

  const appendExternalReference = () =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      externalReferences: [
        ...(previousDraft.externalReferences ?? []),
        { label: "", url: "" },
      ],
    }));

  const removeExternalReference = (referenceIndex: number) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      externalReferences: (previousDraft.externalReferences ?? []).filter(
        (_, candidateIndex) => candidateIndex !== referenceIndex,
      ),
    }));

  const updateEmbeddedFrame = (
    fieldKey: keyof ProjectEmbeddedFrame,
    fieldValue: string | number | undefined,
  ) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      embeddedFrame: {
        ...(previousDraft.embeddedFrame ?? { sourceUrl: "" }),
        [fieldKey]: fieldValue,
      },
    }));

  const updateRevisionNote = (noteIndex: number, noteText: string) =>
    setDraftProject((previousDraft) => {
      const revisionNotes = [...(previousDraft.revisionNotes ?? [])];
      revisionNotes[noteIndex] = noteText;
      return { ...previousDraft, revisionNotes };
    });

  const appendRevisionNote = () =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      requiresRevision: true,
      revisionNotes: [...(previousDraft.revisionNotes ?? []), ""],
    }));

  const removeRevisionNote = (noteIndex: number) =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      revisionNotes: (previousDraft.revisionNotes ?? []).filter(
        (_, candidateIndex) => candidateIndex !== noteIndex,
      ),
    }));

  const clearRevisionStatus = () =>
    setDraftProject((previousDraft) => ({
      ...previousDraft,
      requiresRevision: false,
      revisionNotes: [],
    }));

  const previewAccentTone = draftProject.organizations?.[0]?.accentTone ?? "muted";
  const definedPrincipleNames = Object.keys(principleColorMap);

  return (
    <div>
      <div className="administration-editor-bar">
        <div className="administration-editor-bar-start">
          <button
            type="button"
            className="administration-button administration-button--ghost administration-button--compact"
            onClick={onCancelEditing}
          >
            ← Return
          </button>
          <h2>{draftProject.name || "New Project Record"}</h2>
          {hasUnsavedModifications && (
            <span className="administration-badge administration-badge--amber">
              Modified
            </span>
          )}
        </div>
        <div className="administration-panel-actions">
          {!isNewRecord && !draftProject.unpublished && draftProject.identifier && (
            <a
              href={`/projects/${draftProject.identifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="administration-button administration-button--ghost administration-button--compact"
            >
              Open Public Route ↗
            </a>
          )}
          <button
            type="button"
            className="administration-button administration-button--primary"
            onClick={submitProjectRecord}
          >
            Save Project Record
          </button>
        </div>
      </div>

      {validationMessage && (
        <div
          className="administration-notice"
          style={{ borderColor: "var(--red)", color: "var(--red)" }}
          role="alert"
        >
          <span>{validationMessage}</span>
        </div>
      )}

      <div className="administration-editor-layout">
        <div>
          <div className="administration-field-grid">
            <div className="administration-field">
              <label className="administration-label" htmlFor="project-name-input">
                Name
              </label>
              <input
                id="project-name-input"
                className="administration-input"
                value={draftProject.name}
                placeholder="for example, SaintsTombs"
                onChange={(event) => handleNameInput(event.target.value)}
              />
            </div>

            <div className="administration-field">
              <label
                className="administration-label"
                htmlFor="project-identifier-input"
              >
                <span>Identifier</span>
                <span className="administration-label-hint">
                  /projects/{draftProject.identifier || "identifier"}
                </span>
              </label>
              <input
                id="project-identifier-input"
                className="administration-input administration-input--monospace"
                value={draftProject.identifier}
                placeholder="hyphen-delimited-identifier"
                onChange={(event) => {
                  setIdentifierManuallyEdited(true);
                  updateField("identifier", event.target.value);
                }}
              />
            </div>

            <div className="administration-field">
              <label className="administration-label" htmlFor="project-category-select">
                Category
              </label>
              <select
                id="project-category-select"
                className="administration-select"
                value={draftProject.category ?? ""}
                onChange={(event) =>
                  updateField("category", event.target.value || undefined)
                }
              >
                <option value="">(Unassigned)</option>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.identifier} value={option.identifier}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="administration-field">
              <label className="administration-label" htmlFor="project-status-select">
                Operational Status
              </label>
              <select
                id="project-status-select"
                className="administration-select"
                value={draftProject.operationalStatus}
                onChange={(event) =>
                  updateField(
                    "operationalStatus",
                    event.target.value as ProjectOperationalStatus,
                  )
                }
              >
                {OPERATIONAL_STATUS_OPTIONS.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="administration-field">
              <label
                className="administration-label"
                htmlFor="project-system-type-input"
              >
                System Type
              </label>
              <input
                id="project-system-type-input"
                className="administration-input"
                value={draftProject.systemType}
                placeholder="for example, Web Application, iOS Application"
                onChange={(event) => updateField("systemType", event.target.value)}
              />
            </div>

            <div className="administration-field">
              <label
                className="administration-label"
                htmlFor="project-release-date-input"
              >
                <span>Release Date</span>
                <span className="administration-label-hint">for example, Jan 2026</span>
              </label>
              <input
                id="project-release-date-input"
                className="administration-input"
                value={draftProject.releaseDate ?? ""}
                placeholder="Month YYYY"
                onChange={(event) => updateField("releaseDate", event.target.value)}
              />
            </div>

            <div className="administration-field">
              <label
                className="administration-label"
                htmlFor="project-primary-url-input"
              >
                Primary URL
              </label>
              <input
                id="project-primary-url-input"
                className="administration-input administration-input--monospace"
                value={draftProject.primaryUrl ?? ""}
                placeholder="https://..."
                onChange={(event) => updateField("primaryUrl", event.target.value)}
              />
            </div>

            <div className="administration-field">
              <label className="administration-label" htmlFor="project-version-input">
                Version (optional)
              </label>
              <input
                id="project-version-input"
                className="administration-input administration-input--monospace"
                value={draftProject.version ?? ""}
                placeholder="for example, 1.2.0"
                onChange={(event) =>
                  updateField("version", event.target.value || undefined)
                }
              />
            </div>

            <div className="administration-field">
              <label className="administration-label" htmlFor="project-symbol-input">
                <span>Symbol</span>
                <span className="administration-label-hint">
                  Displayed on navigation and cards
                </span>
              </label>
              <input
                id="project-symbol-input"
                className="administration-input"
                value={draftProject.symbol ?? ""}
                placeholder="for example, 🏛️"
                onChange={(event) =>
                  updateField("symbol", event.target.value || undefined)
                }
              />
            </div>

            <div className="administration-field administration-field--full">
              <label className="administration-label" htmlFor="project-summary-input">
                <span>Summary</span>
                <span className="administration-label-hint">
                  Single-sentence summary displayed on project summary cards
                </span>
              </label>
              <input
                id="project-summary-input"
                className="administration-input"
                value={draftProject.summary ?? ""}
                placeholder="Single-sentence factual summary of the system…"
                onChange={(event) =>
                  updateField("summary", event.target.value || undefined)
                }
              />
            </div>

            <div className="administration-field administration-field--full">
              <label
                className="administration-label"
                htmlFor="project-description-textarea"
              >
                <span>Description</span>
                <span className="administration-label-hint">
                  Displayed in the project detail header
                </span>
              </label>
              <textarea
                id="project-description-textarea"
                className="administration-textarea"
                value={draftProject.description}
                placeholder="Factual description of system scope, architecture, and measured outcomes…"
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>

            <div className="administration-field administration-field--full">
              <label
                className="administration-label"
                htmlFor="project-case-study-textarea"
              >
                <span>Case Study (Markdown, optional)</span>
                <span className="administration-label-hint">
                  Supports tables, notices, figures, and Mermaid diagrams
                </span>
              </label>
              <textarea
                id="project-case-study-textarea"
                className="administration-textarea administration-input--monospace"
                style={{ minHeight: "11rem" }}
                value={draftProject.caseStudy ?? ""}
                placeholder="Structured Markdown case study rendered on /projects/[identifier]…"
                onChange={(event) =>
                  updateField("caseStudy", event.target.value || undefined)
                }
              />
            </div>
          </div>

          <div className="administration-checkbox-row">
            <label className="administration-checkbox-control">
              <input
                type="checkbox"
                checked={Boolean(draftProject.unpublished)}
                onChange={(event) => updateField("unpublished", event.target.checked)}
              />
              <span>Unpublished</span>
            </label>

            <label className="administration-checkbox-control">
              <input
                type="checkbox"
                checked={Boolean(draftProject.featured)}
                onChange={(event) => updateField("featured", event.target.checked)}
              />
              <span>Featured on index page</span>
            </label>

            <label className="administration-checkbox-control">
              <input
                type="checkbox"
                checked={Boolean(draftProject.archived)}
                onChange={(event) => updateField("archived", event.target.checked)}
              />
              <span>Archived</span>
            </label>

            <label className="administration-checkbox-control">
              <input
                type="checkbox"
                checked={Boolean(draftProject.requiresRevision)}
                onChange={(event) =>
                  updateField("requiresRevision", event.target.checked)
                }
              />
              <span>Requires revision</span>
            </label>
          </div>

          {draftProject.featured && (
            <div className="administration-field-grid">
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-featured-sequence-input"
                >
                  Featured Sequence
                </label>
                <input
                  id="project-featured-sequence-input"
                  type="number"
                  className="administration-input administration-input--monospace"
                  value={draftProject.featuredSequence ?? 0}
                  onChange={(event) =>
                    updateField("featuredSequence", Number(event.target.value))
                  }
                />
              </div>
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-demonstrated-capability-input"
                >
                  Demonstrated Capability
                </label>
                <input
                  id="project-demonstrated-capability-input"
                  className="administration-input"
                  value={draftProject.demonstratedCapability ?? ""}
                  placeholder="Technical capability demonstrated by this project"
                  onChange={(event) =>
                    updateField(
                      "demonstratedCapability",
                      event.target.value || undefined,
                    )
                  }
                />
              </div>
            </div>
          )}

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">
                Organizations and Accent Tone
              </h3>
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={appendOrganization}
              >
                + Add Organization
              </button>
            </div>
            <div className="administration-repeater">
              {(draftProject.organizations ?? []).map(
                (organization, organizationIndex) => (
                  <div key={organizationIndex} className="administration-repeater-row">
                    <input
                      className="administration-input"
                      placeholder="Organization name"
                      value={organization.name}
                      onChange={(event) =>
                        updateOrganization(
                          organizationIndex,
                          "name",
                          event.target.value,
                        )
                      }
                    />
                    <select
                      className="administration-select"
                      style={{ width: "8.5rem", flexShrink: 0 }}
                      value={organization.accentTone ?? "muted"}
                      onChange={(event) =>
                        updateOrganization(
                          organizationIndex,
                          "accentTone",
                          event.target.value as AccentTone,
                        )
                      }
                      aria-label="Organization accent tone"
                    >
                      {ACCENT_TONE_OPTIONS.map((toneOption) => (
                        <option key={toneOption} value={toneOption}>
                          {toneOption}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="administration-icon-button"
                      onClick={() => removeOrganization(organizationIndex)}
                      title="Remove organization"
                    >
                      ×
                    </button>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">Principles</h3>
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={() => appendPrinciple("")}
              >
                + Add Principle
              </button>
            </div>
            <div className="administration-repeater">
              {(draftProject.principles ?? []).map((principle, principleIndex) => (
                <div key={principleIndex} className="administration-repeater-row">
                  <span
                    className="administration-color-indicator"
                    style={{
                      background:
                        principle.colorHex ??
                        principleColorMap[principle.name] ??
                        "var(--muted)",
                      width: "0.9rem",
                      height: "0.9rem",
                    }}
                  />
                  <input
                    className="administration-input"
                    list="administration-principle-datalist"
                    placeholder="Principle name (for example, dignity)"
                    value={principle.name}
                    onChange={(event) =>
                      updatePrincipleName(principleIndex, event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="administration-icon-button"
                    onClick={() => removePrinciple(principleIndex)}
                    title="Remove principle"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <datalist id="administration-principle-datalist">
              {definedPrincipleNames.map((principleName) => (
                <option key={principleName} value={principleName} />
              ))}
            </datalist>
            {definedPrincipleNames.length > 0 && (
              <div className="administration-preset-badge-list">
                {definedPrincipleNames.slice(0, 14).map((principleName) => (
                  <button
                    key={principleName}
                    type="button"
                    className="administration-preset-badge"
                    onClick={() => appendPrinciple(principleName)}
                    title={`Add "${principleName}"`}
                  >
                    <span
                      className="administration-color-indicator"
                      style={{ background: principleColorMap[principleName] }}
                    />
                    + {principleName}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">Capabilities</h3>
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={appendCapability}
              >
                + Add Capability
              </button>
            </div>
            <div className="administration-repeater">
              {(draftProject.capabilities ?? []).map((capability, capabilityIndex) => (
                <div key={capabilityIndex} className="administration-repeater-row">
                  <input
                    className="administration-input"
                    placeholder="Measured or implemented capability…"
                    value={capability}
                    onChange={(event) =>
                      updateCapability(capabilityIndex, event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="administration-icon-button"
                    onClick={() => removeCapability(capabilityIndex)}
                    title="Remove capability"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">
                External References (optional)
              </h3>
              <button
                type="button"
                className="administration-button administration-button--ghost administration-button--compact"
                onClick={appendExternalReference}
              >
                + Add External Reference
              </button>
            </div>
            <div className="administration-repeater">
              {(draftProject.externalReferences ?? []).map(
                (reference, referenceIndex) => (
                  <div key={referenceIndex} className="administration-repeater-row">
                    <input
                      className="administration-input"
                      style={{ maxWidth: "13rem" }}
                      placeholder="Label"
                      value={reference.label}
                      onChange={(event) =>
                        updateExternalReference(
                          referenceIndex,
                          "label",
                          event.target.value,
                        )
                      }
                    />
                    <input
                      className="administration-input administration-input--monospace"
                      placeholder="https://..."
                      value={reference.url}
                      onChange={(event) =>
                        updateExternalReference(
                          referenceIndex,
                          "url",
                          event.target.value,
                        )
                      }
                    />
                    <button
                      type="button"
                      className="administration-icon-button"
                      onClick={() => removeExternalReference(referenceIndex)}
                      title="Remove external reference"
                    >
                      ×
                    </button>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">
                Embedded Frame and Academic Metadata (optional)
              </h3>
            </div>
            <div className="administration-field-grid">
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-embed-source-input"
                >
                  Embedded Frame Source URL
                </label>
                <input
                  id="project-embed-source-input"
                  className="administration-input administration-input--monospace"
                  value={draftProject.embeddedFrame?.sourceUrl ?? ""}
                  placeholder="https://..."
                  onChange={(event) =>
                    updateEmbeddedFrame("sourceUrl", event.target.value)
                  }
                />
              </div>
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-embed-title-input"
                >
                  Embedded Frame Title
                </label>
                <input
                  id="project-embed-title-input"
                  className="administration-input"
                  value={draftProject.embeddedFrame?.title ?? ""}
                  onChange={(event) =>
                    updateEmbeddedFrame("title", event.target.value)
                  }
                />
              </div>
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-embed-width-input"
                >
                  Embedded Frame Width (pixels)
                </label>
                <input
                  id="project-embed-width-input"
                  type="number"
                  className="administration-input administration-input--monospace"
                  value={draftProject.embeddedFrame?.widthPixels ?? ""}
                  onChange={(event) =>
                    updateEmbeddedFrame(
                      "widthPixels",
                      event.target.value ? Number(event.target.value) : undefined,
                    )
                  }
                />
              </div>
              <div className="administration-field">
                <label
                  className="administration-label"
                  htmlFor="project-embed-height-input"
                >
                  Embedded Frame Height (pixels)
                </label>
                <input
                  id="project-embed-height-input"
                  type="number"
                  className="administration-input administration-input--monospace"
                  value={draftProject.embeddedFrame?.heightPixels ?? ""}
                  onChange={(event) =>
                    updateEmbeddedFrame(
                      "heightPixels",
                      event.target.value ? Number(event.target.value) : undefined,
                    )
                  }
                />
              </div>
              <div className="administration-field administration-field--full">
                <label
                  className="administration-label"
                  htmlFor="project-academic-degree-input"
                >
                  Academic Degree (research category)
                </label>
                <input
                  id="project-academic-degree-input"
                  className="administration-input"
                  value={draftProject.academicDegree ?? ""}
                  placeholder="Optional degree attribution"
                  onChange={(event) =>
                    updateField("academicDegree", event.target.value || undefined)
                  }
                />
              </div>
            </div>
          </div>

          <div className="administration-subsection">
            <div className="administration-subsection-header">
              <h3 className="administration-subsection-title">
                Revision Notes (Internal)
              </h3>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {(draftProject.requiresRevision ||
                  (draftProject.revisionNotes ?? []).length > 0) && (
                  <button
                    type="button"
                    className="administration-button administration-button--ghost administration-button--compact"
                    onClick={clearRevisionStatus}
                  >
                    ✓ Clear Revision Flag
                  </button>
                )}
                <button
                  type="button"
                  className="administration-button administration-button--ghost administration-button--compact"
                  onClick={appendRevisionNote}
                >
                  + Add Revision Note
                </button>
              </div>
            </div>
            <div className="administration-repeater">
              {(draftProject.revisionNotes ?? []).map((noteText, noteIndex) => (
                <div
                  key={noteIndex}
                  className="administration-repeater-row"
                  style={{ alignItems: "flex-start" }}
                >
                  <textarea
                    className="administration-textarea"
                    style={{ minHeight: "3.75rem", fontSize: "0.84rem" }}
                    placeholder="Missing documentation or verification item…"
                    value={noteText}
                    onChange={(event) =>
                      updateRevisionNote(noteIndex, event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="administration-icon-button"
                    onClick={() => removeRevisionNote(noteIndex)}
                    title="Resolve and remove revision note"
                    aria-label="Remove revision note"
                    style={{ marginTop: "0.35rem" }}
                  >
                    ✓
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside
          className="administration-preview-sidebar"
          aria-label="Summary card preview and revision notes"
        >
          {(draftProject.requiresRevision ||
            (draftProject.revisionNotes ?? []).filter((note) => note.trim()).length >
              0) && (
            <div className="administration-revision-panel">
              <div className="administration-revision-header">
                <p
                  className="administration-preview-label"
                  style={{ margin: 0, color: "var(--amber)" }}
                >
                  Requires Revision
                </p>
                <button
                  type="button"
                  className="administration-button administration-button--ghost administration-button--compact"
                  onClick={clearRevisionStatus}
                  title="Clear revision notes and flag"
                >
                  ✓ Clear
                </button>
              </div>
              {(draftProject.revisionNotes ?? []).filter((note) => note.trim()).length >
              0 ? (
                <ul className="administration-revision-sidebar-list">
                  {(draftProject.revisionNotes ?? []).map((noteText, noteIndex) =>
                    noteText.trim() ? (
                      <li
                        key={noteIndex}
                        className="administration-revision-sidebar-item"
                      >
                        <button
                          type="button"
                          className="administration-revision-resolve-button"
                          onClick={() => removeRevisionNote(noteIndex)}
                          title="Resolve revision note"
                          aria-label={`Resolve revision note: ${noteText}`}
                        >
                          ✓
                        </button>
                        <span>{noteText}</span>
                      </li>
                    ) : null,
                  )}
                </ul>
              ) : (
                <p
                  className="administration-metric-metadata"
                  style={{ margin: "0.5rem 0 0" }}
                >
                  Zero revision notes remain on this record.
                </p>
              )}
            </div>
          )}

          <div className="administration-preview-card">
            <p className="administration-preview-label">Summary Card Sample</p>
            <div
              className="administration-preview-artwork"
              data-tone={previewAccentTone}
            >
              <span className="administration-preview-artwork-category">
                {draftProject.category
                  ? draftProject.category.toUpperCase()
                  : "PROJECT"}
              </span>
              <div className="administration-preview-artwork-footer">
                <strong>{(draftProject.name || "A").slice(0, 1).toUpperCase()}</strong>
                {draftProject.symbol && (
                  <span
                    className="administration-preview-artwork-symbol"
                    aria-hidden="true"
                  >
                    {draftProject.symbol}
                  </span>
                )}
              </div>
            </div>
            <div
              className="category-project-metadata"
              style={{ marginBottom: "0.45rem" }}
            >
              <span>{draftProject.systemType || "System Type"}</span>
              <span className="operational-status-label">
                {draftProject.operationalStatus}
              </span>
            </div>
            <h3
              style={{
                margin: "0 0 0.4rem",
                fontSize: "1.15rem",
                fontWeight: 600,
              }}
            >
              {draftProject.name || "Untitled Project"}
            </h3>
            <p
              style={{
                margin: "0 0 0.85rem",
                color: "var(--muted)",
                fontSize: "0.85rem",
                lineHeight: 1.45,
              }}
            >
              {draftProject.summary ||
                draftProject.description ||
                "Summary text is empty."}
            </p>
            {(draftProject.principles ?? []).filter((principle) =>
              principle.name.trim(),
            ).length > 0 && (
              <div
                className="administration-preset-badge-list"
                style={{ marginTop: 0, marginBottom: "0.85rem" }}
              >
                {(draftProject.principles ?? [])
                  .filter((principle) => principle.name.trim())
                  .map((principle, principleIndex) => (
                    <span key={principleIndex} className="administration-badge">
                      <span
                        className="administration-color-indicator"
                        style={{
                          background:
                            principle.colorHex ??
                            principleColorMap[principle.name] ??
                            "var(--muted)",
                        }}
                      />
                      {principle.name}
                    </span>
                  ))}
              </div>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span className="category-project-action">View project ↗</span>
              {draftProject.unpublished && (
                <span className="administration-badge administration-badge--amber">
                  Unpublished
                </span>
              )}
            </div>
          </div>
          <p
            className="administration-metric-metadata"
            style={{ marginTop: "0.65rem", paddingLeft: "0.25rem" }}
          >
            Keyboard shortcut: ⌘S / Ctrl+S saves the open project record.
          </p>
        </aside>
      </div>
    </div>
  );
}
