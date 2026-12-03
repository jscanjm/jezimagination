import type { SiteContent, SiteSettings } from "./types";

/** Default copy. Every field is editable in /admin/settings; these only fill gaps. */
export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    eyebrow: "Hello, welcome to my creative space",
    headline: "Hi, it’s Jezka.",
    subheadline: "I turn ideas into meaningful digital experiences.",
    intro:
      "I’m a Social Media Strategist & Content Creator passionate about helping brands grow through strategy, storytelling, and creativity.",
    currentlyExploring: "Social Media · AI · Digital Creativity",
    chips: ["Social Media Strategy", "Content Creation", "Digital Experiences"],
  },
  marqueeLabel: "A glimpse of my creative work",
  aboutPreview: {
    eyebrow: "About me",
    heading: "More Than Just Creating Content.",
    body:
      "I’m Jessica Massie, but most people know me as Jezka. My journey started with a background in Information Technology and grew into a passion for social media, digital creativity, and storytelling. I enjoy exploring how ideas can turn into meaningful content, how brands can connect with people, and how technology can make creative work even more exciting.",
    highlights: [
      { title: "My Background", text: "Information Technology" },
      { title: "My Journey", text: "Social Media & Digital Creative" },
      { title: "My Approach", text: "Strategy, Creativity & Continuous Learning" },
    ],
  },
  expertise: {
    heading: "What I Bring to the Table.",
    intro: "A combination of strategy, creativity, and execution to help brands grow and create real impact.",
    primary: [
      {
        title: "Social Media Strategy",
        description: "Building strategic social media presence that connects brands with the right audience.",
        tags: ["Strategy", "Planning", "Campaign", "Analytics"],
      },
      {
        title: "Content Creation",
        description: "Turning ideas into compelling content through visual storytelling and creative execution.",
        tags: ["Concept", "Copywriting", "Design", "Video Editing"],
      },
    ],
    supporting: [
      { title: "Creative Design", description: "Graphic Design, UI/UX, Visual Communication." },
      { title: "Digital Experience", description: "Website Design, Development, AI Exploration." },
      { title: "Community", description: "Community Building & Management." },
      { title: "Event Management", description: "Event Planning, Coordination & Promotion." },
    ],
  },
  works: {
    heading: "A Collection of Ideas Brought to Life.",
    intro: "Some of my best work across social media, content, design, and digital experiences.",
  },
  toolkit: {
    heading: "Tools Behind the Creativity.",
    intro: "The tools I use to plan, create, collaborate, and bring ideas to life.",
    groups: [
      { name: "Design & Production", tools: [{ name: "Canva", note: "Design" }, { name: "Figma", note: "UI/UX" }, { name: "CapCut", note: "Video Editing" }] },
      { name: "AI & Development", tools: [{ name: "ChatGPT", note: "" }, { name: "Claude", note: "" }, { name: "Gemini", note: "" }, { name: "Claude Code", note: "" }] },
      { name: "Planning & Productivity", tools: [{ name: "Notion", note: "" }, { name: "Google Sheets", note: "" }] },
    ],
  },
  shop: { heading: "Creative Resources, Made to Use.", intro: "Digital products built from real work — templates, guides and tools you can put to use right away." },
  journal: { heading: "Thoughts, Lessons, and Little Reminders.", intro: "My space to write about creativity, work, faith, and life in between." },
  contact: {
    headingTop: "Have an idea?",
    headingBottom: "Let’s make it happen.",
    blurb: "Whether it’s creative collaboration, a social media project, or simply an opportunity to exchange ideas, I’d love to hear from you.",
  },
  about: {
    heading: "A little more about me.",
    intro: "",
    education: [],
    experience: [],
    leadership: [],
    philosophy: "",
    interests: [],
  },
  footerTagline: "Creating with purpose. Growing with intention.",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  display_name: "Jezka",
  full_name: "Jessica Massie",
  positioning: "Social Media Strategist & Content Creator",
  bio_short: "Social Media Strategist & Content Creator",
  bio_long: "",
  email: "",
  location: "",
  social_links: {},
  hero_asset_id: null,
  about_asset_id: null,
  og_asset_id: null,
  content: DEFAULT_CONTENT,
  seo_title: "Jezka — Social Media Strategist & Content Creator",
  seo_description:
    "Jezka (Jessica Massie) is a Social Media Strategist & Content Creator who turns ideas into meaningful digital experiences.",
};

/** Deep-merge stored content over defaults so new fields always have a value. */
export function mergeContent(stored: unknown): SiteContent {
  const s = (stored && typeof stored === "object" ? stored : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, def] of Object.entries(DEFAULT_CONTENT)) {
    const v = s[k];
    if (def && typeof def === "object" && !Array.isArray(def) && v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = { ...def, ...(v as object) };
    } else {
      out[k] = v === undefined || v === null ? def : v;
    }
  }
  return out as SiteContent;
}
