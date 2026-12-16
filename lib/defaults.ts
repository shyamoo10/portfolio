import {
  DEFAULT_COLORS,
  type SiteData,
  type SiteSettings,
} from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  site_title: "Shyam Raj | DevOps & Backend Engineer",
  welcome_message:
    "Welcome to my terminal portfolio. Type a command or click a button to explore.",
  name: "Shyam Raj",
  role: "DevOps & Backend Engineer",
  intro_text: "I build reliable backends and automate how they ship.",
  about_text:
    "[PLACEHOLDER] Write your short bio here. Add your background, what you focus on, and the kind of role you want.\n\n[PLACEHOLDER] Add a second paragraph about how you work, or a highlight you want visitors to know.",
  photo_url: "/placeholders/photo.svg",
  resume_url: "/placeholders/resume-placeholder.pdf",
  email: "rajshyam151@gmail.com",
  location: "[PLACEHOLDER] Your City, Country",
  availability: "[PLACEHOLDER] Open to DevOps & Backend roles",
  colors: DEFAULT_COLORS,
};

/**
 * Placeholder content. Every item is marked [PLACEHOLDER].
 * Replace it in the admin panel at /admin or in supabase/schema.sql.
 */
export const DEFAULT_SITE_DATA: SiteData = {
  settings: DEFAULT_SETTINGS,
  projects: [
    {
      id: "11111111-1111-4111-8111-111111111111",
      title: "[PLACEHOLDER] Project One - Container Platform",
      description:
        "[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.",
      tech_stack: ["[PLACEHOLDER] Kubernetes", "[PLACEHOLDER] Docker", "[PLACEHOLDER] Terraform", "[PLACEHOLDER] AWS"],
      role: "[PLACEHOLDER] Your role (for example: Platform Engineer)",
      results: [
        "[PLACEHOLDER] Result one with a number (for example: cut deploy time by 40%)",
        "[PLACEHOLDER] Result two (for example: reduced cloud cost by 20%)",
      ],
      architecture_url: "/placeholders/architecture-1.svg",
      github_url: "https://github.com/shyamoo10",
      live_url: "",
      sort_order: 1,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      title: "[PLACEHOLDER] Project Two - CI/CD Pipeline",
      description:
        "[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.",
      tech_stack: ["[PLACEHOLDER] GitHub Actions", "[PLACEHOLDER] Docker", "[PLACEHOLDER] PostgreSQL"],
      role: "[PLACEHOLDER] Your role (for example: DevOps Engineer)",
      results: [
        "[PLACEHOLDER] Result one with a number",
        "[PLACEHOLDER] Result two",
      ],
      architecture_url: "/placeholders/architecture-2.svg",
      github_url: "https://github.com/shyamoo10",
      live_url: "",
      sort_order: 2,
    },
    {
      id: "33333333-3333-4333-8333-333333333333",
      title: "[PLACEHOLDER] Project Three - Backend Service",
      description:
        "[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.",
      tech_stack: ["[PLACEHOLDER] Go", "[PLACEHOLDER] PostgreSQL", "[PLACEHOLDER] Redis", "[PLACEHOLDER] Prometheus"],
      role: "[PLACEHOLDER] Your role (for example: Backend Engineer)",
      results: [
        "[PLACEHOLDER] Result one with a number",
        "[PLACEHOLDER] Result two",
      ],
      architecture_url: "/placeholders/architecture-3.svg",
      github_url: "https://github.com/shyamoo10",
      live_url: "",
      sort_order: 3,
    },
  ],
  skills: [
    { id: "10000000-0000-4000-8000-000000000001", category: "Backend", name: "[PLACEHOLDER] Python", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000002", category: "Backend", name: "[PLACEHOLDER] Go", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000003", category: "Backend", name: "[PLACEHOLDER] REST APIs", sort_order: 3 },
    { id: "10000000-0000-4000-8000-000000000004", category: "Cloud", name: "[PLACEHOLDER] AWS", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000005", category: "Cloud", name: "[PLACEHOLDER] Terraform", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000006", category: "Cloud", name: "[PLACEHOLDER] Linux", sort_order: 3 },
    { id: "10000000-0000-4000-8000-000000000007", category: "CI/CD", name: "[PLACEHOLDER] GitHub Actions", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000008", category: "CI/CD", name: "[PLACEHOLDER] Jenkins", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000009", category: "CI/CD", name: "[PLACEHOLDER] GitLab CI", sort_order: 3 },
    { id: "10000000-0000-4000-8000-000000000010", category: "Containers", name: "[PLACEHOLDER] Docker", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000011", category: "Containers", name: "[PLACEHOLDER] Kubernetes", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000012", category: "Containers", name: "[PLACEHOLDER] Helm", sort_order: 3 },
    { id: "10000000-0000-4000-8000-000000000013", category: "Databases", name: "[PLACEHOLDER] PostgreSQL", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000014", category: "Databases", name: "[PLACEHOLDER] Redis", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000015", category: "Databases", name: "[PLACEHOLDER] MongoDB", sort_order: 3 },
    { id: "10000000-0000-4000-8000-000000000016", category: "Monitoring", name: "[PLACEHOLDER] Prometheus", sort_order: 1 },
    { id: "10000000-0000-4000-8000-000000000017", category: "Monitoring", name: "[PLACEHOLDER] Grafana", sort_order: 2 },
    { id: "10000000-0000-4000-8000-000000000018", category: "Monitoring", name: "[PLACEHOLDER] ELK Stack", sort_order: 3 },
  ],
  experience: [
    {
      id: "20000000-0000-4000-8000-000000000001",
      company: "[PLACEHOLDER] Company Name",
      role: "[PLACEHOLDER] Job Title",
      period: "[PLACEHOLDER] Month Year - Present",
      location: "[PLACEHOLDER] City, Country",
      description: [
        "[PLACEHOLDER] Describe one responsibility or achievement.",
        "[PLACEHOLDER] Describe another responsibility or achievement.",
      ],
      sort_order: 1,
    },
  ],
  education: [
    {
      id: "30000000-0000-4000-8000-000000000001",
      institution: "[PLACEHOLDER] University or College Name",
      degree: "[PLACEHOLDER] Degree (for example: B.Tech in Computer Science)",
      period: "[PLACEHOLDER] Year - Year",
      details: "[PLACEHOLDER] Add coursework, projects or your grade if you want.",
      sort_order: 1,
    },
  ],
  certificates: [
    {
      id: "40000000-0000-4000-8000-000000000001",
      name: "[PLACEHOLDER] Certificate Name",
      issuer: "[PLACEHOLDER] Issuing Organization",
      date: "[PLACEHOLDER] Year",
      credential_url: "",
      sort_order: 1,
    },
  ],
  contacts: [
    {
      id: "50000000-0000-4000-8000-000000000001",
      kind: "contact",
      label: "Email",
      value: "rajshyam151@gmail.com",
      href: "mailto:rajshyam151@gmail.com",
      sort_order: 1,
    },
    {
      id: "50000000-0000-4000-8000-000000000002",
      kind: "contact",
      label: "Location",
      value: "[PLACEHOLDER] Your City, Country",
      href: "",
      sort_order: 2,
    },
    {
      id: "50000000-0000-4000-8000-000000000003",
      kind: "social",
      label: "GitHub",
      value: "github.com/shyamoo10",
      href: "https://github.com/shyamoo10",
      sort_order: 1,
    },
    {
      id: "50000000-0000-4000-8000-000000000004",
      kind: "social",
      label: "LinkedIn",
      value: "[PLACEHOLDER] linkedin.com/in/your-handle",
      href: "",
      sort_order: 2,
    },
  ],
};
