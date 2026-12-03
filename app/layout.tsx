import type { Metadata, Viewport } from "next";
import "./global_styles.css";
import { ColorSchemeSelector } from "@/app/components/ColorSchemeSelector";
import { ProjectSearchDialog } from "@/app/components/ProjectSearchDialog";
import siteConfiguration from "./data/site_configuration.json";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#08090b" },
  ],
};

const SITE_DESCRIPTION =
  "Software design and engineering by Archangel Laboratories for households, civic organizations, industrial teams, and public institutions.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfiguration.canonicalSiteUrl),
  title: "Archangel Laboratories",
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Archangel Laboratories",
    description: SITE_DESCRIPTION,
    url: siteConfiguration.canonicalSiteUrl,
    siteName: "Archangel Laboratories",
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

const colorSchemeInitializationScript = `
(function() {
  try {
    var storedScheme = localStorage.getItem("archangel-color-scheme");
    if (storedScheme === "light" || storedScheme === "dark") {
      document.documentElement.dataset.theme = storedScheme;
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  } catch (ignoredError) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const backgroundImageFilename =
    siteConfiguration.backgroundImageFilename ?? "background.jpeg";
  const bodyCustomProperties = {
    "--background-image-url": `url("/${backgroundImageFilename}")`,
  } as React.CSSProperties;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: colorSchemeInitializationScript }}
        />
      </head>
      <body className="antialiased" style={bodyCustomProperties}>
        {children}
        <ProjectSearchDialog />
        <ColorSchemeSelector />
      </body>
    </html>
  );
}
