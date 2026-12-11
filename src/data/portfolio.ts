export type Project = {
  slug: string;
  name: string;
  category: string;
  image: string;
  width: number;
  height: number;
  alt: string;
};

/** Projects exactly as listed in the live site's "Our Work" section. */
export const PROJECTS: Project[] = [
  {
    slug: "agm-gaming",
    name: "AGM Gaming",
    category: "Branding",
    image: "/images/work/Branding.png",
    width: 318,
    height: 437,
    alt: "AGM Gaming brand identity — logo marks, controllers and album artwork",
  },
  {
    slug: "strikezone",
    name: "StrikeZone",
    category: "Mobile Apps",
    image: "/images/work/MobileApp-Works-Section-Images.jpg",
    width: 353,
    height: 485,
    alt: "StrikeZone mobile app screens showing player profile and payment flows",
  },
  {
    slug: "explain-art-videos",
    name: "Explain Art Videos",
    category: "Video Animation",
    image: "/images/work/VideoAnimation-Works-Section-Images.jpg",
    width: 353,
    height: 485,
    alt: "Explain Art Videos website for a video animation studio",
  },
  {
    slug: "enve",
    name: "Enve",
    category: "UI/UX",
    image: "/images/work/Website-UI-UX.jpg",
    width: 353,
    height: 485,
    alt: "Enve salon website UI shown across laptop and tablet screens",
  },
];

/** Headline used above the work on the live site. */
export const WORK_HEADLINE = "We design brands for brands that change the world";
