
import Typography from "@/app/components/styles/Typography";

const CSS = `
:root {
  --black: #161616;
  --gray: #F5F5F5;
  --tile: #d9d9d9;
  --muted: #6C6C6C;
}

.elonky-page,
.elonky-page * {
  box-sizing: border-box;
}

.elonky-page {
  width: 100%;
  min-height: 100vh;
  background: var(--bg);
  color: var(--black);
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
}

/* PROJECT HEADER */
.project-title {
  display: block;
  margin-top: 20px;
}

/* PROJECT METADATA */
.project-meta-grid {
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.meta-column {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-column__label {
  margin-bottom: 4px;
}

/* OVERVIEW */
.overview-section {
  margin-top: 80px;
}

.overview-label {
  display: block;
  margin-bottom: 12px;
}

.overview-title {
  display: block;
  margin-bottom: 20px;
}

.overview-description {
  width: 100%;
}

/* NDA NOTICE */
.nda-banner {
  margin-top: 10px;
  width: 100%;
  padding: 20px 24px;
  background-color: rgba(0, 0, 0, 0.04);
}

/* TABLET */
@media (max-width: 1020px) {
  .detail-content {
    grid-column: 1 / -1;
    padding-bottom: 80px;
  }

  .project-title {
    margin-top: 36px;
  }

  .overview-section {
    margin-top: 60px;
  }
}

/* MOBILE */
@media (max-width: 640px) {
  .project-title {
    margin-top: 28px;
  }

  .project-meta-grid {
    grid-template-columns: 1fr;
    gap: 20px;
    margin-top: 24px;
  }

  .overview-description {
    width: 100%;
  }
}
`;

export default function Elonky() {
  return (
    <div className="elonky-page">
      <style>{CSS}</style>

      <main>
        <article className="detail-content">

          {/* HERO MEDIA */}
          <div className="project-cover-tile" />

          {/* PROJECT TITLE */}
          <div className="project-title" data-cursor="text">
            <Typography variant="h1">
              Simplified homepage management
            </Typography>
          </div>

          {/* METADATA */}
          <div className="project-meta-grid">

            <div className="meta-column">
              <div className="meta-column__label">
                <Typography variant="small">
                  Role
                </Typography>
              </div>

              <Typography variant="text">
                UI/UX designer
              </Typography>

              <Typography variant="text">
                Full-Stack Developer
              </Typography>
            </div>

            <div className="meta-column">
              <div className="meta-column__label">
                <Typography variant="small">
                  Timeline
                </Typography>
              </div>

              <Typography variant="text">
                Spring 2026
              </Typography>
            </div>

            <div className="meta-column">
              <div className="meta-column__label">
                <Typography variant="small">
                  Focus
                </Typography>
              </div>

              <Typography variant="text">
                Admin Tools
              </Typography>

              <Typography variant="text">
                Workflow Optimization
              </Typography>
            </div>

          </div>

          {/* OVERVIEW */}
          <section className="overview-section">

            <div className="overview-label">
              <Typography variant="caption">
                Overview
              </Typography>
            </div>

            <div className="overview-title" data-cursor="text">
              <Typography variant="h2">
                Homepage Management System
              </Typography>
            </div>

            <div className="overview-description">
              <Typography variant="text">
                Designed and developed an internal tool that enables
                administrators to manage and arrange homepage content
                efficiently, without requiring direct code changes.
              </Typography>
            </div>

            {/* NDA NOTICE */}
            <div className="nda-banner">
              <Typography variant="caption">
                Due to an NDA, the interface remains private, but I’d be
                happy to share more details upon request.
              </Typography>
            </div>

          </section>

        </article>
      </main>
    </div>
  );
}
