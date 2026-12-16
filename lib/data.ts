import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS, DEFAULT_SITE_DATA } from "./defaults";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from "./supabase/config";
import {
  DEFAULT_COLORS,
  SKILL_CATEGORIES,
  type Certificate,
  type ContactLink,
  type Education,
  type Experience,
  type Project,
  type SiteData,
  type SiteSettings,
  type Skill,
  type SkillCategory,
  type ThemeColors,
} from "./types";

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))
      ? Number(value)
      : fallback;
}

function strArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function hex(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value.trim())
    ? value.trim()
    : fallback;
}

export function normalizeColors(value: unknown): ThemeColors {
  const raw =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    background: hex(raw.background, DEFAULT_COLORS.background),
    text: hex(raw.text, DEFAULT_COLORS.text),
    prompt: hex(raw.prompt, DEFAULT_COLORS.prompt),
    command: hex(raw.command, DEFAULT_COLORS.command),
    heading: hex(raw.heading, DEFAULT_COLORS.heading),
    highlight: hex(raw.highlight, DEFAULT_COLORS.highlight),
  };
}

export function normalizeSettings(row: unknown): SiteSettings {
  const raw =
    row && typeof row === "object" ? (row as Record<string, unknown>) : {};
  return {
    site_title: str(raw.site_title, DEFAULT_SETTINGS.site_title),
    welcome_message: str(raw.welcome_message, DEFAULT_SETTINGS.welcome_message),
    name: str(raw.name, DEFAULT_SETTINGS.name),
    role: str(raw.role, DEFAULT_SETTINGS.role),
    intro_text: str(raw.intro_text, DEFAULT_SETTINGS.intro_text),
    about_text: str(raw.about_text, DEFAULT_SETTINGS.about_text),
    photo_url: str(raw.photo_url, DEFAULT_SETTINGS.photo_url),
    resume_url: str(raw.resume_url, DEFAULT_SETTINGS.resume_url),
    email: str(raw.email, DEFAULT_SETTINGS.email),
    location: str(raw.location, DEFAULT_SETTINGS.location),
    availability: str(raw.availability, DEFAULT_SETTINGS.availability),
    colors: normalizeColors(raw.colors),
  };
}

function toSkillCategory(value: unknown): SkillCategory {
  return SKILL_CATEGORIES.includes(value as SkillCategory)
    ? (value as SkillCategory)
    : "Backend";
}

function normalizeProject(row: Record<string, unknown>): Project {
  return {
    id: str(row.id),
    title: str(row.title),
    description: str(row.description),
    tech_stack: strArray(row.tech_stack),
    role: str(row.role),
    results: strArray(row.results),
    architecture_url: str(row.architecture_url),
    github_url: str(row.github_url),
    live_url: str(row.live_url),
    sort_order: num(row.sort_order),
  };
}

function normalizeSkill(row: Record<string, unknown>): Skill {
  return {
    id: str(row.id),
    category: toSkillCategory(row.category),
    name: str(row.name),
    sort_order: num(row.sort_order),
  };
}

function normalizeExperience(row: Record<string, unknown>): Experience {
  return {
    id: str(row.id),
    company: str(row.company),
    role: str(row.role),
    period: str(row.period),
    location: str(row.location),
    description: strArray(row.description),
    sort_order: num(row.sort_order),
  };
}

function normalizeEducation(row: Record<string, unknown>): Education {
  return {
    id: str(row.id),
    institution: str(row.institution),
    degree: str(row.degree),
    period: str(row.period),
    details: str(row.details),
    sort_order: num(row.sort_order),
  };
}

function normalizeCertificate(row: Record<string, unknown>): Certificate {
  return {
    id: str(row.id),
    name: str(row.name),
    issuer: str(row.issuer),
    date: str(row.date),
    credential_url: str(row.credential_url),
    sort_order: num(row.sort_order),
  };
}

function normalizeContact(row: Record<string, unknown>): ContactLink {
  return {
    id: str(row.id),
    kind: row.kind === "social" ? "social" : "contact",
    label: str(row.label),
    value: str(row.value),
    href: str(row.href),
    sort_order: num(row.sort_order),
  };
}

function byOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Loads all public content. Runs only on the server.
 * Falls back to clearly marked placeholder content when Supabase is not set up
 * or a table is empty, so the site never breaks.
 */
export async function getSiteData(): Promise<SiteData> {
  if (!isSupabaseConfigured) return DEFAULT_SITE_DATA;

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [
    settingsRes,
    projectsRes,
    skillsRes,
    experienceRes,
    educationRes,
    certificatesRes,
    contactsRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    supabase.from("skills").select("*").order("sort_order", { ascending: true }),
    supabase.from("experience").select("*").order("sort_order", { ascending: true }),
    supabase.from("education").select("*").order("sort_order", { ascending: true }),
    supabase.from("certificates").select("*").order("sort_order", { ascending: true }),
    supabase.from("contacts").select("*").order("sort_order", { ascending: true }),
  ]);

  const logError = (name: string, error: { message: string } | null) => {
    if (error) console.error(`[data] Could not load ${name}: ${error.message}`);
  };
  logError("site_settings", settingsRes.error);
  logError("projects", projectsRes.error);
  logError("skills", skillsRes.error);
  logError("experience", experienceRes.error);
  logError("education", educationRes.error);
  logError("certificates", certificatesRes.error);
  logError("contacts", contactsRes.error);

  const settings = settingsRes.data
    ? normalizeSettings(settingsRes.data)
    : DEFAULT_SETTINGS;

  const projects = Array.isArray(projectsRes.data)
    ? byOrder(projectsRes.data.map((row) => normalizeProject(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.projects;
  const skills = Array.isArray(skillsRes.data)
    ? byOrder(skillsRes.data.map((row) => normalizeSkill(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.skills;
  const experience = Array.isArray(experienceRes.data)
    ? byOrder(experienceRes.data.map((row) => normalizeExperience(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.experience;
  const education = Array.isArray(educationRes.data)
    ? byOrder(educationRes.data.map((row) => normalizeEducation(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.education;
  const certificates = Array.isArray(certificatesRes.data)
    ? byOrder(certificatesRes.data.map((row) => normalizeCertificate(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.certificates;
  const contacts = Array.isArray(contactsRes.data)
    ? byOrder(contactsRes.data.map((row) => normalizeContact(row as Record<string, unknown>)))
    : DEFAULT_SITE_DATA.contacts;

  return {
    settings,
    projects,
    skills,
    experience,
    education,
    certificates,
    contacts,
  };
}
