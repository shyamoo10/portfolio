import { DEFAULT_COLORS, type SiteData, type SiteSettings } from "./types";

/**
 * Neutral fallback settings. No personal contact details, no placeholder
 * instructions and no admin hints. The site reads its content from Supabase.
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  site_title: "Shyam Raj | DevOps & Backend Engineer",
  welcome_message:
    "Welcome to my terminal portfolio. Type a command or click a button to explore.",
  name: "Shyam Raj",
  role: "DevOps & Backend Engineer",
  intro_text: "I build reliable backends and automate how they ship.",
  about_text: "",
  photo_url: "",
  resume_url: "",
  email: "",
  location: "",
  availability: "",
  colors: DEFAULT_COLORS,
};

export const EMPTY_SITE_DATA: SiteData = {
  settings: DEFAULT_SETTINGS,
  projects: [],
  skills: [],
  experience: [],
  education: [],
  certificates: [],
  contacts: [],
};
