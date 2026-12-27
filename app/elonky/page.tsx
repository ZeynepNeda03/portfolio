import type { CSSProperties } from "react";
import Image from "next/image";
import { PageTitle, SectionTitle, Text } from "@/app/ui/components/Titles";
import MetaColumn from "@/app/ui/components/MetaColumn";
import Typography from "@/app/ui/styles/Typography";
import elonky from "@/app/images/elonky/elonky.svg";
import footerImage from "@/app/images/elonky/footer.png";
import homePageBuilderImage from "@/app/images/elonky/home-page-builder.png";
import mails from "@/app/images/elonky/mails.png";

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
  width: 100%;
  min-width: 0;
  grid-column: 2 / 5;
  padding-bottom: 120px;
}

/* HERO MEDIA TILE */
.project-cover-tile {
  width: 100%;
  aspect-ratio: 16 / 10;
  background-color: var(--tile);
}

/* PROJECT IMAGES */
.project-images {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 48px;
}

.project-image {
  margin-top: 12px;
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}

.project-image img {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}

.project-image-row {
  display: grid;
  grid-template-columns: var(--cols);
  gap: 12px;
  align-items: start;
}

/* PROJECT HEADER */
.project-title {
  display: block;
}

/* PROJECT METADATA */
.project-meta-grid {
  margin-top: 24px;
  margin-bottom: 24px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 48px;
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
  margin-top: 12px;
  padding: 12px 16px;
  background-color: var(--color-black-10);
}

.overview-label {
  display: block;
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
    padding-bottom: 24px;
  }

  .overview-section {
    margin-top: 24px;
  }
}

/* MOBILE */
@media (max-width: 640px) {
  .project-images {
    gap: 16px;
    margin-top: 32px;
  }

  .project-image-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .project-meta-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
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
          <PageTitle title="Editing the homepage without code" />

          {/* OVERVIEW + RESULT */}
          <div className="project-meta-grid" data-section="Overview">
            <MetaColumn
              title="Overview"
              className="min-[641px]:col-span-2"
              items={[
                "Designed and developed a homepage management tool that allows administrators to organize, customize, and update homepage content through an intuitive interface, without requiring code changes.",
              ]}
            />
            <SectionTitle
              subtitle="Content update time from"
              title="2 days to 10 minutes"
              captionPosition="bottom"
            />
          </div>
          <hr className="border-black-20" />
          {/* METADATA */}
          <div className="project-meta-grid" data-section="Role">
            <MetaColumn
              title="Role"
              items={[
                "Product Designer",
                "UI/UX Designer",
                "Full-Stack Developer",
              ]}
            />

            <MetaColumn
              title="Focus"
              items={["Admin Tools", "Workflow Optimization"]}
            />

            <MetaColumn title="Timeline" items={["Spring 2026"]} />
          </div>

          {/* IMAGES */}
          <figure className="project-image" data-section="Designs">
            <Image
              src={homePageBuilderImage}
              alt="Elonky homepage builder interface"
              sizes="(max-width: 1020px) 100vw, 960px"
              style={{ width: "100%", height: "auto" }}
            />
          </figure>

          {/* column widths follow aspect ratios, so both images have equal height */}
          <div
            className="project-image-row"
            style={
              {
                "--cols": `minmax(0, ${footerImage.width / footerImage.height}fr) minmax(0, ${mails.width / mails.height}fr)`,
              } as CSSProperties
            }
          >
            <figure className="project-image">
              <Image
                src={footerImage}
                alt="Elonky website footer design"
                sizes="(max-width: 640px) 100vw, 480px"
                style={{ width: "100%", height: "auto" }}
              />
              <figcaption>
                <Typography variant="small">Footer pages</Typography>
              </figcaption>
            </figure>

            <figure className="project-image">
              <Image
                src={mails}
                alt="Elonky email designs"
                sizes="(max-width: 640px) 100vw, 480px"
                style={{ width: "100%", height: "auto" }}
              />
              <figcaption>
                <Typography variant="small">Template email designs</Typography>
              </figcaption>
            </figure>
          </div>

          <section className="overview-section">
            <Text text="Due to an NDA, the interface remains private, but I’d be happy to share more details upon request." />
          </section>
        </article>
      </main>
    </div>
  );
}