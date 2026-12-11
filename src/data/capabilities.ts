export type Capability = {
  key: string;
  name: string;
  statement: string;
  skills: string[];
};

/**
 * Cross-disciplinary view of the agency. Skills are drawn from the service
 * descriptions and portfolio categories published on canvasdigital.net.
 */
export const CAPABILITIES: Capability[] = [
  {
    key: "brand",
    name: "Brand",
    statement: "Identities that sell the business behind them.",
    skills: ["Brand identity", "Graphic design", "Content creation", "Copy & editing", "Video animation"],
  },
  {
    key: "experience",
    name: "Experience",
    statement: "Interfaces people enjoy using, on every screen.",
    skills: ["UI design", "UX", "Responsive websites", "Mobile apps", "Interaction design"],
  },
  {
    key: "technology",
    name: "Technology",
    statement: "Systems that integrate today and stay current tomorrow.",
    skills: ["Custom software", "System integration", "CRM", "Web development", "Hosting"],
  },
  {
    key: "growth",
    name: "Growth",
    statement: "Reach, engagement and sales you can measure.",
    skills: ["SEO", "Social media", "Amazon marketing", "App store optimization", "Digital campaigns"],
  },
];

/** The three outcomes named in the agency's own positioning. */
export const OUTCOMES = ["Business growth", "Brand reach", "Sales"] as const;
