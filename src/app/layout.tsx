import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { REVA_PROFILE, SOCIAL_CHANNELS } from "@/data/portfolio";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#061b29",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(REVA_PROFILE.siteUrl),
  title: {
    default: REVA_PROFILE.seo.title,
    template: `%s | ${REVA_PROFILE.name}`,
  },
  description: REVA_PROFILE.seo.description,
  keywords: REVA_PROFILE.seo.keywords,
  authors: [{ name: REVA_PROFILE.name, url: REVA_PROFILE.siteUrl }],
  creator: REVA_PROFILE.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: REVA_PROFILE.siteUrl,
    siteName: `${REVA_PROFILE.name} — Below the Surface`,
    title: REVA_PROFILE.seo.title,
    description: REVA_PROFILE.seo.description,
  },
  twitter: {
    card: "summary_large_image",
    title: REVA_PROFILE.seo.title,
    description: REVA_PROFILE.seo.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const sameAs = SOCIAL_CHANNELS.filter((c) => c.kind !== "email").map(
    (c) => c.href
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${REVA_PROFILE.siteUrl}/#website`,
        url: REVA_PROFILE.siteUrl,
        name: `${REVA_PROFILE.name} — Below the Surface`,
        description: REVA_PROFILE.seo.description,
        inLanguage: "en-US",
      },
      {
        "@type": "Person",
        "@id": `${REVA_PROFILE.siteUrl}/#person`,
        name: REVA_PROFILE.name,
        url: REVA_PROFILE.siteUrl,
        jobTitle: REVA_PROFILE.roleTitle,
        description: REVA_PROFILE.heroTagline,
        email: `mailto:${REVA_PROFILE.email}`,
        sameAs,
        knowsAbout: [
          "Creative Technology",
          "Artificial Intelligence",
          "Machine Learning",
          "Computer Vision",
          "Robotics",
          "Three.js",
          "WebGL",
          "Next.js",
          "TypeScript",
        ],
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-abyss text-pearl antialiased">
        <a
          href="#portfolio-index"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-lantern focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-abyss focus:shadow-lg"
        >
          Skip 3D journey to readable portfolio index
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        {children}
      </body>
    </html>
  );
}
