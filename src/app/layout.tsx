import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { COMPANY, GA_MEASUREMENT_ID, MEDIA, OFFICES, SITE } from "@/lib/constants";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s — ${SITE.shortTitle}` },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  verification: { google: SITE.googleSiteVerification },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: SITE.locale,
    images: [{ url: MEDIA.ogImage, alt: "Canvas Digital logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: [MEDIA.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0a",
  colorScheme: "dark",
};

/**
 * Decide before first paint whether the intro plays: skipped for repeat visits
 * in the same session and for reduced-motion users. A hard failsafe releases
 * the page even if JavaScript never hydrates.
 */
const introScript = `(function(){var d=document.documentElement;try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;var s=sessionStorage.getItem('cd-intro');d.dataset.intro=(r||s)?'skip':'playing';}catch(e){d.dataset.intro='skip';}setTimeout(function(){if(d.dataset.intro!=='done'){d.dataset.intro='done';}},9000);})();`;

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo/logo-footer.png`,
  email: COMPANY.email,
  description: SITE.description,
  slogan: SITE.tagline,
  parentOrganization: { "@type": "Organization", name: COMPANY.parent },
  address: {
    "@type": "PostalAddress",
    addressLocality: OFFICES[0].city,
    addressRegion: OFFICES[0].region,
    addressCountry: OFFICES[0].countryCode,
  },
  areaServed: "Worldwide",
  contactPoint: { "@type": "ContactPoint", contactType: "sales", email: COMPANY.email },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable}`}
      data-intro="playing"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`[data-preloader]{display:none!important}html[data-intro] body{overflow:auto!important}`}</style>
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }}
        />
        {GA_MEASUREMENT_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
