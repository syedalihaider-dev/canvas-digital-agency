export type Insight = {
  title: string;
  category: string;
  author: string;
  date: string; // ISO
  excerpt: string;
  href: string;
  image: string;
};

/** Latest articles featured on the live homepage (from the Canvas Digital blog). */
export const INSIGHTS: Insight[] = [
  {
    title: "A Glimpse into Mixed Realities — Apple Vision Pro Points the Way",
    category: "Technology",
    author: "Ibrahim Hussain",
    date: "2024-03-08",
    excerpt:
      "An in-depth look at how Vision Pro merges virtual and augmented realities, opening new horizons for creativity and productivity.",
    href: "https://www.canvasdigital.net/blog/technology/apple-vision-pro-points-the-way",
    image: "/images/blog/apple-vision-pro.jpg",
  },
  {
    title: "Voice Activated Advertising — Strategies and Impact",
    category: "Branding",
    author: "Sophia Qazi",
    date: "2024-02-29",
    excerpt:
      "Voice assistants open new ways for businesses to connect with consumers through audio — and new ways to deliver targeted messages.",
    href: "https://www.canvasdigital.net/blog/branding/strategies-of-voice-activated-advertising",
    image: "/images/blog/voice-activated-advertising.jpg",
  },
  {
    title: "Maximizing Impact with Social Media Automation",
    category: "Branding",
    author: "Sophia Qazi",
    date: "2024-02-23",
    excerpt:
      "The sweet spot is blending the efficiency of automation with the feel of real human interaction.",
    href: "https://www.canvasdigital.net/blog/branding/impact-with-social-media-automation",
    image: "/images/blog/social-media-automation.jpg",
  },
];
