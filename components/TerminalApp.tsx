"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import SiteImage from "@/components/SiteImage";
import { isPlannedTitle, splitParagraphs } from "@/lib/content";
import { buildThemes, themeToCssVars } from "@/lib/themes";
import { SKILL_CATEGORIES, type SiteData } from "@/lib/types";

const COMMANDS = [
  "help",
  "about",
  "projects",
  "skills",
  "experience",
  "education",
  "certs",
  "resume",
  "contact",
  "theme",
  "clear",
] as const;

const BOOT_LINES = [
  "shyam@portfolio login: shyam",
  "Starting terminal portfolio...",
  "Loading profile, projects and skills...",
  "Ready.",
];

type Line = { id: number; node: ReactNode };

function safeHref(href: string): string {
  const trimmed = href.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return "";
}

function externalProps(href: string) {
  return /^https?:\/\//i.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () =>
    Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  return dp[a.length][b.length];
}

function suggestCommand(input: string): string | null {
  let best: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const command of COMMANDS) {
    const distance = levenshtein(input, command);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = command;
    }
  }
  return bestDistance <= 2 ? best : null;
}

type SuggestionEntry = { command: string; text: string };
type SuggestionList = { label: string; items: SuggestionEntry[] };

const BOOT_STORAGE_KEY = "portfolio_booted";
const THEME_STORAGE_KEY = "portfolio_theme";

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function TerminalApp({ data }: { data: SiteData }) {
  const { settings } = data;
  const themes = useMemo(() => buildThemes(settings.colors), [settings.colors]);
  const themeNames = useMemo(() => themes.map((theme) => theme.name), [themes]);

  const [booted, setBooted] = useState(false);
  const [bootCount, setBootCount] = useState(0);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [themeName, setThemeName] = useState("default");

  const lineId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const activeTheme = themes.find((theme) => theme.name === themeName) ?? themes[0];
  const cssVars = useMemo(() => themeToCssVars(activeTheme.colors), [activeTheme]);

  // Live command hints. They update as the user types, so no Tab press is
  // needed to see what is available. Each hint is clickable.
  const suggestions = useMemo<SuggestionList>(() => {
    if (!input.trim()) {
      return {
        label: "Available commands",
        items: COMMANDS.map((command) => ({ command, text: command })),
      };
    }
    const parts = input.trim().split(/\s+/);
    const trailingSpace = /\s$/.test(input);
    if (parts.length === 1 && !trailingSpace) {
      const prefix = parts[0].toLowerCase();
      const matches = COMMANDS.filter((command) => command.startsWith(prefix));
      if (matches.length > 0) {
        return {
          label: "Matches",
          items: matches.map((command) => ({ command, text: command })),
        };
      }
      const near = suggestCommand(prefix);
      return near
        ? { label: "Did you mean", items: [{ command: near, text: near }] }
        : { label: "", items: [] };
    }
    if (parts[0].toLowerCase() === "theme") {
      const typed = trailingSpace ? "" : parts[parts.length - 1].toLowerCase();
      const matches = themeNames.filter((theme) => theme.startsWith(typed));
      return {
        label: "Themes",
        items: matches.map((theme) => ({
          command: `theme ${theme}`,
          text: theme,
        })),
      };
    }
    return { label: "", items: [] };
  }, [input, themeNames]);

  const finishBoot = useCallback(() => {
    setBooted(true);
    try {
      sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
    } catch {
      // Storage can be blocked in private mode. The boot will show once per page load.
    }
  }, []);

  // Short boot animation. Skipped on repeat visits in the same tab and with reduced motion.
  useEffect(() => {
    let alreadyBooted = false;
    try {
      alreadyBooted = sessionStorage.getItem(BOOT_STORAGE_KEY) === "1";
    } catch {
      alreadyBooted = false;
    }
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadyBooted || reduceMotion) {
      finishBoot();
      return;
    }

    let count = 0;
    let timer = window.setTimeout(function tick() {
      count += 1;
      setBootCount(count);
      if (count < BOOT_LINES.length) {
        timer = window.setTimeout(tick, 260);
      } else {
        timer = window.setTimeout(finishBoot, 380);
      }
    }, 260);

    return () => window.clearTimeout(timer);
  }, [finishBoot]);

  // Restore the theme chosen with the `theme` command.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && themeNames.includes(saved)) setThemeName(saved);
    } catch {
      // Ignore storage errors.
    }
  }, [themeNames]);

  // Any key skips the boot animation.
  useEffect(() => {
    if (booted) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Tab") return;
      finishBoot();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, finishBoot]);

  // Show the start of the newest output. Long answers are read from the top.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (!booted) {
      body.scrollTop = 0;
      return;
    }
    const allLines = body.querySelectorAll<HTMLElement>(".term-line");
    const lastLine = allLines[allLines.length - 1];
    if (!lastLine) {
      body.scrollTop = 0;
      return;
    }
    const offset =
      lastLine.getBoundingClientRect().top - body.getBoundingClientRect().top;
    body.scrollTop += offset - 12;
  }, [lines, booted]);

  const push = useCallback((node: ReactNode) => {
    lineId.current += 1;
    const id = lineId.current;
    setLines((prev) => [...prev, { id, node }]);
  }, []);

  const renderHelp = (): ReactNode => (
    <div className="term-table">
      <p className="c-dim">Available commands. Type one and press Enter.</p>
      {[
        ["help", "Show this list of commands"],
        ["about", "A short introduction about me"],
        ["projects", "My projects with stack, role, results and links"],
        ["skills", "My skills grouped by area"],
        ["experience", "My work experience"],
        ["education", "My education"],
        ["certs", "My certificates"],
        ["resume", "Open my resume PDF"],
        ["contact", "Email and social links"],
        ["theme", "List themes or change one: theme light"],
        ["clear", "Clear the screen"],
      ].map(([command, description]) => (
        <p key={command} className="term-help-row">
          <span className="term-help-cmd c-command">{command}</span>
          <span className="c-text">{description}</span>
        </p>
      ))}
    </div>
  );

  const renderAbout = (): ReactNode => {
    const paragraphs = splitParagraphs(settings.about_text);
    return (
      <div className="term-stack">
        <div className="term-about-head">
          {settings.photo_url ? (
            <SiteImage
              src={settings.photo_url}
              alt={`Photo of ${settings.name}`}
              className="term-photo-wrap"
              width={280}
              height={200}
              sizes="140px"
              initials={initialsOf(settings.name)}
            />
          ) : null}
          <div>
            <p className="c-heading term-strong">
              {settings.name} | {settings.role}
            </p>
            {settings.location ? <p className="c-dim">{settings.location}</p> : null}
            {settings.availability ? (
              <p className="c-highlight">{settings.availability}</p>
            ) : null}
          </div>
        </div>
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => (
            <p key={index} className="term-paragraph">
              {paragraph}
            </p>
          ))
        ) : (
          <p className="c-dim">Coming soon.</p>
        )}
        <p>
          <span className="c-dim">Next: </span>
          type{" "}
          <button type="button" className="term-inline-cmd" onClick={() => runCommand("projects")}>
            projects
          </button>{" "}
          or{" "}
          <button type="button" className="term-inline-cmd" onClick={() => runCommand("contact")}>
            contact
          </button>
          .
        </p>
      </div>
    );
  };

  const renderProjects = (): ReactNode => (
    <div className="term-stack">
      {data.projects.length === 0 ? (
        <p className="c-dim">Coming soon.</p>
      ) : null}
      {data.projects.map((project, index) => {
        const planned = isPlannedTitle(project.title);
        const diagramHref = safeHref(project.architecture_url);
        return (
          <article key={project.id} className="term-project">
            <p className="term-project-title">
              <span className="c-highlight">[{index + 1}]</span>{" "}
              <span className="c-heading term-strong">{project.title}</span>
              {planned ? <span className="term-badge">Planned</span> : null}
            </p>
            {project.description ? (
              <p className="term-paragraph">{project.description}</p>
            ) : null}
            {project.role ? (
              <p>
                <span className="c-dim">Role: </span>
                {project.role}
              </p>
            ) : null}
            {project.tech_stack.length > 0 ? (
              <div className="term-tags">
                <span className="c-dim">Stack: </span>
                {project.tech_stack.map((tech) => (
                  <span key={tech} className="term-tag c-command">
                    {tech}
                  </span>
                ))}
              </div>
            ) : null}
            {!planned && project.results.length > 0 ? (
              <div>
                <p className="c-dim">Results:</p>
                <ul className="term-bullets">
                  {project.results.map((result) => (
                    <li key={result}>{result}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.architecture_url ? (
              project.architecture_url && diagramHref ? (
                <a
                  className="term-diagram-link"
                  href={diagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open the architecture diagram in a new tab"
                >
                  <SiteImage
                    src={project.architecture_url}
                    alt={`Architecture diagram for ${project.title}`}
                    className="term-diagram-wrap"
                    width={1200}
                    height={675}
                    sizes="(max-width: 720px) 90vw, 640px"
                    initials="Diagram"
                  />
                </a>
              ) : (
                <SiteImage
                  src={project.architecture_url}
                  alt={`Architecture diagram for ${project.title}`}
                  className="term-diagram-wrap"
                  width={1200}
                  height={675}
                  sizes="(max-width: 720px) 90vw, 640px"
                  initials="Diagram"
                />
              )
            ) : null}
            {project.github_url || (!planned && project.live_url) ? (
              <p className="term-links">
                {project.github_url ? (
                  <a
                    className="term-link"
                    href={project.github_url}
                    {...externalProps(project.github_url)}
                  >
                    GitHub repo
                  </a>
                ) : null}
                {!planned && project.live_url ? (
                  <a
                    className="term-link"
                    href={project.live_url}
                    {...externalProps(project.live_url)}
                  >
                    Live demo
                  </a>
                ) : null}
              </p>
            ) : null}
          </article>
        );
      })}
      <p className="c-dim">
        Prefer a normal page? Open the{" "}
        <Link className="term-link" href="/simple#projects">
          Simple View
        </Link>
        .
      </p>
    </div>
  );

  const renderSkills = (): ReactNode => (
    <div className="term-stack">
      {SKILL_CATEGORIES.map((category) => {
        const items = data.skills.filter((skill) => skill.category === category);
        return (
          <div key={category} className="term-skill-group">
            <p className="c-heading term-strong">{category}</p>
            {items.length === 0 ? (
              <p className="c-dim">Coming soon.</p>
            ) : (
              <div className="term-tags">
                {items.map((skill) => (
                  <span key={skill.id} className="term-tag c-command">
                    {skill.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderExperience = (): ReactNode => (
    <div className="term-stack">
      {data.experience.length === 0 ? (
        <p className="c-dim">Coming soon.</p>
      ) : null}
      {data.experience.map((job) => (
        <article key={job.id} className="term-entry">
          <p>
            <span className="c-heading term-strong">{job.role}</span>{" "}
            <span className="c-text">@ {job.company}</span>
          </p>
          <p className="c-dim">
            {[job.period, job.location].filter(Boolean).join(" | ")}
          </p>
          {job.description.length > 0 ? (
            <ul className="term-bullets">
              {job.description.map((item, index) => (
                <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </div>
  );

  const renderEducation = (): ReactNode => (
    <div className="term-stack">
      {data.education.length === 0 ? (
        <p className="c-dim">Coming soon.</p>
      ) : null}
      {data.education.map((item) => (
        <article key={item.id} className="term-entry">
          <p className="c-heading term-strong">{item.institution}</p>
          <p>{item.degree}</p>
          {item.period ? <p className="c-dim">{item.period}</p> : null}
          {item.details ? <p className="term-paragraph">{item.details}</p> : null}
        </article>
      ))}
    </div>
  );

  const renderCerts = (): ReactNode => (
    <div className="term-stack">
      {data.certificates.length === 0 ? (
        <p className="c-dim">Coming soon.</p>
      ) : null}
      {data.certificates.map((cert) => {
        const href = safeHref(cert.credential_url);
        return (
          <article key={cert.id} className="term-entry">
            <p className="c-heading term-strong">{cert.name}</p>
            <p className="c-dim">
              {[cert.issuer, cert.date].filter(Boolean).join(" | ")}
            </p>
            {href ? (
              <p>
                <a className="term-link" href={href} {...externalProps(href)}>
                  View credential
                </a>
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );

  const renderResume = (): ReactNode => {
    const href = safeHref(settings.resume_url);
    if (!href) {
      return <p className="c-dim">Resume coming soon.</p>;
    }
    return (
      <p>
        <a className="term-link" href={href} {...externalProps(href)}>
          Open resume PDF
        </a>{" "}
        <span className="c-dim">(opens in a new tab)</span>
      </p>
    );
  };

  const renderContact = (): ReactNode => {
    const groups: { key: "contact" | "social"; title: string }[] = [
      { key: "contact", title: "Contact" },
      { key: "social", title: "Social links" },
    ];
    const hasAny = data.contacts.some((item) => safeHref(item.href) || item.value.trim());
    if (!hasAny) {
      return <p className="c-dim">Contact details are coming soon.</p>;
    }
    return (
      <div className="term-stack">
        {groups.map((group) => {
          const items = data.contacts.filter((item) => item.kind === group.key);
          if (items.length === 0) return null;
          return (
            <div key={group.key} className="term-skill-group">
              <p className="c-heading term-strong">{group.title}</p>
              {items.map((item) => {
                const href = safeHref(item.href);
                return (
                  <p key={item.id} className="term-contact-row">
                    <span className="c-dim term-contact-label">{item.label}:</span>{" "}
                    {href ? (
                      <a className="term-link" href={href} {...externalProps(href)}>
                        {item.value || href}
                      </a>
                    ) : (
                      <span>{item.value}</span>
                    )}
                  </p>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const renderThemeList = (): ReactNode => (
    <div className="term-stack">
      <p className="c-dim">
        Current theme: <span className="c-highlight">{activeTheme.name}</span>. Use{" "}
        <span className="c-command">theme &lt;name&gt;</span> to change it.
      </p>
      {themes.map((theme) => (
        <p key={theme.name}>
          <button
            type="button"
            className="term-inline-cmd"
            onClick={() => runCommand(`theme ${theme.name}`)}
          >
            {theme.name}
          </button>
          <span className="c-dim"> - {theme.label}</span>
          {theme.name === activeTheme.name ? (
            <span className="c-prompt"> (current)</span>
          ) : null}
        </p>
      ))}
    </div>
  );

  const applyTheme = (name: string) => {
    setThemeName(name);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, name);
    } catch {
      // Ignore storage errors.
    }
  };

  function runCommand(raw: string) {
    const typed = raw.trim();
    if (!typed) return;

    const [nameRaw, ...rest] = typed.split(/\s+/);
    const name = nameRaw.toLowerCase();
    const argument = rest.join(" ").trim();

    if (name === "clear") {
      setLines([]);
      return;
    }

    const echo = (
      <p className="term-echo">
        <span className="c-prompt">shyam@portfolio:~$</span>{" "}
        <span className="c-text">{typed}</span>
      </p>
    );

    let output: ReactNode;
    switch (name) {
      case "help":
        output = renderHelp();
        break;
      case "about":
        output = renderAbout();
        break;
      case "projects":
        output = renderProjects();
        break;
      case "skills":
        output = renderSkills();
        break;
      case "experience":
        output = renderExperience();
        break;
      case "education":
        output = renderEducation();
        break;
      case "certs":
        output = renderCerts();
        break;
      case "resume":
        output = renderResume();
        break;
      case "contact":
        output = renderContact();
        break;
      case "theme": {
        if (!argument) {
          output = renderThemeList();
        } else {
          const wanted = argument.toLowerCase();
          if (themeNames.includes(wanted)) {
            applyTheme(wanted);
            output = (
              <p>
                <span className="c-prompt">Theme set to </span>
                <span className="c-highlight">{wanted}</span>.{" "}
                <span className="c-dim">
                  Type <span className="c-command">theme</span> to see all themes.
                </span>
              </p>
            );
          } else {
            output = (
              <p>
                <span className="c-highlight">Unknown theme: {argument}.</span>{" "}
                Available themes:{" "}
                <span className="c-command">{themeNames.join(", ")}</span>. Type{" "}
                <span className="c-command">theme</span> to list them.
              </p>
            );
          }
        }
        break;
      }
      default: {
        const hint = suggestCommand(name);
        output = (
          <p>
            <span className="c-highlight">command not found: {nameRaw}</span>
            {hint ? (
              <>
                . Did you mean <span className="c-command">{hint}</span>?
              </>
            ) : (
              <>
                . Type <span className="c-command">help</span> to see the available
                commands.
              </>
            )}
          </p>
        );
      }
    }

    push(
      <>
        {echo}
        <div className="term-output">{output}</div>
      </>,
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    setHistory((prev) => [...prev, value]);
    setHistoryIndex(null);
    setInput("");
    runCommand(value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      if (!input.trim() || suggestions.items.length === 0) return;
      // One Tab press completes to the best match.
      setInput(`${suggestions.items[0].command} `);
      return;
    }

    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      const nextIndex =
        historyIndex === null
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
      return;
    }

    if (event.key === "ArrowDown") {
      if (historyIndex === null) return;
      event.preventDefault();
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  return (
    <div className="term-root" style={cssVars}>
      <main className="term-window" aria-label={`Terminal portfolio of ${settings.name}`}>
        <div className="term-bar">
          <div className="term-dots" aria-hidden="true">
            <span className="term-dot term-dot-red" />
            <span className="term-dot term-dot-yellow" />
            <span className="term-dot term-dot-green" />
          </div>
          <span className="term-title">shyam@portfolio: ~</span>
          <Link className="term-bar-link" href="/simple">
            Simple View
          </Link>
        </div>

        <div
          className="term-body"
          ref={bodyRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          tabIndex={-1}
        >
          {!booted ? (
            <div className="term-boot">
              {BOOT_LINES.slice(0, bootCount).map((line, index) => (
                <p key={line} className={index === 0 ? "c-prompt" : "c-dim"}>
                  {index === 0 ? line : `[ok] ${line}`}
                </p>
              ))}
              <p className="c-dim">
                <span className="term-boot-cursor" aria-hidden="true" />
              </p>
            </div>
          ) : (
            <>
              <div className="term-greeting">
                <p className="term-intro">
                  <span className="c-heading term-strong">
                    {settings.name} | {settings.role}.
                  </span>{" "}
                  <span>{settings.intro_text}</span>
                </p>
                <p className="c-dim">{settings.welcome_message}</p>
              </div>

              {lines.map((line) => (
                <div key={line.id} className="term-line">
                  {line.node}
                </div>
              ))}
            </>
          )}
        </div>

        {!booted ? (
          <div className="term-boot-actions">
            <p className="term-hint">Press any key to skip the intro.</p>
            <button type="button" className="term-btn" onClick={finishBoot}>
              Skip intro
            </button>
          </div>
        ) : (
          <>
            <form
              className="term-form"
              onSubmit={submit}
              onClick={(event) => {
                if (!(event.target as HTMLElement).closest("button")) {
                  inputRef.current?.focus();
                }
              }}
            >
              <label className="term-prompt" htmlFor="terminal-input">
                shyam@portfolio:~$
              </label>
              <div className="term-input-wrap">
                <input
                  id="terminal-input"
                  ref={inputRef}
                  className="term-input"
                  type="text"
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                  }}
                  onKeyDown={handleKeyDown}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  aria-label="Terminal command input"
                  aria-describedby="terminal-hint"
                  style={{ width: `${Math.max(input.length, 0) + 1}ch` }}
                />
                <button
                  type="button"
                  className="term-cursor"
                  aria-label="Focus command input"
                  tabIndex={-1}
                  onClick={() => inputRef.current?.focus()}
                />
              </div>
            </form>
            {suggestions.items.length > 0 ? (
              <div
                className="term-suggest"
                role="group"
                aria-label={suggestions.label}
              >
                <span className="term-suggest-label">
                  {suggestions.label}:
                </span>
                {suggestions.items.map((item) => (
                  <button
                    key={item.command}
                    type="button"
                    className="term-suggest-item"
                    onClick={() => {
                      setInput("");
                      runCommand(item.command);
                      inputRef.current?.focus();
                    }}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            ) : null}

            <p id="terminal-hint" className="term-hint">
              Type a command, or click a hint above to run it.{" "}
              <span className="term-hint-keys">
                <kbd>Tab</kbd> completes, <kbd>↑</kbd>/<kbd>↓</kbd> shows history.
              </span>
            </p>
          </>
        )}
      </main>

      <footer className="term-footer">
        <span>{settings.name}</span>
        <span className="c-dim"> | </span>
        <Link href="/simple">Simple View</Link>
      </footer>
    </div>
  );
}
