export type Service = {
  slug: string;
  title: string;
  /** Title split for editorial line breaks. */
  lines: [string, string?];
  /** Description as published on the live site (lightly tidied for grammar). */
  description: string;
  image: string;
  imageAlt: string;
  /** Keywords drawn from the published description, used as discipline tags. */
  focus: string[];
};

/** The complete service offering from canvasdigital.net — names preserved. */
export const SERVICES: Service[] = [
  {
    slug: "amazon-marketing",
    title: "Amazon Marketing",
    lines: ["Amazon", "Marketing"],
    description:
      "Reach out to a broad audience who are out there to shop, shop and shop. Enrich your ad experience, giving your business a high value in increased ROI. Now is your chance to make an immediate impact on Amazon.",
    image: "/images/services/AmazonMarketing-Services-Section-Images.jpg",
    imageAlt: "Amazon marketing illustration",
    focus: ["Amazon ads", "Marketplace reach", "ROI"],
  },
  {
    slug: "application-optimization-marketing",
    title: "Application Optimization / Marketing",
    lines: ["Application", "Optimization / Marketing"],
    description:
      "Want increased ROI through higher rankings, more impressions, shares, and engagement (reviews/ratings)? Canvas Digital enhances your business' audience engagement through additional marketing channel diversification.",
    image: "/images/services/ApplicationOptimizationMarketing-Services-Section.jpg",
    imageAlt: "Application optimization and marketing illustration",
    focus: ["Store rankings", "Reviews & ratings", "Channel diversification"],
  },
  {
    slug: "crm",
    title: "CRM",
    lines: ["CRM"],
    description:
      "Improve business relationships through comprehensive services based on customer connection. Canvas Digital helps businesses streamline processes to ensure improved profitability.",
    image: "/images/services/CRM-Services-Section-Images.jpg",
    imageAlt: "Customer relationship management illustration",
    focus: ["Customer connection", "Process streamlining", "Profitability"],
  },
  {
    slug: "content-writing",
    title: "Content Writing",
    lines: ["Content", "Writing"],
    description:
      "Benefit from top-level content created and edited by top-notch professionals to attract more traffic. Tap unexplored market potential through content writing services based on keyword research and effective content strategy.",
    image: "/images/services/ContentWriting-Services-Section-Images.jpg",
    imageAlt: "Content writing illustration",
    focus: ["Keyword research", "Content strategy", "Editing"],
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    lines: ["Digital", "Marketing"],
    description:
      "Forbes states that more than 80% of consumers search for products and services online. Allow Canvas Digital to help your business effectively reach out to these potential customers with increased engagement.",
    image: "/images/services/DigitalMarketing-Services-Section-Images.jpg",
    imageAlt: "Digital marketing illustration",
    focus: ["Online reach", "Engagement", "Campaigns"],
  },
  {
    slug: "search-engine-optimization",
    title: "Search Engine Optimization",
    lines: ["Search Engine", "Optimization"],
    description:
      "Avail SEO services centered on research and scientifically tested data to attract new customers with increased chances of conversion. Hire services customized to address all aspects of your business and its target audience.",
    image: "/images/services/SEO-Services-Section-Images.jpg",
    imageAlt: "Search engine optimization illustration",
    focus: ["Research-led SEO", "Conversion", "Audience targeting"],
  },
  {
    slug: "social-media-marketing",
    title: "Social Media Marketing",
    lines: ["Social Media", "Marketing"],
    description:
      "Increase engagement with your potential customers on social media by creating brand awareness. Utilize social media marketing services that target trending keywords, hashtags, and topics related to your business.",
    image: "/images/services/SocialMediaMarketing-Services-Section-Images.jpg",
    imageAlt: "Social media marketing illustration",
    focus: ["Brand awareness", "Trending topics", "Hashtags"],
  },
  {
    slug: "software-solutions",
    title: "Software Solutions",
    lines: ["Software", "Solutions"],
    description:
      "With Canvas Digital at your back, your digital tools will never turn obsolete, and your business will not face any issues integrating its system. Hire the most efficient custom software development services to propel your business forward.",
    image: "/images/services/SoftwareSolutions-Services-Section-Images.jpg",
    imageAlt: "Software solutions illustration",
    focus: ["Custom software", "System integration", "Modernisation"],
  },
  {
    slug: "website-design-development",
    title: "Website Design & Development",
    lines: ["Website Design", "& Development"],
    description:
      "Attractive, responsive, and fully-functional websites enjoy a strong digital presence. Hire website design and development services that use the best UI, UX, hosting, coding, and other industry practices to bolster your business.",
    image: "/images/services/WebsiteDesignDevelopment-Services-Section-Images.jpg",
    imageAlt: "Website design and development illustration",
    focus: ["UI / UX", "Responsive build", "Hosting"],
  },
];

export type ServiceGroup = {
  key: "say" | "build" | "grow";
  kicker: string;
  title: string;
  /** Each group is typeset differently on the services poster. */
  layout: "serif" | "wide" | "grid";
  slugs: string[];
};

/** Editorial grouping of the nine services for the homepage poster. */
export const SERVICE_GROUPS: ServiceGroup[] = [
  { key: "say", kicker: "Say it", title: "Brand & content", layout: "serif", slugs: ["content-writing", "social-media-marketing"] },
  {
    key: "build",
    kicker: "Build it",
    title: "Web & technology",
    layout: "wide",
    slugs: ["website-design-development", "software-solutions", "crm"],
  },
  {
    key: "grow",
    kicker: "Grow it",
    title: "Search & performance",
    layout: "grid",
    slugs: ["search-engine-optimization", "digital-marketing", "amazon-marketing", "application-optimization-marketing"],
  },
];
