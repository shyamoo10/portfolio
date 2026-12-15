export const SKILL_CATEGORIES = [
  "Backend",
  "Cloud",
  "CI/CD",
  "Containers",
  "Databases",
  "Monitoring",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export type ContactKind = "contact" | "social";

export type ThemeColors = {
  background: string;
  text: string;
  prompt: string;
  command: string;
  heading: string;
  highlight: string;
};

export const DEFAULT_COLORS: ThemeColors = {
  background: "#1a1b26",
  text: "#c0caf5",
  prompt: "#9ece6a",
  command: "#7aa2f7",
  heading: "#bb9af7",
  highlight: "#ff9e64",
};

export type SiteSettings = {
  site_title: string;
  welcome_message: string;
  name: string;
  role: string;
  intro_text: string;
  about_text: string;
  photo_url: string;
  resume_url: string;
  email: string;
  location: string;
  availability: string;
  colors: ThemeColors;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  tech_stack: string[];
  role: string;
  results: string[];
  architecture_url: string;
  github_url: string;
  live_url: string;
  sort_order: number;
};

export type Skill = {
  id: string;
  category: SkillCategory;
  name: string;
  sort_order: number;
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  description: string[];
  sort_order: number;
};

export type Education = {
  id: string;
  institution: string;
  degree: string;
  period: string;
  details: string;
  sort_order: number;
};

export type Certificate = {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credential_url: string;
  sort_order: number;
};

export type ContactLink = {
  id: string;
  kind: ContactKind;
  label: string;
  value: string;
  href: string;
  sort_order: number;
};

export type SiteData = {
  settings: SiteSettings;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  certificates: Certificate[];
  contacts: ContactLink[];
};
