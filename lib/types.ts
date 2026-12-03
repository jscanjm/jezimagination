export type MediaRow = {
  id: string;
  storage_path: string;
  file_name: string;
  file_type: "image" | "video";
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  caption: string;
  focal_point: string;
  uploaded_at: string;
};

/** A media asset resolved to a public URL, safe to pass to client components. */
export type Asset = {
  id: string;
  url: string;
  type: "image" | "video";
  mime: string;
  alt: string;
  caption: string;
  width: number | null;
  height: number | null;
  focal: string;
};

export type Status = "draft" | "published" | "archived";

export type Project = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  tags: string[];
  client: string;
  year: number | null;
  role: string;
  services: string[];
  credits: string;
  summary: string;
  overview: string;
  challenge: string;
  objectives: string;
  strategy: string;
  execution: string;
  deliverables: string;
  results: string;
  cover_asset_id: string | null;
  video_url: string;
  video_asset_id: string | null;
  video_poster_asset_id: string | null;
  video_aspect: "16:9" | "9:16";
  status: Status;
  featured: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  is_demo: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type GalleryItem = { id?: string; asset_id: string; alt_text: string; caption: string; sort_order: number };

export type ProjectView = Project & { cover: Asset | null; gallery: (Asset & { itemCaption: string })[]; video: Asset | null; poster: Asset | null };

export type JournalPost = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  cover_asset_id: string | null;
  status: "draft" | "published";
  featured: boolean;
  seo_title: string;
  seo_description: string;
  is_demo: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
export type JournalView = JournalPost & { cover: Asset | null; readingMinutes: number };

export type Product = {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  category: string;
  description: string;
  price: number | null;
  currency: string;
  included_items: string[];
  benefits: string[];
  lynk_url: string;
  cover_asset_id: string | null;
  availability: "available" | "coming_soon" | "sold_out";
  status: Status;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  is_demo: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
export type ProductView = Product & { cover: Asset | null; gallery: (Asset & { itemCaption: string })[] };

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "archived";
  created_at: string;
};

export type TimelineItem = { title: string; place: string; period: string; note: string };
export type SiteContent = {
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    intro: string;
    currentlyExploring: string;
    chips: string[];
  };
  marqueeLabel: string;
  aboutPreview: { eyebrow: string; heading: string; body: string; highlights: { title: string; text: string }[] };
  expertise: {
    heading: string;
    intro: string;
    primary: { title: string; description: string; tags: string[] }[];
    supporting: { title: string; description: string }[];
  };
  works: { heading: string; intro: string };
  toolkit: { heading: string; intro: string; groups: { name: string; tools: { name: string; note: string }[] }[] };
  shop: { heading: string; intro: string };
  journal: { heading: string; intro: string };
  contact: { headingTop: string; headingBottom: string; blurb: string };
  about: {
    heading: string;
    intro: string;
    education: TimelineItem[];
    experience: TimelineItem[];
    leadership: TimelineItem[];
    philosophy: string;
    interests: string[];
  };
  footerTagline: string;
};

export type SocialLinks = { instagram?: string; tiktok?: string; linkedin?: string; youtube?: string; lynk?: string };

export type SiteSettings = {
  display_name: string;
  full_name: string;
  positioning: string;
  bio_short: string;
  bio_long: string;
  email: string;
  location: string;
  social_links: SocialLinks;
  hero_asset_id: string | null;
  about_asset_id: string | null;
  og_asset_id: string | null;
  content: SiteContent;
  seo_title: string;
  seo_description: string;
};
export type SettingsView = SiteSettings & { hero: Asset | null; aboutPhoto: Asset | null; og: Asset | null };
