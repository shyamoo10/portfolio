import { DEFAULT_COLORS } from "@/lib/types";
import { themeToCssVars } from "@/lib/themes";

/** Neutral terminal skeleton. Shows no content and no admin hints. */
export function TerminalLoading() {
  return (
    <div className="term-root" style={themeToCssVars(DEFAULT_COLORS)}>
      <main className="term-window" aria-label="Loading portfolio" aria-busy="true">
        <div className="term-bar">
          <div className="term-dots" aria-hidden="true">
            <span className="term-dot term-dot-red" />
            <span className="term-dot term-dot-yellow" />
            <span className="term-dot term-dot-green" />
          </div>
          <span className="term-title">shyam@portfolio: ~</span>
        </div>
        <div className="term-body" role="status" aria-live="polite">
          <span className="sr-only">Loading...</span>
          <div className="skeleton-line skeleton-line-lg" />
          <div className="skeleton-line skeleton-line-md" />
          <div className="skeleton-line skeleton-line-sm" />
        </div>
        <div className="term-form" aria-hidden="true">
          <span className="term-prompt">shyam@portfolio:~$</span>
          <div className="skeleton-line skeleton-line-sm" />
        </div>
      </main>
    </div>
  );
}

/** Neutral Simple View skeleton with reserved photo space. */
export function SimpleLoading() {
  return (
    <div className="simple-root" style={themeToCssVars(DEFAULT_COLORS)}>
      <header className="simple-header">
        <div className="simple-container simple-header-inner">
          <div>
            <p className="simple-prompt">shyam@portfolio:~$ whoami</p>
            <h1 className="simple-name">Shyam Raj</h1>
            <p className="simple-role">DevOps &amp; Backend Engineer</p>
          </div>
        </div>
      </header>
      <main className="simple-container simple-main" role="status" aria-live="polite">
        <span className="sr-only">Loading...</span>
        <section className="simple-section">
          <h2 className="simple-h2">About Me</h2>
          <div className="simple-about">
            <span className="site-img simple-photo-wrap" aria-hidden="true">
              <span className="site-img-fallback" />
            </span>
            <div className="simple-about-text">
              <div className="skeleton-line skeleton-line-lg" />
              <div className="skeleton-line skeleton-line-md" />
              <div className="skeleton-line skeleton-line-sm" />
            </div>
          </div>
        </section>
        <section className="simple-section">
          <h2 className="simple-h2">Projects</h2>
          <div className="skeleton-card" />
        </section>
      </main>
    </div>
  );
}
