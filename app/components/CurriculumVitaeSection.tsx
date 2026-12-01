import Link from "next/link";
import type { CurriculumVitaeRecord } from "@/app/data/curriculum_vitae";
import { formatUppercasePreservingTrademarks } from "@/app/utilities/trademark_casing";

type CurriculumVitaeSectionProperties = {
  identifier: string;
  title: string;
  subtitle?: string;
  records: CurriculumVitaeRecord[];
};

export function CurriculumVitaeSection({
  identifier,
  title,
  subtitle,
  records,
}: CurriculumVitaeSectionProperties) {
  if (records.length === 0) return null;

  return (
    <section
      className="curriculum-vitae-section"
      id={identifier}
      aria-labelledby={`${identifier}-heading`}
    >
      <div className="curriculum-vitae-heading">
        <h2 id={`${identifier}-heading`}>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>

      <ol className="curriculum-vitae-list">
        {records.map((record) => (
          <li key={record.identifier} className="curriculum-vitae-record">
            <div className="curriculum-vitae-metadata">
              <span className="curriculum-vitae-timeframe">
                {formatUppercasePreservingTrademarks(record.timeframe)}
              </span>
              {record.classification ? (
                <span className="curriculum-vitae-classification">
                  {formatUppercasePreservingTrademarks(record.classification)}
                </span>
              ) : null}
            </div>

            <div className="curriculum-vitae-body">
              <h3>{record.title}</h3>
              <p className="curriculum-vitae-organization">{record.organization}</p>
              <p className="curriculum-vitae-summary">{record.summary}</p>

              {record.details?.length ? (
                <ul className="curriculum-vitae-details">
                  {record.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              ) : null}

              {record.relatedLinks?.length ? (
                <div
                  className="curriculum-vitae-links"
                  aria-label={`${record.title} associated projects`}
                >
                  {record.relatedLinks.map((relatedLink) => (
                    <Link
                      key={relatedLink.url}
                      href={relatedLink.url}
                      className="curriculum-vitae-link"
                    >
                      {relatedLink.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
