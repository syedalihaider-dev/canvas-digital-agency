import { COMPANY } from "@/lib/constants";

export type NavItem = {
  label: string;
  href: string;
  /** Short context line shown in the full-screen menu. */
  note: string;
  external?: boolean;
};

/**
 * Phase 01 ships the homepage only, so internal destinations are homepage
 * anchors (matching the live site's single-page structure). When the inner
 * pages are built, swap each href for its route — nothing else changes.
 */
export const MAIN_NAV: NavItem[] = [
  { label: "What We Do", href: "/#services", note: "Nine disciplines, one studio" },
  { label: "Portfolio", href: "/#work", note: "Selected work" },
  { label: "About", href: "/#about", note: "Who we are" },
  { label: "Blog", href: COMPANY.blogUrl, note: "Insights & articles", external: true },
  { label: "Contact", href: "/#contact", note: "Start a project" },
];

export const SECONDARY_NAV: NavItem[] = [
  { label: "Company Profile", href: COMPANY.companyProfileUrl, note: "PDF", external: true },
  { label: "Privacy Policy", href: COMPANY.privacyPolicyUrl, note: "", external: true },
];

export const PROJECT_CTA = { label: "Start a project", href: "/#contact" } as const;
