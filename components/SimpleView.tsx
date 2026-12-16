/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { themeToCssVars } from "@/lib/themes";
import { SKILL_CATEGORIES, type SiteData } from "@/lib/types";

function safeHref(href: string): string {
  const trimmed = href.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return "";
}

function externalProps(href: string) {
  return /^https?:\/\//i.test(href)
    ? { target: "_blank", rel: "noreferrer noopener" }
    : {};
}

export default function SimpleView({ data }: { data: SiteData }) {
  const { settings } = data;
  const resumeHref = safeHref(settings.resume_url) || settings.resume_url;
  const contacts = data.contacts.filter((item) => item.kind === "contact");
  const socials = data.contacts.filter((item) => item.kind === "social");

  return (
    <div className="simple-root" style={themeToCssVars(settings.colors)}>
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
            {settings.resume_url ? (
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

      <main className="simple-container simple-main">
        <section id="about" className="simple-section">
          <h2 className="simple-h2">About Me</h2>
          <div className="simple-about">
            {settings.photo_url ? (
              <img
                className="simple-photo"
                src={settings.photo_url}
                alt={`Photo of ${settings.name}`}
              />
            ) : null}
            <div className="simple-about-text">
              {settings.about_text
                .split(/\n{2,}/)
                .filter((paragraph) => paragraph.trim())
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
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
            </div>
          </div>
        </section>

        <section id="projects" className="simple-section">
          <h2 className="simple-h2">Projects</h2>
          {data.projects.length === 0 ? (
            <p className="simple-muted">No projects added yet.</p>
          ) : null}
          <div className="simple-stack">
            {data.projects.map((project) => (
              <article key={project.id} className="simple-card">
                <h3 className="simple-h3">{project.title}</h3>
                {project.description ? <p>{project.description}</p> : null}
                {project.role ? (
                  <p>
                    <span className="simple-fact-label">Role:</span> {project.role}
                  </p>
                ) : null}
                {project.tech_stack.length > 0 ? (
                  <ul className="simple-chips" aria-label="Tech stack">
                    {project.tech_stack.map((tech) => (
                      <li key={tech} className="simple-chip">
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {project.results.length > 0 ? (
                  <div>
                    <p className="simple-fact-label">Results:</p>
                    <ul className="simple-bullets">
                      {project.results.map((result) => (
                        <li key={result}>{result}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {project.architecture_url ? (
                  <a
                    href={project.architecture_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="simple-diagram-link"
                  >
                    <img
                      className="simple-diagram"
                      src={project.architecture_url}
                      alt={`Architecture diagram for ${project.title}`}
                    />
                  </a>
                ) : null}
                {project.github_url || project.live_url ? (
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
                    {project.live_url ? (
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
            ))}
          </div>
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
                    <p className="simple-muted">No skills added yet.</p>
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
            <p className="simple-muted">No experience added yet.</p>
          ) : null}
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
                    {job.description.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section id="education" className="simple-section">
          <h2 className="simple-h2">Education</h2>
          {data.education.length === 0 ? (
            <p className="simple-muted">No education added yet.</p>
          ) : null}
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
        </section>

        <section id="certs" className="simple-section">
          <h2 className="simple-h2">Certificates</h2>
          {data.certificates.length === 0 ? (
            <p className="simple-muted">No certificates added yet.</p>
          ) : null}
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
        </section>

        <section id="contact" className="simple-section">
          <h2 className="simple-h2">Contact</h2>
          <div className="simple-contact-grid">
            <div className="simple-card">
              <h3 className="simple-h3 simple-skill-title">Contact</h3>
              {contacts.length === 0 ? (
                <p className="simple-muted">No contact details added yet.</p>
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
                <p className="simple-muted">No social links added yet.</p>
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
            <Link href="/">Terminal View</Link> | <Link href="/admin">Admin</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
