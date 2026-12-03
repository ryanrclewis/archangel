import type React from "react";
import type { ProjectCategory } from "@/app/data/project_catalog";

type InterfaceIconProperties = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function createStrokeSvgAttributes(
  size: number | string = "1em",
  additionalProperties: React.SVGProps<SVGSVGElement>,
) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "square" as const,
    strokeLinejoin: "miter" as const,
    "aria-hidden": true as const,
    focusable: "false" as const,
    ...additionalProperties,
  };
}

/* Geometric schematic wing emblem rendered on an orthographic coordinate grid. */
export function ArchangelMarkIcon({
  size = "1.5rem",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...additionalProperties}
    >
      <rect x="1" y="1" width="30" height="30" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M5 7V5H7M25 5H27V7M27 25V27H25M7 27H5V25"
        stroke="var(--blue)"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
      <path
        d="M8 22.5L13 10H24.5L22 13.5H15L12.5 19.5H8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path
        d="M13.75 16.5H22.5L20.5 19.5H12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path
        d="M12.5 19.5H19.5L17.5 22.5H8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <rect x="7.5" y="21.5" width="2.5" height="2.5" fill="var(--blue)" />
    </svg>
  );
}

/* Schematic icon for Custom systems: calibrated modular assembly frame. */
export function CustomCategoryIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" />
      <rect x="13" y="3.5" width="7.5" height="7.5" />
      <rect x="3.5" y="13" width="7.5" height="7.5" />
      <path d="M13 16.75h7.5M16.75 13v7.5" />
    </svg>
  );
}

/* Schematic icon for Government systems: civic pediment and structural columns. */
export function GovernmentCategoryIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M3 9.5L12 4l9 5.5H3Z" />
      <path d="M5.5 9.5v9M9.83 9.5v9M14.17 9.5v9M18.5 9.5v9" />
      <path d="M3 18.5h18M2.5 21h19" />
    </svg>
  );
}

/* Schematic icon for Industry systems: precision mechanical transmission node. */
export function IndustryCategoryIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="12" cy="12" r="7.5" strokeDasharray="3.2 2.4" />
      <path d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25" />
    </svg>
  );
}

/* Schematic icon for Research systems: coordinate axes and empirical plot curve. */
export function ResearchCategoryIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M4 3.5v17h16.5" />
      <path d="M7 16.5 11.25 11l3.5 2.5L19.5 6.5" />
      <rect x="18.25" y="5.25" width="2.5" height="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* Schematic icon for Archive index: stacked reference drawers. */
export function ArchiveCategoryIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <rect x="3.5" y="4" width="17" height="4.5" />
      <path d="M5 8.5v11.5h14V8.5" />
      <path d="M9.5 13h5" />
    </svg>
  );
}

export function CategorySchematicIcon({
  category,
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties & { category: ProjectCategory }) {
  switch (category) {
    case "custom":
      return <CustomCategoryIcon size={size} {...additionalProperties} />;
    case "government":
      return <GovernmentCategoryIcon size={size} {...additionalProperties} />;
    case "industry":
      return <IndustryCategoryIcon size={size} {...additionalProperties} />;
    case "research":
      return <ResearchCategoryIcon size={size} {...additionalProperties} />;
  }
}

export function MagnifyingGlassIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.25 15.25 20.5 20.5" />
    </svg>
  );
}

export function CrossMarkIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M6 6 18 18" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function CrossMarkCircleFilledIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...additionalProperties}
    >
      <rect x="3" y="3" width="18" height="18" fill="currentColor" opacity="0.16" />
      <path
        d="M8.5 8.5 15.5 15.5M15.5 8.5 8.5 15.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ChevronRightIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M9.25 5.5 15.75 12l-6.5 6.5" />
    </svg>
  );
}

export function ChevronLeftIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M14.75 5.5 8.25 12l6.5 6.5" />
    </svg>
  );
}

export function ArrowRightIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M4.5 12h14.5" />
      <path d="m13.25 6.25 5.75 5.75-5.75 5.75" />
    </svg>
  );
}

export function ArrowUpRightIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function ThreeHorizontalLinesIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function HalfFilledCircleIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...additionalProperties}
    >
      <circle cx="12" cy="12" r="8.75" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 3.25a8.75 8.75 0 0 0 0 17.5V3.25Z" fill="currentColor" />
    </svg>
  );
}

export function SunIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 3v2M12 19v2M5.1 5.1l1.45 1.45M17.45 17.45l1.45 1.45M3 12h2M19 12h2M5.1 18.9l1.45-1.45M17.45 6.55l1.45-1.45" />
    </svg>
  );
}

export function CrescentMoonIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg {...createStrokeSvgAttributes(size, additionalProperties)}>
      <path d="M19.5 14.25A7.75 7.75 0 0 1 9.75 4.5a7.75 7.75 0 1 0 9.75 9.75Z" />
    </svg>
  );
}

export function PauseFilledIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...additionalProperties}
    >
      <rect x="6" y="4.5" width="4" height="15" />
      <rect x="14" y="4.5" width="4" height="15" />
    </svg>
  );
}

export function PlayFilledIcon({
  size = "1em",
  ...additionalProperties
}: InterfaceIconProperties) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...additionalProperties}
    >
      <path d="M7 4.5 19.5 12 7 19.5V4.5Z" />
    </svg>
  );
}
