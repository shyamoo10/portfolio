import { createClient } from "@supabase/supabase-js";
import {
  LIMITS,
  cleanLine,
  cleanLines,
  cleanSingleLine,
  cleanText,
  isHexColor,
  safeEmail,
  safeImageUrl,
  safeLinkHref,
  safeWebUrl,
} from "./content";
import { DEFAULT_SETTINGS, EMPTY_SITE_DATA } from "./defaults";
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

const SETTINGS_COLUMNS =
  "site_title,welcome_message,name,role,intro_text,about_text,photo_url,resume_url,email,location,availability,colors";
const PROJECT_COLUMNS =
  "id,title,description,tech_stack,role,results,architecture_url,github_url,live_url,sort_order";
const SKILL_COLUMNS = "id,category,name,sort_order";
const EXPERIENCE_COLUMNS =
  "id,company,role,period,location,description,sort_order";
const EDUCATION_COLUMNS =
  "id,institution,degree,period,details,sort_order";
const CERTIFICATE_COLUMNS =
  "id,name,issuer,date,credential_url,sort_order";
const CONTACT_COLUMNS = "id,kind,label,value,href,sort_order";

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

function hex(value: unknown, fallback: string): string {
  return isHexColor(value) ? value.trim() : fallback;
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
    site_title: cleanSingleLine(
      str(raw.site_title, DEFAULT_SETTINGS.site_title),
      LIMITS.siteTitle,
    ),
    welcome_message: cleanText(
      str(raw.welcome_message, DEFAULT_SETTINGS.welcome_message),
      LIMITS.welcome,
    ),
    name: cleanSingleLine(str(raw.name, DEFAULT_SETTINGS.name), LIMITS.name),
    role: cleanSingleLine(str(raw.role, DEFAULT_SETTINGS.role), LIMITS.role),
    intro_text: cleanText(
      str(raw.intro_text, DEFAULT_SETTINGS.intro_text),
      LIMITS.intro,
    ),
    about_text: cleanText(str(raw.about_text), LIMITS.about),
    photo_url: safeImageUrl(raw.photo_url),
    resume_url: safeWebUrl(raw.resume_url),
    email: safeEmail(raw.email),
    location: cleanSingleLine(raw.location, LIMITS.location),
    availability: cleanSingleLine(raw.availability, LIMITS.availability),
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
    title: cleanSingleLine(row.title, LIMITS.shortText),
    description: cleanText(row.description, LIMITS.description),
    tech_stack: cleanLines(row.tech_stack, LIMITS.maxTech).map((item) =>
      cleanLine(item, LIMITS.shortLine),
    ),
    role: cleanSingleLine(row.role, LIMITS.role),
    results: cleanLines(row.results),
    architecture_url: safeImageUrl(row.architecture_url),
    github_url: safeWebUrl(row.github_url),
    live_url: safeWebUrl(row.live_url),
    sort_order: num(row.sort_order),
  };
}

function normalizeSkill(row: Record<string, unknown>): Skill {
  return {
    id: str(row.id),
    category: toSkillCategory(row.category),
    name: cleanSingleLine(row.name, LIMITS.shortLine),
    sort_order: num(row.sort_order),
  };
}

function normalizeExperience(row: Record<string, unknown>): Experience {
  return {
    id: str(row.id),
    company: cleanSingleLine(row.company, LIMITS.shortText),
    role: cleanSingleLine(row.role, LIMITS.role),
    period: cleanSingleLine(row.period, LIMITS.period),
    location: cleanSingleLine(row.location, LIMITS.location),
    description: cleanLines(row.description),
    sort_order: num(row.sort_order),
  };
}

function normalizeEducation(row: Record<string, unknown>): Education {
  return {
    id: str(row.id),
    institution: cleanSingleLine(row.institution, LIMITS.shortText),
    degree: cleanSingleLine(row.degree, LIMITS.shortText),
    period: cleanSingleLine(row.period, LIMITS.period),
    details: cleanText(row.details, LIMITS.details),
    sort_order: num(row.sort_order),
  };
}

function normalizeCertificate(row: Record<string, unknown>): Certificate {
  return {
    id: str(row.id),
    name: cleanSingleLine(row.name, LIMITS.shortText),
    issuer: cleanSingleLine(row.issuer, LIMITS.shortText),
    date: cleanSingleLine(row.date, LIMITS.period),
    credential_url: safeWebUrl(row.credential_url),
    sort_order: num(row.sort_order),
  };
}

function normalizeContact(row: Record<string, unknown>): ContactLink {
  return {
    id: str(row.id),
    kind: row.kind === "social" ? "social" : "contact",
    label: cleanSingleLine(row.label, LIMITS.label),
    value: cleanSingleLine(row.value, LIMITS.value),
    href: safeLinkHref(row.href),
    sort_order: num(row.sort_order),
  };
}

function byOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Loads public content with explicit column lists. Runs only on the server.
 * When Supabase is not set up or a query fails, the site shows neutral empty
 * sections. Raw database errors stay in the server log.
 */
export async function getSiteData(): Promise<SiteData> {
  if (!isSupabaseConfigured) return EMPTY_SITE_DATA;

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
    supabase
      .from("site_settings")
      .select(SETTINGS_COLUMNS)
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .order("sort_order", { ascending: true }),
    supabase
      .from("skills")
      .select(SKILL_COLUMNS)
      .order("sort_order", { ascending: true }),
    supabase
      .from("experience")
      .select(EXPERIENCE_COLUMNS)
      .order("sort_order", { ascending: true }),
    supabase
      .from("education")
      .select(EDUCATION_COLUMNS)
      .order("sort_order", { ascending: true }),
    supabase
      .from("certificates")
      .select(CERTIFICATE_COLUMNS)
      .order("sort_order", { ascending: true }),
    supabase
      .from("contacts")
      .select(CONTACT_COLUMNS)
      .order("sort_order", { ascending: true }),
  ]);

  const logError = (name: string, error: { message: string } | null) => {
    if (error) {
      console.error(`[data] Could not load ${name}`);
    }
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
    ? byOrder(
        projectsRes.data.map((row) =>
          normalizeProject(row as Record<string, unknown>),
        ),
      )
    : [];
  const skills = Array.isArray(skillsRes.data)
    ? byOrder(
        skillsRes.data.map((row) => normalizeSkill(row as Record<string, unknown>)),
      )
    : [];
  const experience = Array.isArray(experienceRes.data)
    ? byOrder(
        experienceRes.data.map((row) =>
          normalizeExperience(row as Record<string, unknown>),
        ),
      )
    : [];
  const education = Array.isArray(educationRes.data)
    ? byOrder(
        educationRes.data.map((row) =>
          normalizeEducation(row as Record<string, unknown>),
        ),
      )
    : [];
  const certificates = Array.isArray(certificatesRes.data)
    ? byOrder(
        certificatesRes.data.map((row) =>
          normalizeCertificate(row as Record<string, unknown>),
        ),
      )
    : [];
  const contacts = Array.isArray(contactsRes.data)
    ? byOrder(
        contactsRes.data.map((row) =>
          normalizeContact(row as Record<string, unknown>),
        ),
      )
    : [];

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
