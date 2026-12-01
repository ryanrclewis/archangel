import Link from "next/link";
import {
  formatPrincipleTitle,
  normalizeIdentifier,
  type ProjectPrinciple,
} from "@/app/data/project_catalog";
import { computePrincipleBadgeVariables } from "@/app/utilities/principle_color_computation";

type ProjectPrincipleListProperties = {
  principles: ProjectPrinciple[];
  className?: string;
  ariaLabel?: string;
};

export function ProjectPrincipleList({
  principles,
  className,
  ariaLabel = "Associated principles",
}: ProjectPrincipleListProperties) {
  const populatedPrinciples = principles.filter((principle) => principle.name?.trim());

  if (populatedPrinciples.length === 0) return null;

  return (
    <ul
      className={className ? `principle-list ${className}` : "principle-list"}
      aria-label={ariaLabel}
    >
      {populatedPrinciples.map((principle, principleIndex) => {
        const identifier = normalizeIdentifier(principle.name);
        const formattedTitle = formatPrincipleTitle(principle.name);
        const badgeVariables = computePrincipleBadgeVariables(
          principle.name,
          principle.colorHex,
        );
        const accentTone = principle.accentTone ?? "muted";
        return (
          <li key={`${principle.name}-${principleIndex}-${accentTone}`}>
            {identifier ? (
              <Link
                href={`/principles/${identifier}`}
                className="principle-badge principle-badge-link"
                data-tone={accentTone}
                style={badgeVariables}
              >
                {formattedTitle}
              </Link>
            ) : (
              <span
                className="principle-badge"
                data-tone={accentTone}
                style={badgeVariables}
              >
                {formattedTitle}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
