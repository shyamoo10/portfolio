/**
 * Shared text helpers. Public pages use these to clean and validate content
 * before rendering it. Nothing here renders raw HTML.
 */

export const LIMITS = {
  name: 80,
  role: 100,
  siteTitle: 120,
  shortText: 160,
  welcome: 300,
  intro: 300,
  about: 6000,
  location: 120,
  availability: 160,
  email: 254,
  label: 80,
  value: 300,
  description: 4000,
  details: 2000,
  period: 100,
  longLine: 500,
  shortLine: 160,
  maxLines: 40,
  maxTech: 30,
  url: 1000,
  hexColor: 9,
} as const;

const WEB_URL = /^https?:\/\/[^\s]+$/i;
const LINK_HREF = /^(https?:\/\/|mailto:|tel:)[^\s]*$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function safeWebUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > LIMITS.url) return "";
  return WEB_URL.test(trimmed) ? trimmed : "";
}

export function safeLinkHref(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > LIMITS.url) return "";
  if (LINK_HREF.test(trimmed)) return trimmed;
  return "";
}

/** Image source: https URL or a site-relative path. Blocks javascript:, data:, svg uploads. */
export function safeImageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > LIMITS.url) return "";
  if (/^\/(?!\/)[A-Za-z0-9._~\-/]*$/.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

export function safeEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > LIMITS.email) return "";
  return EMAIL.test(trimmed) ? trimmed : "";
}

export function cleanText(value: unknown, maxLength: number = LIMITS.description): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s{0,3}#{1,6}\s+/, "")
        .replace(/^\s{0,3}>\s?/, "")
        .replace(/```/g, "")
        .replace(/\*\*|__/g, "")
        .replace(/`/g, "")
        .trimEnd(),
    )
    .join("\n")
    .trim()
    .slice(0, maxLength);
}

export function cleanLine(value: unknown, maxLength: number = LIMITS.longLine): string {
  return cleanText(value, maxLength)
    .replace(/^\s*(?:[-*]|\u2022)\s+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function cleanLines(value: unknown, maxItems: number = LIMITS.maxLines): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanLine(item))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function cleanSingleLine(value: unknown, maxLength: number = LIMITS.shortText): string {
  return cleanText(value, maxLength).replace(/\s+/g, " ").trim();
}

export function splitParagraphs(value: string): string[] {
  return value
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Projects marked "(Planned)" must not show results or live links. */
export function isPlannedTitle(title: string): boolean {
  return /\(\s*planned\s*\)/i.test(title);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value.trim());
}
