"use client";

import { useState } from "react";
import type { SiteConfiguration } from "./administration_types";

type BackgroundConfigurationPanelProperties = {
  siteConfiguration: SiteConfiguration;
  imageFilenames: string[];
  onSelectBackgroundImage: (filename: string) => Promise<void>;
  onUploadBackgroundImage: (file: File) => Promise<void>;
  onSaveContactConfiguration: (
    updates: Partial<SiteConfiguration>,
  ) => Promise<void>;
};

export function BackgroundConfigurationPanel({
  siteConfiguration,
  imageFilenames,
  onSelectBackgroundImage,
  onUploadBackgroundImage,
  onSaveContactConfiguration,
}: BackgroundConfigurationPanelProperties) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [contactEmailAddress, setContactEmailAddress] = useState(
    siteConfiguration.contactEmailAddress ?? "",
  );
  const [socialAccountHandle, setSocialAccountHandle] = useState(
    siteConfiguration.socialAccountHandle ?? "",
  );
  const [isSavingConfiguration, setIsSavingConfiguration] = useState(false);

  const activeFilename = siteConfiguration.backgroundImageFilename ?? "";

  const processSelectedFile = async (selectedFile?: File | null) => {
    if (!selectedFile) return;
    setIsUploading(true);
    try {
      await onUploadBackgroundImage(selectedFile);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileDrop = async (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    const droppedFile = event.dataTransfer.files?.[0];
    await processSelectedFile(droppedFile);
  };

  const handleSaveContactForm = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSavingConfiguration(true);
    try {
      await onSaveContactConfiguration({
        contactEmailAddress: contactEmailAddress.trim(),
        socialAccountHandle: socialAccountHandle.trim(),
      });
    } finally {
      setIsSavingConfiguration(false);
    }
  };

  return (
    <div>
      <div className="administration-panel-header">
        <div>
          <h2>Background and Contact Configuration</h2>
          <p>
            Active background image in <code>public/</code> and public contact addresses
            recorded in <code>site_configuration.json</code>.
          </p>
        </div>
        <span className="administration-badge administration-badge--ink">
          Active: {activeFilename || "None"}
        </span>
      </div>

      <label
        className={`administration-upload-target ${isDragActive ? "is-dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={handleFileDrop}
      >
        <strong
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.15rem",
            fontWeight: 500,
          }}
        >
          {isUploading
            ? "Uploading background image…"
            : "Select or drop an image file to upload"}
        </strong>
        <span className="administration-metric-metadata">
          Permitted extensions: JPG, JPEG, PNG, WEBP, AVIF. Uploaded files become the
          active background image.
        </span>
        <input
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          disabled={isUploading}
          onChange={async (event) => {
            const chosenFile = event.target.files?.[0];
            await processSelectedFile(chosenFile);
            event.target.value = "";
          }}
        />
      </label>

      <div
        className="administration-subsection"
        style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}
      >
        <div className="administration-subsection-header">
          <h3 className="administration-subsection-title">
            Public Directory Images ({imageFilenames.length})
          </h3>
        </div>
        <div className="administration-image-grid">
          {imageFilenames.map((filename) => {
            const isSelected = filename === activeFilename;
            return (
              <button
                key={filename}
                type="button"
                className={`administration-image-card ${isSelected ? "is-active" : ""}`}
                onClick={() => onSelectBackgroundImage(filename)}
                title={`Activate ${filename}`}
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

      <form className="administration-subsection" onSubmit={handleSaveContactForm}>
        <div className="administration-subsection-header">
          <h3 className="administration-subsection-title">Public Contact Addresses</h3>
          <button
            type="submit"
            className="administration-button administration-button--primary administration-button--compact"
            disabled={isSavingConfiguration}
          >
            {isSavingConfiguration ? "Saving…" : "Save Addresses"}
          </button>
        </div>
        <div className="administration-field-grid" style={{ marginBottom: 0 }}>
          <div className="administration-field">
            <label className="administration-label" htmlFor="site-contact-email">
              Contact Electronic Mail Address
            </label>
            <input
              id="site-contact-email"
              type="email"
              className="administration-input administration-input--monospace"
              value={contactEmailAddress}
              onChange={(event) => setContactEmailAddress(event.target.value)}
            />
          </div>
          <div className="administration-field">
            <label className="administration-label" htmlFor="site-social-handle">
              Social Account Handle
            </label>
            <input
              id="site-social-handle"
              className="administration-input administration-input--monospace"
              value={socialAccountHandle}
              onChange={(event) => setSocialAccountHandle(event.target.value)}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
