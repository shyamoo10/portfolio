"use client";

import {
  LIMITS,
  cleanLine,
  cleanLines,
  cleanSingleLine,
  cleanText,
  safeEmail,
  safeImageUrl,
  safeLinkHref,
  safeWebUrl,
} from "./content";
import type { CollectionConfig } from "./adminSchema";
import type { SiteSettings, ThemeColors } from "./types";

const TEXT_LIMITS: Record<string, number> = {
  title: LIMITS.shortText,
  description: LIMITS.description,
  role: LIMITS.role,
  name: LIMITS.shortText,
  category: LIMITS.label,
  company: LIMITS.shortText,
  period: LIMITS.period,
  location: LIMITS.location,
  institution: LIMITS.shortText,
  degree: LIMITS.shortText,
  details: LIMITS.details,
  issuer: LIMITS.shortText,
  date: LIMITS.period,
  label: LIMITS.label,
  value: LIMITS.value,
};

const LINK_FIELDS = new Set(["href"]);

export type ValidationResult =
  | { ok: true; payload: Record<string, unknown> }
  | { ok: false; error: string };

export function validateRow(
  config: CollectionConfig,
  row: Record<string, unknown>,
): ValidationResult {
  const payload: Record<string, unknown> = {};

  for (const field of config.fields) {
    const raw = row[field.name];

    if (field.type === "lines") {
      const maxItems = field.name === "tech_stack" ? LIMITS.maxTech : LIMITS.maxLines;
      const maxLength =
        field.name === "tech_stack" ? LIMITS.shortLine : LIMITS.longLine;
      const lines = cleanLines(raw, maxItems).map((line) =>
        cleanLine(line, maxLength),
      );
      if (lines.length > maxItems) {
        return { ok: false, error: `Too many items in "${field.label}".` };
      }
      payload[field.name] = lines;
      continue;
    }

    let text = cleanText(raw, TEXT_LIMITS[field.name] ?? LIMITS.description);
    if (field.type === "select") {
      const options = field.options ?? [];
      payload[field.name] = options.includes(text as never)
        ? text
        : String(options[0] ?? "");
      continue;
    }
    if (field.type === "url") {
      if (LINK_FIELDS.has(field.name)) {
        const href = safeLinkHref(raw);
        const current = String(raw ?? "").trim();
        if (current && !href) {
          return {
            ok: false,
            error: `"${field.label}" must start with https://, http://, mailto: or tel:.`,
          };
        }
        payload[field.name] = href;
      } else {
        const url = safeWebUrl(raw);
        const current = String(raw ?? "").trim();
        if (current && !url) {
          return {
            ok: false,
            error: `"${field.label}" must be a full http or https link.`,
          };
        }
        payload[field.name] = url;
      }
      continue;
    }
    if (field.name === "architecture_url") {
      const image = safeImageUrl(raw);
      const current = String(raw ?? "").trim();
      if (current && !image) {
        return { ok: false, error: `"${field.label}" must be a valid image URL.` };
      }
      payload[field.name] = image;
      continue;
    }
    if (
      field.name === "title" ||
      field.name === "name" ||
      field.name === "label" ||
      field.name === "role" ||
      field.name === "company" ||
      field.name === "institution" ||
      field.name === "issuer"
    ) {
      text = cleanSingleLine(text, TEXT_LIMITS[field.name] ?? LIMITS.shortText);
    }
    if (field.required && !String(text).trim()) {
      return { ok: false, error: `Please fill in the "${field.label}" field.` };
    }
    payload[field.name] = text;
  }

  payload.sort_order = Number(row.sort_order) || 0;
  return { ok: true, payload };
}

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function validateSettings(
  settings: SiteSettings,
  section: "intro" | "media" | "site",
): { ok: true; payload: SiteSettings } | { ok: false; error: string } {
  const clean: SiteSettings = {
    ...settings,
    site_title: cleanSingleLine(settings.site_title, LIMITS.siteTitle),
    welcome_message: cleanText(settings.welcome_message, LIMITS.welcome),
    name: cleanSingleLine(settings.name, LIMITS.name),
    role: cleanSingleLine(settings.role, LIMITS.role),
    intro_text: cleanText(settings.intro_text, LIMITS.intro),
    about_text: cleanText(settings.about_text, LIMITS.about),
    photo_url: safeImageUrl(settings.photo_url),
    resume_url: safeWebUrl(settings.resume_url),
    email: safeEmail(settings.email),
    location: cleanSingleLine(settings.location, LIMITS.location),
    availability: cleanSingleLine(settings.availability, LIMITS.availability),
  };

  if (settings.email.trim() && !clean.email) {
    return { ok: false, error: "The public email must be a valid email address." };
  }
  if (settings.photo_url.trim() && !clean.photo_url) {
    return { ok: false, error: "The profile photo URL is not valid." };
  }
  if (settings.resume_url.trim() && !clean.resume_url) {
    return {
      ok: false,
      error: "The resume URL must be a full http or https link.",
    };
  }
  if (section === "site") {
    const keys: (keyof ThemeColors)[] = [
      "background",
      "text",
      "prompt",
      "command",
      "heading",
      "highlight",
    ];
    for (const key of keys) {
      if (!HEX_COLOR.test(clean.colors[key].trim())) {
        return {
          ok: false,
          error: "Each color must be a hex value like #1a1b26.",
        };
      }
    }
  }
  if (clean.name.length > LIMITS.name || clean.role.length > LIMITS.role) {
    return { ok: false, error: "Name or role is too long." };
  }
  return { ok: true, payload: clean };
}
