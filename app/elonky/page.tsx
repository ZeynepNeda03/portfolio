import React from "react";

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@500&display=swap');
@import url('https://api.fontshare.com/v2/css?f[]=satoshi@500&display=swap');
`;

const CSS = `
${FONT_IMPORT}

:root {
  --bg: #F2F0EF;
  --black: #161616;
  --blue: #1A1AFF;
  --gray: #F5F5F5;
  --tile: #d9d9d9;
  --muted: #6C6C6C;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { width: 100%; max-width: none; }

.page {
  width: 100%;
  min-height: 100vh;
  background: var(--bg);
  color: var(--black);
  font-family: 'Satoshi', sans-serif;
  font-weight: 500;
}

/* NAV / HEADER */
.detail-nav {
  width: 100%;
  padding: 32px 42px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  line-height: 20px;
  color: var(--black);
  text-decoration: none;
  letter-spacing: -0.01em;
}

/* MAIN LAYOUT */
.site-main {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  column-gap: 60px;
}

.detail-content {
  grid-column: 2 / 5;
  padding-bottom: 120px;
}

/* HERO MEDIA TILE */
.project-cover-tile {
  width: 100%;
  aspect-ratio: 16 / 10;
  background-color: var(--tile);
  border-radius: 0px;
}

/* PROJECT HEADER & METADATA */
.project-title {
  margin-top: 20px;
  font-family: 'Host Grotesk', sans-serif;
  font-size: 36px;
  line-height: 44px;
  letter-spacing: -0.03em;
  color: var(--black);
}

.project-meta-grid {
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.meta-column__label {
  font-size: 14px;
  line-height: 20px;
  color: var(--black);
  margin-bottom: 8px;
  opacity: 0.4;
}

.meta-column__value {
  font-size: 14px;
  line-height: 24px;
  color: var(--black);
  opacity: 0.6;
}

/* OVERVIEW SECTION */
.overview-section {
  margin-top: 80px;
}

.overview-label {
  font-size: 14px;
  line-height: 20px;
  color: var(--muted);
  margin-bottom: 12px;
}

.overview-title {
  font-family: 'Host Grotesk', sans-serif;
  font-size: 28px;
  line-height: 36px;
  letter-spacing: -0.02em;
  color: var(--black);
  margin-bottom: 20px;
}

.overview-description {
  font-size: 15px;
  width: 100%;
  line-height: 22px;
  color: var(--black);
  letter-spacing: -1%;
  opacity: 0.6;
}

/* NDA NOTICE BANNER */
.nda-banner {
  margin-top: 10px;
  width: 100%;
  padding: 20px 24px;
  background-color: rgba(0, 0, 0, 0.04);
  font-size: 14px;
  line-height: 20px;
  color: var(--black);
  letter-spacing: -0.01em;
}

/* TABLET RESPONSIVE */
@media (max-width: 1020px) {
  .detail-nav { padding: 24px 24px; }
  .site-main { grid-template-columns: 1fr; padding: 0 24px; }
  .detail-content { grid-column: 1 / -1; padding-bottom: 80px; }
  .project-title { font-size: 32px; line-height: 40px; margin-top: 36px; }
  .overview-section { margin-top: 60px; }
  .overview-title { font-size: 24px; line-height: 32px; }
}

/* MOBILE RESPONSIVE */
@media (max-width: 640px) {
  .detail-nav { padding: 20px 20px; }
  .site-main { padding: 0 20px; }
  .project-title { font-size: 28px; line-height: 36px; margin-top: 28px; }
  .project-meta-grid {
    grid-template-columns: 1fr;
    gap: 20px;
    margin-top: 24px;
  }
  .overview-description { max-width: 100%; }
}
`;

export default function Elonky() {
  return (
    <div className="page">
      <style>{CSS}</style>

      {/* HEADER / NAVIGATION */}
      <header className="detail-nav">
        <a className="back-link" href="/" data-cursor="link">
          ← Return back home
        </a>
      </header>

      {/* MAIN CONTENT */}
      <main className="site-main">
        <article className="detail-content">
          {/* MEDIA PLACEHOLDER TILE */}
          <div className="project-cover-tile" />

          {/* PAGE TITLE */}
          <h1 className="project-title" data-cursor="text">
            Simplified homepage management
          </h1>

          {/* METADATA GRID */}
          <div className="project-meta-grid">
            <div className="meta-column">
              <p className="meta-column__label">Role</p>
              <p className="meta-column__value">UI/UX designer</p>
              <p className="meta-column__value">Full-Stack Developer</p>
            </div>

            <div className="meta-column">
              <p className="meta-column__label">Timeline</p>
              <p className="meta-column__value">Spring 2026</p>
            </div>

            <div className="meta-column">
              <p className="meta-column__label">Focus</p>
              <p className="meta-column__value">Admin Tools</p>
              <p className="meta-column__value">Workflow Optimization</p>
            </div>
          </div>

          {/* OVERVIEW SECTION */}
          <section className="overview-section">
            <p className="overview-label">Overview</p>
            <h2 className="overview-title" data-cursor="text">
              Homepage Management System
            </h2>
            <p className="overview-description">
              Designed and developed an internal tool that enables administrators to manage and arrange homepage content efficiently, without requiring direct code changes.
            </p>

            {/* NDA NOTICE BANNER */}
            <div className="nda-banner">
              Due to an NDA, the interface remains private, but I’d be happy to share more details upon request.
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}