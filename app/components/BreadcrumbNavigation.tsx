import Link from "next/link";
import { ChevronRightIcon } from "@/app/components/InterfaceIcons";

export type BreadcrumbEntry = {
  label: string;
  url?: string;
};

type BreadcrumbNavigationProperties = {
  entries: BreadcrumbEntry[];
};

export function BreadcrumbNavigation({ entries }: BreadcrumbNavigationProperties) {
  if (entries.length === 0) return null;

  return (
    <nav className="breadcrumb-navigation" aria-label="Breadcrumb">
      <ol>
        {entries.map((entry, entryIndex) => {
          const isTerminalEntry = entryIndex === entries.length - 1;
          return (
            <li key={`${entry.label}-${entryIndex}`}>
              {entryIndex > 0 && (
                <span className="breadcrumb-separator" aria-hidden="true">
                  <ChevronRightIcon size="0.85em" />
                </span>
              )}
              {entry.url && !isTerminalEntry ? (
                <Link href={entry.url} className="breadcrumb-link">
                  {entry.label}
                </Link>
              ) : (
                <span
                  className="breadcrumb-current"
                  aria-current={isTerminalEntry ? "page" : undefined}
                >
                  {entry.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
