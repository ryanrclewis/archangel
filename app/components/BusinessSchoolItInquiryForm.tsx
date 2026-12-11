"use client";

import { useId, useState, type FormEvent } from "react";

type ServiceOption = {
  id: string;
  label: string;
  detail: string;
};

const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: "networking",
    label: "Networks & Wi-Fi",
    detail: "Seamless office or campus Wi-Fi, firewalls, separate networks & failover",
  },
  {
    id: "devices",
    label: "Devices & Cloud Workspaces",
    detail: "Apple Business & School Manager, zero-touch MDM, Google Workspace & Microsoft 365",
  },
  {
    id: "security",
    label: "Security, Safety & Backups",
    detail: "Sign-in protection, student-safe filtering, automatic backups & cameras",
  },
  {
    id: "consultation",
    label: "Complete Environment Design",
    detail: "On-site walkthrough, clear blueprint & end-to-end rollout",
  },
];

const ORG_TYPE_OPTIONS = [
  "Small Business",
  "K–12 School or Academy",
  "Nonprofit or Parish",
  "Other Organization",
];

const TEAM_SIZE_OPTIONS = [
  "1–10 users",
  "11–30 users",
  "31–100 users",
  "100+ users / campus",
  "Not sure yet",
];

type FormErrors = {
  name?: string;
  email?: string;
  organization?: string;
  city?: string;
  services?: string;
};

type SubmittedDraft = {
  mailtoHref: string;
  plainText: string;
  subject: string;
};

type Props = {
  contactEmail: string;
};

export function BusinessSchoolItInquiryForm({ contactEmail }: Props) {
  const baseId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [orgType, setOrgType] = useState(ORG_TYPE_OPTIONS[0]);
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [teamSize, setTeamSize] = useState(TEAM_SIZE_OPTIONS[1]);
  const [selectedServices, setSelectedServices] = useState<string[]>(["networking"]);
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedDraft | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId],
    );
    setErrors((prev) => ({ ...prev, services: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = organization.trim();
    const trimmedCity = city.trim();

    if (!trimmedName) {
      nextErrors.name = "Please enter your name.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid work or school email address.";
    }
    if (!trimmedOrg) {
      nextErrors.organization = "Please enter your business, school, or organization name.";
    }
    if (!trimmedCity) {
      nextErrors.city = "Please enter your city or town in Michigan.";
    }
    if (selectedServices.length === 0) {
      nextErrors.services = "Please select at least one IT area.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitted(null);
      return;
    }

    setErrors({});

    const serviceLabels = SERVICE_OPTIONS.filter((opt) => selectedServices.includes(opt.id)).map(
      (opt) => opt.label,
    );

    const subject = `Michigan Business & School IT Inquiry — ${trimmedOrg} (${trimmedCity}, MI)`;
    const lines = [
      "Michigan Business & School IT Environment Inquiry",
      "-------------------------------------------------",
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      `Organization: ${trimmedOrg} (${orgType})`,
      `Location: ${trimmedCity}, Michigan`,
      `Approximate Size: ${teamSize}`,
      `Areas of Interest: ${serviceLabels.join(", ")}`,
      "",
      "Environment Details, Goals & Timeline:",
      details.trim() || "(No additional notes provided)",
    ].filter((line): line is string => line !== null);

    const body = lines.join("\n");
    const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const plainText = `To: ${contactEmail}\nSubject: ${subject}\n\n${body}`;

    setSubmitted({ mailtoHref, plainText, subject });
    setCopied(false);

    if (typeof window !== "undefined") {
      window.location.href = mailtoHref;
    }
  };

  const handleCopy = async () => {
    if (!submitted || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(submitted.plainText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="inquiry"
      className="inquiry-band"
      aria-labelledby={`${baseId}-heading`}
    >
      <div className="inquiry-header">
        <div className="inquiry-eyebrow">
          <span className="inquiry-region-pill">Michigan Businesses &amp; Schools</span>
          <span className="inquiry-eyebrow-meta">On-Site Design &amp; Setup</span>
        </div>
        <h2 id={`${baseId}-heading`}>Let&apos;s build your environment.</h2>
        <p className="inquiry-lede">
          Opening a new office, refreshing classroom devices, or upgrading your network in
          Michigan? Share a few details below and we&apos;ll put together a clear plan built around
          your people.
        </p>
      </div>

      <form className="inquiry-form" onSubmit={handleSubmit} noValidate>
        <div className="inquiry-field-grid">
          <div className="inquiry-field">
            <label htmlFor={`${baseId}-name`}>
              Name <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-name`}
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${baseId}-name-error` : undefined}
            />
            {errors.name && (
              <p id={`${baseId}-name-error`} className="inquiry-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor={`${baseId}-email`}>
              Work or School Email <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@organization.org"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
            />
            {errors.email && (
              <p id={`${baseId}-email-error`} className="inquiry-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor={`${baseId}-organization`}>
              Business or School Name <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-organization`}
              name="organization"
              type="text"
              autoComplete="organization"
              placeholder="e.g. St. Thomas Academy or Northwind Studio"
              value={organization}
              onChange={(e) => {
                setOrganization(e.target.value);
                if (errors.organization) setErrors((prev) => ({ ...prev, organization: undefined }));
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.organization)}
              aria-describedby={errors.organization ? `${baseId}-organization-error` : undefined}
            />
            {errors.organization && (
              <p id={`${baseId}-organization-error`} className="inquiry-error" role="alert">
                {errors.organization}
              </p>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor={`${baseId}-org-type`}>Organization Type</label>
            <select
              id={`${baseId}-org-type`}
              name="orgType"
              value={orgType}
              onChange={(e) => setOrgType(e.target.value)}
            >
              {ORG_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="inquiry-field">
            <label htmlFor={`${baseId}-city`}>
              Michigan City or Town <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-city`}
              name="city"
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. Lansing, Grand Rapids, Ann Arbor"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={`${baseId}-city-hint${errors.city ? ` ${baseId}-city-error` : ""}`}
            />
            <span id={`${baseId}-city-hint`} className="inquiry-hint">
              Available on-site across Michigan.
            </span>
            {errors.city && (
              <p id={`${baseId}-city-error`} className="inquiry-error" role="alert">
                {errors.city}
              </p>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor={`${baseId}-phone`}>Phone (optional)</label>
            <input
              id={`${baseId}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="(517) 555-0199"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <fieldset
          className="inquiry-fieldset"
          aria-describedby={errors.services ? `${baseId}-services-error` : undefined}
        >
          <legend>
            How can we help? <span className="inquiry-required" aria-hidden="true">*</span>
          </legend>
          <div className="inquiry-service-grid">
            {SERVICE_OPTIONS.map((option) => {
              const checked = selectedServices.includes(option.id);
              const checkboxId = `${baseId}-service-${option.id}`;
              return (
                <label
                  key={option.id}
                  htmlFor={checkboxId}
                  className={`inquiry-service-option ${checked ? "is-selected" : ""}`}
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleService(option.id)}
                  />
                  <span className="inquiry-service-copy">
                    <span className="inquiry-service-label">{option.label}</span>
                    <span className="inquiry-service-detail">{option.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.services && (
            <p id={`${baseId}-services-error`} className="inquiry-error" role="alert">
              {errors.services}
            </p>
          )}
        </fieldset>

        <div className="inquiry-field">
          <label htmlFor={`${baseId}-team-size`}>Team, Faculty, or Student Size</label>
          <select
            id={`${baseId}-team-size`}
            name="teamSize"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
          >
            {TEAM_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="inquiry-field">
          <label htmlFor={`${baseId}-details`}>Tell us about your space, goals, and timeline</label>
          <textarea
            id={`${baseId}-details`}
            name="details"
            rows={4}
            placeholder="Share a bit about your building, the devices you use (Mac, iPad, Windows, Chromebook), what's getting in the way today, or when you'd like to get started..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>

        <div className="inquiry-actions">
          <button type="submit" className="button-primary">
            Start Your Inquiry
          </button>
          <p className="inquiry-direct-note">
            Prefer email? Write directly to{" "}
            <a href={`mailto:${contactEmail}?subject=${encodeURIComponent("Michigan Business & School IT Inquiry")}`}>
              {contactEmail}
            </a>
            .
          </p>
        </div>
      </form>

      {submitted && (
        <div className="inquiry-confirmation" role="status" aria-live="polite">
          <h3>Your inquiry is ready to send</h3>
          <p>
            Your mail app should open with a pre-filled note to <strong>{contactEmail}</strong>.
            If you use webmail in your browser, you can copy the details below and paste them right
            in.
          </p>
          <div className="inquiry-confirmation-actions">
            <a href={submitted.mailtoHref} className="button-primary">
              Open Email Draft
            </a>
            <button type="button" className="button-secondary" onClick={handleCopy}>
              {copied ? "Copied Inquiry Details" : "Copy Inquiry Details"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
