"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { PageTitle, SectionTitle, SubTitle, Text } from "@/app/ui/components/Titles";
import MetaColumn from "@/app/ui/components/MetaColumn";
import Typography from "@/app/ui/styles/Typography";

import step1 from "@/app/images/step1.png";
import step2 from "@/app/images/step2.png";
import step3 from "@/app/images/step3.png";
import descriptions from "@/app/images/descriptions.svg";
import oneSec from "@/app/images/oneSec.svg";
import records from "@/app/images/records.png";
import analysis from "@/app/images/analysis.png";
import whatisEEG from "@/app/images/whatisEEG.png";
import userSearch from "@/app/images/user_search.svg";
import sessionTypes from "@/app/images/sessionTypes.svg";
import colorSvg from "@/app/images/color.svg";
import updown from "@/app/images/up&down.svg";
import sessionCircle from "@/app/images/sessionCircle.svg";
import iter1 from "@/app/images/1stIteration.svg";
import iter2 from "@/app/images/2ndIteration.svg";
import iter3 from "@/app/images/3rdIteration.svg";
import iter4 from "@/app/images/4thIteration.svg";
import iter5 from "@/app/images/5thIteration.svg";
import muse from "@/app/images/muse.webp";
import brainwear from "@/app/images/brainwear.webp";
import headspace from "@/app/images/headspace.png";

const CSS = `
.eeg-page,
.eeg-page * {
  box-sizing: border-box;
}

.eeg-page {
  width: 100%;
  min-height: 100vh;
}

.eeg-page .detail-content {
  width: 100%;
  min-width: 0;
  padding-bottom: 120px;
}

.eeg-page .cover {
  width: 100%;
  aspect-ratio: 16 / 10;
  background: var(--color-black-10);
}

.eeg-page .part {
  margin-top: 64px;
}

/* GRIDS */
.eeg-page .project-meta-grid,
.eeg-page .grid-2 {
  display: grid;
  gap: 12px;
  margin: 12px 0;
}

.eeg-page .project-meta-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 48px;
  margin: 24px 0;
}

.eeg-page .grid-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.eeg-page .grid-end {
  align-self: end;
}

/* IMAGES AND VIDEOS */
.eeg-page figure {
  min-width: 0;
  margin: 12px 0;
}

.eeg-page img {
  display: block;
  max-width: 100%;
  height: auto;
  margin-inline: auto;
}

.eeg-page .full img {
  width: 100%;
}

.eeg-page .media {
  position: relative;
  width: 100%;
  height: 380px;
}

.eeg-page .media video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* BOXES */
.eeg-page .box {
  min-width: 0;
  padding: 12px 16px;
  background-color: var(--color-black-10);
}

/* ITERATIONS */
.eeg-page .iteration-image {
  position: relative;
  width: 100%;
  height: 320px;
}

.eeg-page .iteration-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin: 12px 0;
}

.eeg-page .iteration-btn {
  padding: 6px 14px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}

.eeg-page .iteration-btn.active {
  background: var(--color-black-20);
}

@media (max-width: 1020px) {
  .eeg-page .detail-content {
    padding-bottom: 24px;
  }
}

@media (max-width: 640px) {
  .eeg-page .project-meta-grid,
  .eeg-page .grid-2 {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .eeg-page .media {
    height: 320px;
  }

  .eeg-page .iteration-image {
    height: 220px;
  }
}
`;

const STEPS = [
  { img: step1, text: "1. Detect\nbrain activity" },
  { img: step2, text: "2. Record\nthe signals" },
  { img: step3, text: "3. Understand\nthe patterns" },
];

const PROBLEMS = [
  { title: "Lack of explanation and context", desc: "EEG signals are difficult to interpret without expertise." },
  { title: "Data feels complicated", desc: "Displaying too many metrics can make key insights harder to identify." },
  { title: "Difficulty recognizing patterns", desc: "Comparing past sessions and understanding changes over time can be challenging." },
];

const COMPETITORS = [
  {
    name: "Headspace",
    icon: headspace,
    pos: "Guided meditation platform",
    pros: ["Predefined training tracks", "Engaging UI"],
    cons: ["Lacks raw biofeedback", "Limited hardware customizability"],
  },
  {
    name: "Muse",
    icon: muse,
    pos: "EEG Biofeedback Headband",
    pros: ["Real-time audio feedback", "Consumer-friendly visualization"],
    cons: ["Tied to specific hardware", "Fixed exercise workflows"],
  },
  {
    name: "Brainwear",
    icon: brainwear,
    pos: "Flexible Multi-Device EEG",
    pros: ["Works with multiple hardware devices", "High flexibility"],
    cons: ["Higher technical barrier", "Requires more context for data"],
  },
];

const ITERATIONS = [
  { label: "1st", image: iter1, title: "Establishing the Baseline", description: "Early exploration focused on structuring raw timeline data into readable frequency metrics without overwhelming the user." },
  { label: "2nd", image: iter2, title: "Refining Data Grouping", description: "Feedback indicated that raw timelines felt too clinical. We reorganized metrics into distinct visual blocks to improve clarity." },
  { label: "3rd", image: iter3, title: "Integrating Signal Identity", description: "Added waveform cues to align the UI closer to traditional EEG visuals while maintaining a clean, consumer-friendly layout." },
  { label: "4th", image: iter4, title: "Polishing Micro-Interactions", description: "Enhanced score changes with neutral indicators and refined spacing to eliminate unnecessary visual noise during review." },
  { label: "5th", image: iter5, title: "Finalizing the Timeline View", description: "Only the signal’s highest and lowest points are shown in the graph background to avoid overwhelming the user with excessive data." },
];

const NEEDS = [
  { title: "Understanding over numbers", desc: "Users need explanations that help them understand what their brain activity means, rather than simply seeing numerical results." },
  { title: "Simple session experience", desc: "Unnecessary interruptions and complex controls can make sessions less comfortable." },
  { title: "Progress over time", desc: "Users need a way to compare previous sessions and recognize changes in their activity." },
  { title: "Personalization", desc: "Different users have different goals, making flexible session experiences important." },
];

export default function CaseStudy() {
  const [active, setActive] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setActive((i) => (i + 1) % ITERATIONS.length), 10000);
    return () => clearInterval(timer);
  }, []);

  // slow every video to 0.5x
  useEffect(() => {
    pageRef.current?.querySelectorAll("video").forEach((v) => (v.playbackRate = 0.5));
  }, []);

  const current = ITERATIONS[active];

  return (
    <div className="eeg-page" ref={pageRef}>
      <style>{CSS}</style>

      <article className="detail-content">
        <PageTitle title="Making brain activity easier to understand" />

        <div className="project-meta-grid" data-section="Overview">
          <MetaColumn
            title="Overview"
            className="min-[641px]:col-span-2"
            items={[
              "Transforming complex brain activity data into clear, accessible insights through simplified reporting, intuitive navigation, and focused session experiences.",
            ]}
          />
          <SectionTitle
            subtitle="Correctly explained their session results"
            title="4 of 5"
            captionPosition="bottom"
          />
        </div>

        <hr className="border-black-20" />

        {/* METADATA */}
        <div className="project-meta-grid">
          <MetaColumn title="Role" items={["UI/UX Designer", "Full-Stack Developer"]} />
          <MetaColumn title="Focus" items={["Admin Tools", "Workflow Optimization"]} />
          <MetaColumn title="Timeline" items={["Spring 2026"]} />
        </div>

        <figure>
          <div className="cover" />
        </figure>


        {/* WHAT IS EEG */}
        <section className="part" data-section="Background">
          <SectionTitle subtitle="Background" title="So what is EEG, you may ask?" />
          <Text text="EEG measures electrical activity through electrodes placed on or near the scalp, revealing patterns of brain activity." />
          <figure className="full">
            <Image src={whatisEEG} alt="What is EEG" sizes="(max-width: 1020px) 100vw, 960px" />
          </figure>
          <Text text="Traditionally used in clinical environments, consumer EEG devices have made this technology accessible outside clinical settings." />

          <SubTitle title="Problem: Accessing brain data is easy; understanding it is not." />
          <div className="project-meta-grid">
            {PROBLEMS.map((p) => (
              <SubTitle key={p.title} title={p.title} subtitle={p.desc} />
            ))}
          </div>
        </section>

        {/* SOLUTION */}
        <section className="part" data-section="Solution">
          <SectionTitle subtitle="Solution" title="Simplifying the EEG Experience" />
          <SubTitle title="Core Flow" />
          <div className="grid-2">
            <figure>
              <div className="media">
                <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
              </div>
              <figcaption>
                <Typography variant="small">Learning to use headband</Typography>
              </figcaption>
            </figure>
            <div className="grid-end">
              <SubTitle
                title="Understanding over numbers"
                subtitle="The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines."
              />
            </div>
          </div>

          <div className="grid-2">
            <figure>
              <div className="media">
                <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
              </div>
              <figcaption>
                <Typography variant="small">Learning to use headband</Typography>
              </figcaption>
            </figure>
            <div className="grid-end">
              <SubTitle
                title="Understanding over numbers"
                subtitle="The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines."
              />
            </div>
          </div>

          <div className="grid-2">
            <figure>
              <div className="media">
                <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
              </div>
              <figcaption>
                <Typography variant="small">Learning to use headband</Typography>
              </figcaption>
            </figure>
            <div className="grid-end">
              <SubTitle
                title="Understanding over numbers"
                subtitle="The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines."
              />
            </div>
          </div>

          <Text text="Records provide daily tracking with filters, while Analytics offers long-term trends to help users monitor progress." />
        </section>

        {/* RESEARCH */}
        <section className="part" data-section="Research">
          <SectionTitle subtitle="Research & Discovery" title="Who is the target audience?" />
          <figure className="full">
            <Image src={userSearch} alt="User search overview" sizes="(max-width: 1020px) 100vw, 960px" />
          </figure>
          <Text text="Interviews focused on adults (18+) interested in monitoring their own or their loved ones’ brain activity, with little to no prior EEG knowledge. The age requirement reflects the product's cost and intended adult market." />

          <div className="grid-2">
            {NEEDS.map((n) => (
              <div className="box" key={n.title}>
                <SubTitle title={n.title} subtitle={n.desc} />
              </div>
            ))}
          </div>
        </section>

        {/* DESIGN DECISIONS */}
        <section className="part" data-section="Design Decisions">
          <SectionTitle subtitle="Design Decisions" title="Session and Report" />

          <div className="grid-2">
            <figure>
              <Image src={colorSvg} alt="Color system" />
              <figcaption>
                <Typography variant="small">WCAG-compliant colors were carefully selected to improve readability for users with visual impairments.</Typography>
              </figcaption>
            </figure>
            <figure>
              <Image src={sessionCircle} alt="Overall result highlight" />
              <figcaption>
                <Typography variant="small">Instead of showing every performance level, highlight the user&apos;s overall result.</Typography>
              </figcaption>
            </figure>
          </div>

          <figure>
            <Image src={updown} alt="Neutral score change indicators" />
            <figcaption>
              <Typography variant="small">Score changes use neutral arrows instead of colors to keep feedback non-judgmental</Typography>
            </figcaption>
          </figure>

          <Text text="Each session type features a dedicated experience with tailored activities, measurements, and insights based on its specific goals." />
          <figure className="full">
            <Image src={sessionTypes} alt="Session types" sizes="(max-width: 1020px) 100vw, 960px" />
          </figure>

          <SubTitle title="Session Score" subtitle="An overall score helps users understand their EEG results at a glance" />
          <figure>
            <div className="media">
              <video src="/videos/sessionScore.mp4" autoPlay loop muted playsInline />
            </div>
          </figure>

          <SubTitle title="Metric Cards" />
          <figure className="full">
            <Image src={descriptions} alt="Report mockup" sizes="(max-width: 1020px) 100vw, 960px" />
          </figure>
          <Text text="Score changes use neutral arrows instead of colors to keep feedback non-judgmental" />

          <SubTitle title="Showing actual data to user" subtitle="We balanced traditional EEG wave aesthetics with a simplified layout to avoid dashboard fatigue." />
          <div className="box">
            <div className="iteration-image">
              <Image src={current.image} alt={`Iteration ${active + 1}`} fill style={{ objectFit: "contain" }} />
            </div>
            <div className="iteration-buttons">
              {ITERATIONS.map((it, i) => (
                <button
                  key={it.label}
                  type="button"
                  className={`iteration-btn${i === active ? " active" : ""}`}
                  onClick={() => setActive(i)}
                >
                  <Typography variant="small">{it.label}</Typography>
                </button>
              ))}
            </div>
            <SubTitle title={current.title} subtitle={current.description} />
          </div>

          <figure className="full">
            <Image src={oneSec} alt="Final view" sizes="(max-width: 1020px) 100vw, 960px" />
          </figure>
          <Text text="Only signal highs and lows are highlighted in the background to prevent cognitive overload." />
        </section>

        {/* FINAL UI */}
        <section className="part" data-section="Final UI">
          <SectionTitle subtitle="Final UI" title="Onboarding & Testing" />
          <div className="grid-2">
            <figure>
              <div className="media">
                <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
              </div>
              <figcaption>
                <Typography variant="small">Learning to use headband</Typography>
              </figcaption>
            </figure>
            <figure>
              <div className="media">
                <video src="/videos/onboarding2final.mp4" autoPlay loop muted playsInline />
              </div>
              <figcaption>
                <Typography variant="small">Test session and see the result</Typography>
              </figcaption>
            </figure>
          </div>

          <SubTitle title="Sessions & Reports" />
          <div className="grid-2">
            <figure>
              <div className="media">
                <video src="/videos/homePage.mp4" autoPlay loop muted playsInline />
              </div>
            </figure>
            <figure>
              <div className="media">
                <video src="/videos/sessions.mp4" autoPlay loop muted playsInline />
              </div>
            </figure>
          </div>
          <Text text="The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines." />

          <SubTitle title="Analysis & Records" />
          <div className="grid-2">
            <figure className="full">
              <Image src={analysis} alt="Analysis" sizes="(max-width: 640px) 100vw, 480px" />
            </figure>
            <figure className="full">
              <Image src={records} alt="Records" sizes="(max-width: 640px) 100vw, 480px" />
            </figure>
          </div>
          <Text text="Records provide daily tracking with filters, while Analytics offers long-term trends to help users monitor progress." />
        </section>
      </article>
    </div>
  );
}