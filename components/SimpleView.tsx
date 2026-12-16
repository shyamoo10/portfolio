import Link from "next/link";
import SiteImage from "@/components/SiteImage";
import { isPlannedTitle, safeLinkHref, splitParagraphs } from "@/lib/content";
import { themeToCssVars } from "@/lib/themes";
import { SKILL_CATEGORIES, type SiteData } from "@/lib/types";

function safeHref(href: string): string {
  return safeLinkHref(href);
}

function externalProps(href: string) {
  return /^https?:\/\//i.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function SimpleView({ data }: { data: SiteData }) {
  const { settings } = data;
  const resumeHref = safeHref(settings.resume_url);
  const contacts = data.contacts.filter((item) => item.kind === "contact");
  const socials = data.contacts.filter((item) => item.kind === "social");
  const aboutParagraphs = splitParagraphs(settings.about_text);

  return (
    <div className="simple-root" style={themeToCssVars(settings.colors)}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="simple-header">
        <div className="simple-container simple-header-inner">
          <div>
            <p className="simple-prompt">shyam@portfolio:~$ whoami</p>
            <h1 className="simple-name">{settings.name}</h1>
            <p className="simple-role">{settings.role}</p>
            <p className="simple-intro">{settings.intro_text}</p>
          </div>
          <nav className="simple-nav" aria-label="Page sections">
            <Link href="/" className="simple-btn simple-btn-accent">
              Terminal View
            </Link>
            {resumeHref ? (
              <a
                href={resumeHref}
                className="simple-btn"
                {...externalProps(resumeHref)}
              >
                Resume PDF
              </a>
            ) : null}
            <a href="#about" className="simple-nav-link">
              About
            </a>
            <a href="#projects" className="simple-nav-link">
              Projects
            </a>
            <a href="#skills" className="simple-nav-link">
              Skills
            </a>
            <a href="#experience" className="simple-nav-link">
              Experience
            </a>
            <a href="#education" className="simple-nav-link">
              Education
            </a>
            <a href="#contact" className="simple-nav-link">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="simple-container simple-main">
        <section id="about" className="simple-section">
          <h2 className="simple-h2">About Me</h2>
          <div className="simple-about">
            {settings.photo_url ? (
              <SiteImage
                src={settings.photo_url}
                alt={`Photo of ${settings.name}`}
                className="simple-photo-wrap"
                width={440}
                height={480}
                sizes="(max-width: 640px) 180px, 220px"
                initials={initialsOf(settings.name)}
                priority
              />
            ) : null}
            <div className="simple-about-text">
              {aboutParagraphs.length > 0 ? (
                aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))
              ) : (
                <p className="simple-muted">Coming soon.</p>
              )}
              {settings.location || settings.availability || settings.email ? (
                <ul className="simple-facts">
                  {settings.location ? (
                    <li>
                      <span className="simple-fact-label">Location:</span>{" "}
                      {settings.location}
                    </li>
                  ) : null}
                  {settings.availability ? (
                    <li>
                      <span className="simple-fact-label">Availability:</span>{" "}
                      {settings.availability}
                    </li>
                  ) : null}
                  {settings.email ? (
                    <li>
                      <span className="simple-fact-label">Email:</span>{" "}
                      <a href={`mailto:${settings.email}`}>{settings.email}</a>
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </div>
          </div>
        </section>

        <section id="projects" className="simple-section">
          <h2 className="simple-h2">Projects</h2>
          {data.projects.length === 0 ? (
            <p className="simple-muted">Coming soon.</p>
          ) : (
            <div className="simple-stack">
              {data.projects.map((project) => {
                const planned = isPlannedTitle(project.title);
                const diagramHref = safeHref(project.architecture_url);
                const diagram =
                  project.architecture_url && diagramHref ? (
                    <a
                      href={diagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="simple-diagram-link"
                    >
                      <SiteImage
                        src={project.architecture_url}
                        alt={`Architecture diagram for ${project.title}`}
                        className="simple-diagram-wrap"
                        width={1200}
                        height={675}
                        sizes="(max-width: 900px) 92vw, 900px"
                        initials="Diagram"
                      />
                    </a>
                  ) : project.architecture_url ? (
                    <SiteImage
                      src={project.architecture_url}
                      alt={`Architecture diagram for ${project.title}`}
                      className="simple-diagram-wrap"
                      width={1200}
                      height={675}
                      sizes="(max-width: 900px) 92vw, 900px"
                      initials="Diagram"
                    />
                  ) : null;
                return (
                  <article key={project.id} className="simple-card">
                    <h3 className="simple-h3">
                      {project.title}
                      {planned ? <span className="simple-badge">Planned</span> : null}
                    </h3>
                    {project.description ? <p>{project.description}</p> : null}
                    {project.role ? (
                      <p>
                        <span className="simple-fact-label">Role:</span> {project.role}
                      </p>
                    ) : null}
                    {project.tech_stack.length > 0 ? (
                      <ul className="simple-chips" aria-label="Tech stack">
                        {project.tech_stack.map((tech, index) => (
                          <li key={`${index}-${tech}`} className="simple-chip">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {!planned && project.results.length > 0 ? (
                      <div>
                        <p className="simple-fact-label">Results:</p>
                        <ul className="simple-bullets">
                          {project.results.map((result, index) => (
                            <li key={`${index}-${result.slice(0, 24)}`}>{result}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {diagram}
                    {project.github_url || (!planned && project.live_url) ? (
                      <p className="simple-links">
                        {project.github_url ? (
                          <a
                            className="simple-btn"
                            href={project.github_url}
                            {...externalProps(project.github_url)}
                          >
                            GitHub repo
                          </a>
                        ) : null}
                        {!planned && project.live_url ? (
                          <a
                            className="simple-btn simple-btn-accent"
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
            </div>
          )}
        </section>

        <section id="skills" className="simple-section">
          <h2 className="simple-h2">Skills</h2>
          <div className="simple-skills">
            {SKILL_CATEGORIES.map((category) => {
              const items = data.skills.filter(
                (skill) => skill.category === category,
              );
              return (
                <div key={category} className="simple-card">
                  <h3 className="simple-h3 simple-skill-title">{category}</h3>
                  {items.length === 0 ? (
                    <p className="simple-muted">Coming soon.</p>
                  ) : (
                    <ul className="simple-chips">
                      {items.map((skill) => (
                        <li key={skill.id} className="simple-chip">
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="experience" className="simple-section">
          <h2 className="simple-h2">Experience</h2>
          {data.experience.length === 0 ? (
            <p className="simple-muted">Coming soon.</p>
          ) : (
            <div className="simple-stack">
              {data.experience.map((job) => (
                <article key={job.id} className="simple-card">
                  <h3 className="simple-h3">
                    {job.role} <span className="simple-at">@ {job.company}</span>
                  </h3>
                  <p className="simple-muted">
                    {[job.period, job.location].filter(Boolean).join(" | ")}
                  </p>
                  {job.description.length > 0 ? (
                    <ul className="simple-bullets">
                      {job.description.map((item, index) => (
                        <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="education" className="simple-section">
          <h2 className="simple-h2">Education</h2>
          {data.education.length === 0 ? (
            <p className="simple-muted">Coming soon.</p>
          ) : (
            <div className="simple-stack">
              {data.education.map((item) => (
                <article key={item.id} className="simple-card">
                  <h3 className="simple-h3">{item.institution}</h3>
                  <p>{item.degree}</p>
                  {item.period ? <p className="simple-muted">{item.period}</p> : null}
                  {item.details ? <p>{item.details}</p> : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="certs" className="simple-section">
          <h2 className="simple-h2">Certificates</h2>
          {data.certificates.length === 0 ? (
            <p className="simple-muted">Coming soon.</p>
          ) : (
            <div className="simple-stack">
              {data.certificates.map((cert) => {
                const href = safeHref(cert.credential_url);
                return (
                  <article key={cert.id} className="simple-card">
                    <h3 className="simple-h3">{cert.name}</h3>
                    <p className="simple-muted">
                      {[cert.issuer, cert.date].filter(Boolean).join(" | ")}
                    </p>
                    {href ? (
                      <p>
                        <a
                          className="simple-link"
                          href={href}
                          {...externalProps(href)}
                        >
                          View credential
                        </a>
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="contact" className="simple-section">
          <h2 className="simple-h2">Contact</h2>
          <div className="simple-contact-grid">
            <div className="simple-card">
              <h3 className="simple-h3 simple-skill-title">Contact</h3>
              {contacts.length === 0 ? (
                <p className="simple-muted">Coming soon.</p>
              ) : (
                <ul className="simple-contact-list">
                  {contacts.map((item) => {
                    const href = safeHref(item.href);
                    return (
                      <li key={item.id}>
                        <span className="simple-fact-label">{item.label}:</span>{" "}
                        {href ? (
                          <a href={href} {...externalProps(href)}>
                            {item.value || href}
                          </a>
                        ) : (
                          item.value
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="simple-card">
              <h3 className="simple-h3 simple-skill-title">Social links</h3>
              {socials.length === 0 ? (
                <p className="simple-muted">Coming soon.</p>
              ) : (
                <ul className="simple-contact-list">
                  {socials.map((item) => {
                    const href = safeHref(item.href);
                    return (
                      <li key={item.id}>
                        <span className="simple-fact-label">{item.label}:</span>{" "}
                        {href ? (
                          <a href={href} {...externalProps(href)}>
                            {item.value || href}
                          </a>
                        ) : (
                          item.value
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="simple-footer">
        <div className="simple-container simple-footer-inner">
          <span>
            {settings.name} | {settings.role}
          </span>
          <span>
            <Link href="/">Terminal View</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
