import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const SITE_URL = "https://laborativo.com";
const GA_ID = "G-NSKKCCTPQR";
const DESCRIPTION =
  "Consultoría creativa basada en la emoción. Transformamos la cultura, el liderazgo y el comportamiento organizacional a través de experiencias.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Laborativo — Consultoría creativa basada en la emoción",
    template: "%s | Laborativo",
  },
  description: DESCRIPTION,
  keywords: [
    "Laborativo",
    "consultoría creativa",
    "cultura organizacional",
    "liderazgo",
    "transformación cultural",
    "experiencias corporativas",
    "comportamiento organizacional",
    "diversidad e inclusión",
    "talleres experienciales",
  ],
  authors: [{ name: "Laborativo" }],
  creator: "Laborativo",
  publisher: "Laborativo",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: SITE_URL + "/",
    siteName: "Laborativo",
    title: "Laborativo — Consultoría creativa basada en la emoción",
    description: DESCRIPTION,
    images: [
      { url: "/og-image.jpg", width: 1200, height: 630, alt: "Laborativo — Consultoría creativa basada en la emoción" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Laborativo — Consultoría creativa basada en la emoción",
    description: DESCRIPTION,
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: { icon: "/favicon.ico" },
  verification: {
    google: "ZCV8LpeYLVmK_47uu9-CCW0raeLv323BE-tKutcchyk",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": SITE_URL + "/#organization",
      name: "Laborativo",
      url: SITE_URL + "/",
      logo: SITE_URL + "/brand/laborativo-logo.png",
      description: DESCRIPTION,
      sameAs: [
        "https://www.instagram.com/laborativo.latam",
        "https://linkedin.com/company/laborativo",
      ],
    },
    {
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      url: SITE_URL + "/",
      name: "Laborativo",
      description: DESCRIPTION,
      inLanguage: "es",
      publisher: { "@id": SITE_URL + "/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google Analytics 4 */}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}</Script>
      </body>
    </html>
  );
}
