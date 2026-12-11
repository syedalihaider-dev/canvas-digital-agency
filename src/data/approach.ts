export type ApproachStage = {
  key: "prime" | "sketch" | "colour" | "frame" | "exhibit";
  verb: string;
  title: string;
  body: string;
  /** Which part of the agency's offering this stage maps to. */
  disciplines: string;
};

/**
 * Canvas Digital's way of working, expressed through the brand's own metaphor
 * ("bring your dreams on canvas … the next masterpiece"). Each stage maps to
 * services the agency actually offers — no invented methodology claims.
 */
export const APPROACH: ApproachStage[] = [
  {
    key: "prime",
    verb: "Prime",
    title: "Prime the canvas",
    body: "Every piece starts with the surface. We get to know your business, your audience and the market you want to win before anything is drawn.",
    disciplines: "Discovery · Research · Audience",
  },
  {
    key: "sketch",
    verb: "Sketch",
    title: "Sketch the strategy",
    body: "Positioning, brand direction and a plan across channels — the lines that every later decision follows.",
    disciplines: "Strategy · Positioning · Keyword research",
  },
  {
    key: "colour",
    verb: "Colour",
    title: "Add the colour",
    body: "Identity, content and design that give your brand a voice people recognise — with zero compromise on quality.",
    disciplines: "Branding · Design · Content writing",
  },
  {
    key: "frame",
    verb: "Frame",
    title: "Build the frame",
    body: "Websites, apps, CRM and custom software engineered to hold the work — responsive, integrated and built to stay current.",
    disciplines: "Web · Apps · CRM · Software",
  },
  {
    key: "exhibit",
    verb: "Exhibit",
    title: "Exhibit the work",
    body: "Search, social, Amazon and digital campaigns that put the finished piece in front of the people ready to buy.",
    disciplines: "SEO · Social · Amazon · Digital marketing",
  },
];
