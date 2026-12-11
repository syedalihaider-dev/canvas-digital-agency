/**
 * Centralized, verified business details for Canvas Digital.
 * Source: https://canvasdigital.net/ (live site, December 2026).
 * Do not add achievements, clients or statistics that are not published there.
 */

export const SITE = {
  name: "Canvas Digital",
  legalName: "Canvas Digital",
  url: "https://canvasdigital.net",
  title: "Canvas Digital — Branding, Digital Marketing & Technology Agency",
  shortTitle: "Canvas Digital",
  tagline: "Go Above and Beyond — Digitally",
  description:
    "Canvas Digital is a one-stop creative and digital agency for branding, digital marketing, SEO, social media, content, websites, apps and custom software — helping businesses grow, increase brand reach and drive sales.",
  /** Verification token carried over from the existing site's <head>. */
  googleSiteVerification: "Yn04o-9l9b9Jmlihv6zYSymX84-0DJDzX665gH6xW9A",
  locale: "en_US",
} as const;

export const COMPANY = {
  parent: "Sybrid Pvt. Limited",
  group: "Lakson Group",
  /** Exact wording from the live About section. */
  affiliation:
    "Canvas Digital is a proud business unit of Sybrid Pvt. Limited (A Lakson Group Company).",
  email: "hello@canvasdigital.net",
  companyProfileUrl: "https://canvasdigital.net/images/Company-Profile.pdf",
  privacyPolicyUrl: "https://canvasdigital.net/privacy-policy.php",
  blogUrl: "https://www.canvasdigital.net/blog/",
} as const;

export type Office = {
  city: string;
  region: string;
  country: string;
  countryCode: string;
  role: "Headquarters" | "Regional & Operational Office";
  timeZone: string;
};

/** Offices as listed in the live site's contact panel. */
export const OFFICES: Office[] = [
  { city: "New York", region: "NY", country: "USA", countryCode: "US", role: "Headquarters", timeZone: "America/New_York" },
  { city: "Delaware", region: "DE", country: "USA", countryCode: "US", role: "Regional & Operational Office", timeZone: "America/New_York" },
  { city: "Maryland", region: "MD", country: "USA", countryCode: "US", role: "Regional & Operational Office", timeZone: "America/New_York" },
  { city: "Karachi", region: "Sindh", country: "Pakistan", countryCode: "PK", role: "Regional & Operational Office", timeZone: "Asia/Karachi" },
  { city: "Brighton", region: "England", country: "United Kingdom", countryCode: "GB", role: "Regional & Operational Office", timeZone: "Europe/London" },
];

/**
 * No social profiles are linked from the live site. Add verified URLs here and
 * the header menu + footer will render them automatically.
 */
export const SOCIAL_LINKS: { label: string; href: string }[] = [];

/** Google Analytics 4 property used by the live site. */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-XFFCXBZHY0";

/** Fixed content date — keeps the sitemap and copyright static under Cache Components. */
export const CONTENT_UPDATED = "2026-12-12";
export const COPYRIGHT_YEAR = 2026;

export const MEDIA = {
  showreel: {
    src: "/videos/showreel.mp4",
    poster: "/videos/showreel-poster.jpg",
    /** Temporary montage of free-licence Mixkit stock. Replace with the agency reel. */
    isPlaceholder: true,
  },
  ogImage: "/logo/logo-footer.png",
} as const;
