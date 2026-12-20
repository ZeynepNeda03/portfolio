import React from "react";
import Cursor from "@/app/cursor";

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
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.overview-label {
  font-size: 14px;
  line-height: 20px;
  color: var(--black);
  opacity: 0.4;
}

.overview-title {
  font-family: 'Host Grotesk', sans-serif;
  font-size: 28px;
  line-height: 36px;
  letter-spacing: -0.02em;
  color: var(--black);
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
  width: 100%;
  padding: 20px 24px;
  background-color: rgba(0, 0, 0, 0.04);
  font-size: 18px;
  line-height: 24px;
  font-weight: 500;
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
      <Cursor />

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
            Discover food beyond the usual
          </h1>

          {/* METADATA GRID */}
          <div className="project-meta-grid">
            <div className="meta-column">
              <p className="meta-column__label">Role</p>
              <p className="meta-column__value">UX Researcher</p>
              <p className="meta-column__value">Prototyping</p>
            </div>

            <div className="meta-column">
              <p className="meta-column__label">Timeline</p>
              <p className="meta-column__value">Fall 2025</p>
            </div>

            <div className="meta-column">
              <p className="meta-column__label">Focus</p>
              <p className="meta-column__value">Restaurant discovery</p>
              <p className="meta-column__value">Personalized filtering</p>
              <p className="meta-column__value">Food exploration</p>
            </div>
          </div>

          {/* OVERVIEW SECTION */}
          <section className="overview-section">
            <p className="overview-label">Overview</p>
            <p className="overview-description">
              Whether getting sick of the repeated food in dormitary, traveling somewhere new and want to try foods unique to city, or moving to a new place and at the end of the day being hungry, all wonder:
            </p>
            {/* NDA NOTICE BANNER */}
            <div className="nda-banner">
              Where can one find something to eat today?
            </div>
            <p className="overview-description">
              People don’t want to eat fast food when they travel but when they could not find a good place to eat, it leaves as an only option so to help people discover great food in unfamiliar cities through personalized recommendations, dish-based focus, and restaurant stops that fit naturally into their travel routes.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}