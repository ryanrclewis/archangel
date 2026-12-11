"use client";

import { useId, useState, type FormEvent } from "react";

type ServiceOption = {
  id: string;
  label: string;
  detail: string;
};

const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: "smart-home",
    label: "Smart Home Setup",
    detail: "Lighting, thermostats, locks, mesh Wi-Fi & automations",
  },
  {
    id: "security",
    label: "Security Systems",
    detail: "Cameras, doorbells, sensors & local or encrypted recording",
  },
  {
    id: "starlink",
    label: "Starlink Installation",
    detail: "Sky survey, clean exterior mounting, routing & network setup",
  },
  {
    id: "consultation",
    label: "Custom Consultation",
    detail: "Tailored planning around your home, budget & privacy goals",
  },
];

const ECOSYSTEM_OPTIONS = [
  "Not sure yet — open to recommendations",
  "Apple Home (HomeKit)",
  "Home Assistant / Local-First",
  "Matter / Multi-Platform",
  "Google Home / Nest",
];

type FormErrors = {
  name?: string;
  email?: string;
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

export function SmartHomeInquiryForm({ contactEmail }: Props) {
  const baseId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>(["smart-home"]);
  const [ecosystem, setEcosystem] = useState(ECOSYSTEM_OPTIONS[0]);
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
    const trimmedCity = city.trim();

    if (!trimmedName) {
      nextErrors.name = "Please enter your name.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!trimmedCity) {
      nextErrors.city = "Please enter your city or town in Michigan.";
    }
    if (selectedServices.length === 0) {
      nextErrors.services = "Please select at least one service area.";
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

    const subject = `Michigan Smart Home Inquiry — ${serviceLabels.join(", ")} (${trimmedCity}, MI)`;
    const lines = [
      "Michigan Smart Home Installation Inquiry",
      "----------------------------------------",
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      `Location: ${trimmedCity}, Michigan`,
      `Services Interested In: ${serviceLabels.join(", ")}`,
      `Preferred Ecosystem: ${ecosystem}`,
      "",
      "Project Details & Preferences:",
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
          <span className="inquiry-region-pill">Serving Michigan Homes</span>
          <span className="inquiry-eyebrow-meta">On-Site &amp; Custom Consultations</span>
        </div>
        <h2 id={`${baseId}-heading`}>Submit a Michigan Smart Home Inquiry</h2>
        <p className="inquiry-lede">
          Located in Michigan and planning a smart home setup, security camera system, or Starlink
          installation? Share a few details about your home and preferences below to start a custom
          consultation.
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
              Email <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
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
            <label htmlFor={`${baseId}-city`}>
              Michigan City or Town <span className="inquiry-required" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-city`}
              name="city"
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. East Lansing, Ann Arbor, Traverse City"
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
              In-person installation and site surveys are available across Michigan.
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
            What are you looking to install? <span className="inquiry-required" aria-hidden="true">*</span>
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
          <label htmlFor={`${baseId}-ecosystem`}>Preferred Ecosystem or Platform</label>
          <select
            id={`${baseId}-ecosystem`}
            name="ecosystem"
            value={ecosystem}
            onChange={(e) => setEcosystem(e.target.value)}
          >
            {ECOSYSTEM_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="inquiry-field">
          <label htmlFor={`${baseId}-details`}>Home Details, Goals &amp; Preferences</label>
          <textarea
            id={`${baseId}-details`}
            name="details"
            rows={4}
            placeholder="Share your home layout, existing devices, privacy preferences, Starlink roof/tree visibility, or target timeline..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>

        <div className="inquiry-actions">
          <button type="submit" className="button-primary">
            Prepare Smart Home Inquiry
          </button>
          <p className="inquiry-direct-note">
            Prefer direct email? Reach out at{" "}
            <a href={`mailto:${contactEmail}?subject=${encodeURIComponent("Michigan Smart Home Inquiry")}`}>
              {contactEmail}
            </a>
            .
          </p>
        </div>
      </form>

      {submitted && (
        <div className="inquiry-confirmation" role="status" aria-live="polite">
          <h3>Your inquiry draft is ready</h3>
          <p>
            Your email app should open with a pre-filled message to <strong>{contactEmail}</strong>.
            If you use webmail (like Gmail or Outlook in your browser), you can copy the formatted
            inquiry below and paste it right in.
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
