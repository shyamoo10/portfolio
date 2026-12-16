import { SKILL_CATEGORIES } from "./types";

export type FieldType =
  | "text"
  | "textarea"
  | "lines"
  | "select"
  | "url"
  | "image"
  | "pdf";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  help?: string;
  options?: readonly string[];
  full?: boolean;
  required?: boolean;
};

export type CollectionConfig = {
  key: string;
  table: string;
  title: string;
  description: string;
  itemLabel: string;
  titleField: string;
  fields: FieldConfig[];
  defaults: Record<string, unknown>;
};

export const COLLECTIONS: CollectionConfig[] = [
  {
    key: "projects",
    table: "projects",
    title: "Projects",
    description:
      "Add, edit, delete and reorder projects. Each project shows on the terminal and the Simple View.",
    itemLabel: "project",
    titleField: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        placeholder: "Project name",
        full: true,
        required: true,
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "What problem does it solve? What did you build?",
        full: true,
      },
      {
        name: "tech_stack",
        label: "Tech stack",
        type: "lines",
        placeholder: "One item per line, for example:\nDocker\nKubernetes",
        help: "One item per line.",
        full: true,
      },
      {
        name: "role",
        label: "Your role",
        type: "text",
        placeholder: "For example: Backend Engineer",
      },
      {
        name: "github_url",
        label: "GitHub link",
        type: "url",
        placeholder: "https://github.com/you/repo",
      },
      {
        name: "live_url",
        label: "Live link",
        type: "url",
        placeholder: "https://your-demo.example.com",
      },
      {
        name: "results",
        label: "Results",
        type: "lines",
        placeholder: "One result per line, for example:\nCut deploy time by 40%",
        help: "One result per line. Numbers are good. Leave empty if you do not have results yet.",
        full: true,
      },
      {
        name: "architecture_url",
        label: "Architecture diagram image",
        type: "image",
        help: "PNG, JPG, WebP or GIF. Up to 5 MB.",
        full: true,
      },
    ],
    defaults: {
      title: "",
      description: "",
      tech_stack: [],
      role: "",
      results: [],
      architecture_url: "",
      github_url: "",
      live_url: "",
    },
  },
  {
    key: "skills",
    table: "skills",
    title: "Skills",
    description:
      "Skills are grouped into Backend, Cloud, CI/CD, Containers, Databases and Monitoring.",
    itemLabel: "skill",
    titleField: "name",
    fields: [
      {
        name: "category",
        label: "Category",
        type: "select",
        options: SKILL_CATEGORIES,
        required: true,
      },
      {
        name: "name",
        label: "Skill name",
        type: "text",
        placeholder: "For example: Docker",
        required: true,
      },
    ],
    defaults: {
      category: "Backend",
      name: "",
    },
  },
  {
    key: "experience",
    table: "experience",
    title: "Experience",
    description: "Work experience. Newest first is a good default.",
    itemLabel: "experience entry",
    titleField: "role",
    fields: [
      {
        name: "role",
        label: "Job title",
        type: "text",
        placeholder: "For example: DevOps Engineer",
        required: true,
      },
      {
        name: "company",
        label: "Company",
        type: "text",
        placeholder: "Company name",
        required: true,
      },
      {
        name: "period",
        label: "Period",
        type: "text",
        placeholder: "For example: Jan 2024 - Present",
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        placeholder: "For example: Bengaluru, India (or Remote)",
      },
      {
        name: "description",
        label: "What you did",
        type: "lines",
        placeholder: "One point per line, for example:\nBuilt CI pipelines for 20 services",
        help: "One point per line.",
        full: true,
      },
    ],
    defaults: {
      role: "",
      company: "",
      period: "",
      location: "",
      description: [],
    },
  },
  {
    key: "education",
    table: "education",
    title: "Education",
    description: "Degrees, colleges and courses.",
    itemLabel: "education entry",
    titleField: "institution",
    fields: [
      {
        name: "institution",
        label: "Institution",
        type: "text",
        placeholder: "University or college name",
        full: true,
        required: true,
      },
      {
        name: "degree",
        label: "Degree",
        type: "text",
        placeholder: "For example: B.Tech in Computer Science",
      },
      {
        name: "period",
        label: "Period",
        type: "text",
        placeholder: "For example: 2020 - 2024",
      },
      {
        name: "details",
        label: "Details",
        type: "textarea",
        placeholder: "Coursework, projects or grade (optional)",
        full: true,
      },
    ],
    defaults: {
      institution: "",
      degree: "",
      period: "",
      details: "",
    },
  },
  {
    key: "certificates",
    table: "certificates",
    title: "Certificates",
    description: "Certifications and courses you finished.",
    itemLabel: "certificate",
    titleField: "name",
    fields: [
      {
        name: "name",
        label: "Certificate name",
        type: "text",
        placeholder: "For example: AWS Certified Cloud Practitioner",
        full: true,
        required: true,
      },
      {
        name: "issuer",
        label: "Issued by",
        type: "text",
        placeholder: "For example: Amazon Web Services",
      },
      {
        name: "date",
        label: "Date or year",
        type: "text",
        placeholder: "For example: 2025",
      },
      {
        name: "credential_url",
        label: "Credential link",
        type: "url",
        placeholder: "https://...",
        full: true,
      },
    ],
    defaults: {
      name: "",
      issuer: "",
      date: "",
      credential_url: "",
    },
  },
  {
    key: "contacts",
    table: "contacts",
    title: "Contacts & Social links",
    description:
      "Choose Contact for email, phone or location. Choose Social link for GitHub, LinkedIn and more.",
    itemLabel: "contact or link",
    titleField: "label",
    fields: [
      {
        name: "kind",
        label: "Type",
        type: "select",
        options: ["contact", "social"] as const,
      },
      {
        name: "label",
        label: "Label",
        type: "text",
        placeholder: "For example: GitHub or Email",
        required: true,
      },
      {
        name: "value",
        label: "Shown text",
        type: "text",
        placeholder: "For example: github.com/your-name",
        full: true,
      },
      {
        name: "href",
        label: "Link",
        type: "url",
        placeholder: "https://... or mailto:you@example.com",
        help: "Leave empty to show plain text with no link.",
        full: true,
      },
    ],
    defaults: {
      kind: "contact",
      label: "",
      value: "",
      href: "",
    },
  },
];
