import { DEFAULT_COLORS, type ThemeColors } from "./types";

export type Theme = {
  name: string;
  label: string;
  colors: ThemeColors;
};

export const FALLBACK_THEME_COLORS = DEFAULT_COLORS;

/** Builds the list of selectable themes. "default" uses the colors from site settings. */
export function buildThemes(siteColors: ThemeColors): Theme[] {
  return [
    { name: "default", label: "Site theme (colors from settings)", colors: siteColors },
    {
      name: "light",
      label: "Light",
      colors: {
        background: "#e1e2e7",
        text: "#343b58",
        prompt: "#587539",
        command: "#2e7de9",
        heading: "#9854b2",
        highlight: "#b15c00",
      },
    },
    {
      name: "amber",
      label: "Amber",
      colors: {
        background: "#1c1710",
        text: "#f5d7a1",
        prompt: "#ffb000",
        command: "#ffd580",
        heading: "#ffcc66",
        highlight: "#ff8c00",
      },
    },
    {
      name: "matrix",
      label: "Matrix",
      colors: {
        background: "#0b1a0f",
        text: "#b8f5c8",
        prompt: "#4cff7a",
        command: "#8affb0",
        heading: "#b6ffcc",
        highlight: "#ffe066",
      },
    },
  ];
}

export function themeToCssVars(colors: ThemeColors): Record<string, string> {
  return {
    "--term-bg": colors.background,
    "--term-text": colors.text,
    "--term-prompt": colors.prompt,
    "--term-command": colors.command,
    "--term-heading": colors.heading,
    "--term-highlight": colors.highlight,
  };
}
