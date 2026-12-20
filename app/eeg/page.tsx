"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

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
@import url('https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@500;600&display=swap');
@import url('https://api.fontshare.com/v2/css?f[]=satoshi@500;600&display=swap');

:root { --black: #161616; --tile: #d9d9d9; --panel: #E6E4E3; }
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { width: 100%; max-width: none; background: var(--bg); }

/* Layout */
.page { width: 100%; min-height: 100vh; background: var(--bg); color: var(--black); font-family: 'Satoshi', sans-serif; font-weight: 500; }
.detail-content { width: 100%; max-width: 960px; min-width: 0; margin: 0 auto; padding-bottom: 120px; }
.cover { aspect-ratio: 16 / 10; background: var(--tile); }
.part { display: flex; flex-direction: column; gap: 10px; margin-bottom: 80px; }

/* Grids */
.grid-2, .grid-3 { display: grid; gap: 20px; }
.grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 10px 0; }
.grid-3 { grid-template-columns: repeat(3, 1fr); }
.grid-3.meta { gap: 24px; margin: 20px 0 40px; }
.grid-3.tight { gap: 10px; }
.grid-item { display: flex; flex-direction: column; gap: 10px; min-width: 0; }

/* Typography */
.project-title, .title, .subtitle, .desc-bold, .step-caption, .competitor-title { font-family: 'Host Grotesk', sans-serif; }
.project-title { margin-top: 20px; font-size: 36px; line-height: 44px; letter-spacing: -0.03em; font-weight: 500; }
.title { font-size: 22px; line-height: 28px; letter-spacing: -0.03em; font-weight: 500; }
.subtitle { font-size: 18px; line-height: 28px; letter-spacing: -0.01em; font-weight: 500; }
.label { font-size: 15px; line-height: 22px; letter-spacing: -0.01em; opacity: 0.4; }
.desc-bold { font-size: 16px; line-height: 24px; letter-spacing: -0.01em; font-weight: 500; }
.desc { font-size: 15px; line-height: 22px; letter-spacing: -0.01em; opacity: 0.6; margin-bottom: 10px; }
.small-label { font-size: 14px; line-height: 20px; opacity: 0.4; margin-bottom: 6px; }
.small-value { font-size: 14px; line-height: 24px; opacity: 0.6; }
.heading-group { display: flex; flex-direction: column; gap: 5px; }

/* Panels & media stages */
.panel { background: var(--panel); padding: 20px; }
.panel.col { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
.panel.video-card { min-height: 480px; padding: 10px; overflow: hidden; }
.panel.split { display: flex; align-items: stretch; gap: 20px; }
.panel.report { padding-bottom: 0; gap: 20px; }

.stage { position: relative; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.stage.tall { height: 380px; }
.stage.phone { max-width: 280px; margin: 0 auto; }
.stage.fit { width: fit-content; }
.stage img, .stage video { display: block; width: 100%; height: 100%; object-fit: contain; }
.stage.fit img { height: auto; }

.pill { padding: 6px 12px; border: 1px solid rgba(0,0,0,0.2); border-radius: 10px; font-size: 12px; opacity: 0.8; margin-bottom: 8px; }

/* Steps */
.steps-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 20px 0 40px; }
.step-item { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; text-align: center; }
.step-image { position: relative; width: 80%; max-width: 220px; height: 160px; margin-bottom: 10px; }
.step-caption { font-size: 16px; line-height: 24px; letter-spacing: -0.01em; white-space: pre-line; }
.step-arrow { color: #B0B0B0; font-size: 24px; margin-top: -44px; flex-shrink: 0; }

/* Competitors */
.competitor-card { background: rgba(0,0,0,0.05); padding: 20px; display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.competitor-icon { width: 40px; height: 40px; border-radius: 10px; overflow: hidden; background: #fff; border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 4px 10px rgba(0,0,0,0.08); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
.competitor-title { font-size: 16px; line-height: 1.2; margin-bottom: 5px; }
.competitor-pos { font-size: 13px; line-height: 16px; opacity: 0.5; }
.competitor-section { display: flex; flex-direction: column; gap: 4px; }
.competitor-item { font-size: 14px; line-height: 20px; opacity: 0.7; }

/* Iterations */
.split-col { flex: 1.4; display: flex; flex-direction: column; gap: 16px; justify-content: center; align-items: center; }
.split-text { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.iteration-image { width: 60%; height: 320px; }
.iteration-buttons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.iteration-btn { padding: 6px 14px; border-radius: 6px; border: 1px solid transparent; background: transparent; font: 500 13px 'Satoshi', sans-serif; color: rgba(25,25,25,0.6); cursor: pointer; transition: all 0.2s ease; }
.iteration-btn:hover { background: rgba(0,0,0,0.05); }
.iteration-btn.active { background: var(--black); color: #fff; border-color: var(--black); }

/* Responsive */
@media (max-width: 1000px) {
  .article-inner { padding: 0; }
  .detail-content { padding-bottom: 80px; }
  .project-title { font-size: 32px; font-weight: 600; margin-top: 36px; }
  .title { font-size: 24px; }
}
@media (max-width: 768px) {
  .panel.split, .panel.report { flex-direction: column; }
  .iteration-image { width: 100%; height: 280px; }
}
@media (max-width: 640px) {
  .project-title { font-size: 28px; margin-top: 28px; }
  .grid-2, .grid-3 { grid-template-columns: 1fr; gap: 20px; }
  .iteration-image { height: 240px; }
}
`;

const META = [
  { label: "Role", values: ["UI/UX designer", "Full-Stack Developer"] },
  { label: "Timeline", values: ["Spring 2026"] },
  { label: "Focus", values: ["Admin Tools", "Workflow Optimization"] },
];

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
    <div className="page" ref={pageRef}>
      <style>{CSS}</style>

      <article className="detail-content">
        <div className="cover" />

        <div className="article-inner">
          {/* INTRO */}
          <h1 className="project-title">Making brain activity easier to understand</h1>

          <div className="grid-3 meta">
            {META.map((m) => (
              <div key={m.label}>
                <p className="small-label" style={{ marginBottom: 8 }}>{m.label}</p>
                {m.values.map((v) => (
                  <p className="small-value" key={v}>{v}</p>
                ))}
              </div>
            ))}
          </div>

          {/* OVERVIEW */}
          <section className="part">
            <div className="heading-group">
              <p className="label">Overview</p>
              <h2 className="title">So what is EEG, you may ask?</h2>
            </div>

            <p className="desc">
              EEG measures electrical activity through electrodes placed on or near the scalp, revealing patterns of brain activity.
            </p>

            <div className="stage">
              <Image src={whatisEEG} alt="whatisEEG" />
            </div>

            <p className="desc">
              Traditionally used in clinical environments, consumer EEG devices have made this technology accessible outside clinical settings.
            </p>

            <h3 className="subtitle">Problem: Accessing brain data is easy; understanding it is not.</h3>

            <div className="grid-3">
              {PROBLEMS.map((p) => (
                <div className="grid-item" key={p.title}>
                  <p className="desc-bold">{p.title}</p>
                  <p className="desc">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* SOLUTION */}
          <section className="part">
            <div className="heading-group">
              <p className="label">Solution</p>
              <h2 className="title">Simplifying the EEG Experience</h2>
            </div>

            <p className="desc">
              Focusing on making EEG insights easier through simplified session reports, customizable experiences, and distraction-free sessions.
            </p>

            <hr style={{ backgroundColor: "#1a1a1a", opacity: "0.4" }}></hr>

            <p className="label">Core Flow</p>
            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
                </div>
                <span className="pill">Learning to use headband</span>
              </div>
              <div className="grid-item" style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                height: "100%" // Adjust height as needed
              }}>
                <p className="desc-bold">Understanding over numbers</p>
                <p className="desc">
                  The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines.
                </p>
              </div>
            </div>

            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
                </div>
                <span className="pill">Learning to use headband</span>
              </div>
              <div className="grid-item" style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                height: "100%" // Adjust height as needed
              }}>
                <p className="desc-bold">Understanding over numbers</p>
                <p className="desc">
                  The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines.
                </p>
              </div>
            </div>

            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
                </div>
                <span className="pill">Learning to use headband</span>
              </div>
              <div className="grid-item" style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                height: "100%" // Adjust height as needed
              }}>
                <p className="desc-bold">Understanding over numbers</p>
                <p className="desc">
                  The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines.
                </p>
              </div>
            </div>
            <p className="desc">
              Records provide daily tracking with filters, while Analytics offers long-term trends to help users monitor progress.
            </p>
          </section>

          {/* RESEARCH */}
          <section className="part">
            <div className="heading-group">
              <p className="label">Research & Discovery</p>
              <h2 className="title">Who is the target audience?</h2>
            </div>

            <div className="stage">
              <Image src={userSearch} alt="User search overview" />
            </div>
            <p className="desc">
              Interviews focused on adults (18+) interested in monitoring their own or their loved ones’ brain activity, with
              little to no prior EEG knowledge. The age requirement reflects the product's cost and intended adult market.
            </p>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px",
            }}>
              <div className="grid-item" style={{ width: "100%", background: "rgb(25,25,25,0.05)", padding: "10px" }}>
                <p className="desc-bold">Understanding over numbers</p>
                <p className="desc">Users need explanations that help them understand what their brain activity means, rather than
                  simply seeing numerical results.</p>
              </div>

              <div className="grid-item" style={{ width: "100%", background: "rgb(25,25,25,0.05)", padding: "10px" }}>
                <p className="desc-bold">Simple session experience</p>
                <p className="desc">Unnecessary interruptions and complex controls can make sessions less comfortable.</p>
              </div>

              <div className="grid-item" style={{ width: "100%", background: "rgb(25,25,25,0.05)", padding: "10px" }}>
                <p className="desc-bold">Progress over time</p>
                <p className="desc">Users need a way to compare previous sessions and recognize changes in their activity.</p>
              </div>

              <div className="grid-item" style={{ width: "100%", background: "rgb(25,25,25,0.05)", padding: "10px" }}>
                <p className="desc-bold">Personalization</p>
                <p className="desc">Different users have different goals, making flexible session experiences important.</p>
              </div>
            </div>
          </section>

          {/* DESIGN DECISIONS */}
          <section className="part">
            <p className="label">Design Decisions</p>


            <div className="panel split">
              <div className="split-col">
                <div className="stage fit">
                  <Image src={colorSvg} alt="Color system or design tokens" />
                </div>
                <p className="desc">
                  WCAG-compliant colors were carefully selected to improve readability for users with visual impairments.
                </p>

                <div className="split-col">
                  <div className="stage fit">
                    <Image src={updown} alt="Neutral score change indicators" />
                  </div>
                  <p className="desc">Score changes use neutral arrows instead of colors to keep feedback non-judgmental</p>
                </div>
              </div>

              <div className="split-col">
                <div className="stage fit">
                  <Image src={sessionCircle} alt="Overall result highlight" />
                </div>
                <p className="desc">
                  Instead of showing every performance level, highlight the user's overall result.
                </p>
              </div>
            </div>

            <h3 className="subtitle">Session and Report</h3>

            <p className="desc">
              Each session type features a dedicated experience with tailored activities, measurements, and insights
              based on its specific goals.
            </p>

            <div className="stage">
              <Image src={sessionTypes} alt="Session types" />
            </div>

            {/* Session score */}
            <div className="panel report col">
              <div className="grid-item" style={{ width: "100%" }}>
                <p className="desc-bold">Session Score</p>
                <p className="desc">An overall score helps users understand their EEG results at a glance</p>
              </div>
              <div className="stage phone">
                <video src="/videos/sessionScore.mp4" autoPlay loop muted playsInline />
              </div>
            </div>

            {/* Metric cards */}
            <p className="desc-bold" style={{ marginTop: 20 }}>Metric Cards</p>
            <div className="stage">
              <Image src={descriptions} alt="Report Mockup" />
            </div>
            <p className="desc">Score changes use neutral arrows instead of colors to keep feedback non-judgmental</p>

            {/* Iterations */}
            <h3 className="subtitle">Showing actual data to user</h3>
            <p className="desc">
              We balanced traditional EEG wave aesthetics with a simplified layout to avoid dashboard fatigue.
            </p>

            <div className="panel split">
              <div className="split-col">
                <div className="stage iteration-image">
                  <Image src={current.image} alt={`Iteration ${active + 1}`} width={600} height={400} priority />
                </div>

                <div className="iteration-buttons">
                  {ITERATIONS.map((it, i) => (
                    <button
                      key={it.label}
                      className={`iteration-btn${i === active ? " active" : ""}`}
                      onClick={() => setActive(i)}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="split-text">
                <p className="desc-bold">{current.title}</p>
                <p className="desc">{current.description}</p>
              </div>
            </div>

            {/* Final view */}
            <div className="stage">
              <Image src={oneSec} alt="Final view" />
            </div>
            <p className="desc">
              Only signal highs and lows are highlighted in the background to prevent cognitive overload.
            </p>
          </section>

          <section className="part">

            <p className="label">Final UI</p>

            <h3 className="subtitle">Onboarding & Testing</h3>
            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/onboarding.mp4" autoPlay loop muted playsInline />
                </div>
                <span className="pill">Learning to use headband</span>
              </div>
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/onboarding2final.mp4" autoPlay loop muted playsInline />
                </div>
                <span className="pill">Test session and see the result</span>
              </div>
            </div>

            <h3 className="subtitle">Sessions & Reports</h3>
            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/homePage.mp4" autoPlay loop muted playsInline />
                </div>
              </div>
              <div className="panel video-card col">
                <div className="stage tall">
                  <video src="/videos/sessions.mp4" autoPlay loop muted playsInline />
                </div>
              </div>
            </div>
            <p className="desc">
              The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines.
            </p>

            <h3 className="subtitle">Analysis & Records</h3>
            <div className="grid-2">
              <div className="panel video-card col">
                <div className="stage tall">
                  <Image src={analysis} alt="Analysis" fill style={{ objectFit: "contain" }} />
                </div>
              </div>
              <div className="panel video-card col">
                <div className="stage tall">
                  <Image src={records} alt="Records" fill style={{ objectFit: "contain" }} />
                </div>
              </div>
            </div>
            <p className="desc">
              Records provide daily tracking with filters, while Analytics offers long-term trends to help users monitor progress.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}