export type HeadlinePhraseRecord = {
  phraseText: string;
  referenceUrl?: string;
  enabled?: boolean;
  editorialNote?: string;
};

export type ProjectOperationalStatus =
  | "OPERATIONAL"
  | "IN DEVELOPMENT"
  | "COMPLETED"
  | "UNSUPPORTED"
  | "DEPRECATED"
  | "PRELIMINARY";

export type AccentTone =
  | "ink"
  | "muted"
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "purple";

export type ProjectOrganization = { name: string; accentTone?: AccentTone };
export type ProjectPrinciple = {
  name: string;
  colorHex?: string;
  accentTone?: AccentTone;
};
export type ProjectEmbeddedFrame = {
  sourceUrl: string;
  title?: string;
  widthPixels?: number;
  heightPixels?: number;
};
export type ProjectExternalReference = { label: string; url: string };

export type Project = {
  identifier: string;
  name: string;
  symbol?: string;
  systemType: string;
  operationalStatus: ProjectOperationalStatus;
  summary?: string;
  description: string;
  primaryUrl?: string;
  organizations?: ProjectOrganization[];
  principles?: ProjectPrinciple[];
  capabilities?: string[];
  releaseDate?: string;
  embeddedFrame?: ProjectEmbeddedFrame;
  unpublished?: boolean;
  featured?: boolean;
  featuredSequence?: number;
  demonstratedCapability?: string;
  archived?: boolean;
  category?: string;
  academicDegree?: string;
  version?: string;
  externalReferences?: ProjectExternalReference[];
  caseStudy?: string;
  requiresRevision?: boolean;
  revisionNotes?: string[];
  curationNote?: string;
};

export type EditorialTheme = {
  identifier: string;
  name: string;
  backgroundImageFilename: string;
  enabledPhraseTexts: string[];
};

export type SiteConfiguration = {
  domainName?: string;
  canonicalSiteUrl?: string;
  contactEmailAddress?: string;
  socialAccountHandle?: string;
  backgroundImageFilename?: string;
  activeThemeIdentifier?: string;
};

export type StatusNotification = {
  messageText: string;
  severity?: "success" | "information" | "error";
};

export type AdministrationSectionIdentifier =
  | "projects"
  | "themes"
  | "phrases"
  | "background"
  | "palette";

export const PALETTE_VARIABLE_LABELS: Record<string, string> = {
  "--paper": "Paper",
  "--paper-warm": "Paper Warm",
  "--ink": "Ink",
  "--muted": "Muted",
  "--hairline": "Hairline",
  "--blue": "Blue",
  "--blue-dark": "Blue Dark",
  "--red": "Red",
  "--green": "Green",
  "--amber": "Amber",
  "--purple": "Purple",
  "--white": "White",
};

export type HeritagePigment = {
  name: string;
  sherwinWilliamsNumber: string;
  colorHex: string;
};

export const HERITAGE_PIGMENTS: HeritagePigment[] = [
  { name: "Rookwood Jade", sherwinWilliamsNumber: "94283", colorHex: "#7d9a7a" },
  { name: "Renwick Olive", sherwinWilliamsNumber: "94150", colorHex: "#6e7349" },
  { name: "Colonial Revival Yellow", sherwinWilliamsNumber: "94440", colorHex: "#d9c98e" },
  { name: "Downing Cream", sherwinWilliamsNumber: "94028", colorHex: "#d6cba6" },
  { name: "Colonial Revival Ivory", sherwinWilliamsNumber: "94432", colorHex: "#d9cfae" },
  { name: "Rookwood Amber", sherwinWilliamsNumber: "94184", colorHex: "#c79a3f" },
  { name: "Renwick Heather", sherwinWilliamsNumber: "94143", colorHex: "#9a958c" },
  { name: "Colonial Revival Blue", sherwinWilliamsNumber: "94416", colorHex: "#91a3aa" },
  { name: "Renwick Fence Green", sherwinWilliamsNumber: "94119", colorHex: "#5f7250" },
  { name: "Tiffany Bronze", sherwinWilliamsNumber: "94366", colorHex: "#8a8741" },
  { name: "Classical White", sherwinWilliamsNumber: "94408", colorHex: "#e2dcc8" },
  { name: "Downing Straw", sherwinWilliamsNumber: "94077", colorHex: "#c4b079" },
  { name: "Renwick Yellow", sherwinWilliamsNumber: "94176", colorHex: "#c9a94e" },
  { name: "Rookwood Clay", sherwinWilliamsNumber: "94234", colorHex: "#b89b6e" },
  { name: "Renwick Beige", sherwinWilliamsNumber: "94101", colorHex: "#c2b49a" },
  { name: "Rookwood Red", sherwinWilliamsNumber: "94325", colorHex: "#7e2f23" },
  { name: "Rookwood Dark Red", sherwinWilliamsNumber: "94275", colorHex: "#5a241c" },
  { name: "Colonial Revival Gray", sherwinWilliamsNumber: "94424", colorHex: "#b6bdba" },
  { name: "Rookwood Blue Green", sherwinWilliamsNumber: "94218", colorHex: "#4f6f63" },
  { name: "Tiffany Olive", sherwinWilliamsNumber: "94382", colorHex: "#7c7d3e" },
  { name: "Downing Yellow", sherwinWilliamsNumber: "94085", colorHex: "#c9b454" },
  { name: "Rookwood Antique Gold", sherwinWilliamsNumber: "94192", colorHex: "#b29b5c" },
  { name: "Downing Sand", sherwinWilliamsNumber: "94044", colorHex: "#c7b386" },
  { name: "Rookwood Brown", sherwinWilliamsNumber: "94228", colorHex: "#8a6a45" },
  { name: "Renwick Rose Beige", sherwinWilliamsNumber: "94168", colorHex: "#c2a48d" },
  { name: "Rookwood Dark Brown", sherwinWilliamsNumber: "94242", colorHex: "#4a3a2c" },
  { name: "Downing Slate", sherwinWilliamsNumber: "94051", colorHex: "#8f9794" },
  { name: "Rookwood Sash Green", sherwinWilliamsNumber: "94333", colorHex: "#3f5642" },
  { name: "Tiffany Palm Green", sherwinWilliamsNumber: "94390", colorHex: "#5f7141" },
  { name: "Tiffany Moss Green", sherwinWilliamsNumber: "94374", colorHex: "#7b7d3f" },
  { name: "Downing Stone", sherwinWilliamsNumber: "94069", colorHex: "#9d9171" },
  { name: "Renwick Gold", sherwinWilliamsNumber: "94127", colorHex: "#b58f3e" },
  { name: "Rookwood Terra Cotta", sherwinWilliamsNumber: "94358", colorHex: "#a85a32" },
  { name: "Rookwood Medium Brown", sherwinWilliamsNumber: "94291", colorHex: "#6e5236" },
  { name: "Rookwood Shutter Green", sherwinWilliamsNumber: "94341", colorHex: "#2f4032" },
  { name: "Rookwood Dark Green", sherwinWilliamsNumber: "94259", colorHex: "#3a4a30" },
  { name: "Rookwood Dark Olive", sherwinWilliamsNumber: "94267", colorHex: "#4a4a2c" },
  { name: "Rookwood Olive", sherwinWilliamsNumber: "94317", colorHex: "#6a6238" },
  { name: "Downing Earth", sherwinWilliamsNumber: "94036", colorHex: "#6f6149" },
  { name: "Renwick Golden Oak", sherwinWilliamsNumber: "94135", colorHex: "#8a6e3c" },
];

export const OPERATIONAL_STATUS_OPTIONS: ProjectOperationalStatus[] = [
  "OPERATIONAL",
  "IN DEVELOPMENT",
  "PRELIMINARY",
  "COMPLETED",
  "UNSUPPORTED",
  "DEPRECATED",
];

export const ACCENT_TONE_OPTIONS: AccentTone[] = [
  "ink",
  "muted",
  "blue",
  "green",
  "amber",
  "red",
  "purple",
];

export const CATEGORY_OPTIONS = [
  { identifier: "custom", label: "Custom" },
  { identifier: "government", label: "Government" },
  { identifier: "industry", label: "Industry" },
  { identifier: "research", label: "Research" },
] as const;

export function normalizeIdentifier(inputText: string): string {
  return inputText
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createEmptyProjectRecord(defaultCategory?: string): Project {
  return {
    identifier: "",
    name: "",
    systemType: "",
    operationalStatus: "IN DEVELOPMENT",
    description: "",
    primaryUrl: "",
    category:
      defaultCategory && defaultCategory !== "all" ? defaultCategory : "custom",
    organizations: [],
    principles: [],
    capabilities: [],
    externalReferences: [],
    releaseDate: "",
    unpublished: true,
    featured: false,
    archived: false,
  };
}
