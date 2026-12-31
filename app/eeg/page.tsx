"use client";

import React, { useState, useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { PageTitle, SectionTitle, SubText, SubTitle, Text } from "@/app/ui/components/Titles";
import MetaColumn from "@/app/ui/components/MetaColumn";
import Typography from "@/app/ui/styles/Typography";

import step1 from "@/app/images/step1.png";
import step2 from "@/app/images/step2.png";
import step3 from "@/app/images/step3.png";
import descriptions from "@/app/images/descriptions.svg";
import oneSec from "@/app/images/oneSec.svg";
import records from "@/app/images/records.png";
import analysis from "@/app/images/analysis.png";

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

import VideoTextSection from "../ui/components/VideoText";

import whatisEEG from "@/app/images/eeg/whatiseeg.svg";
import muse from "@/app/images/eeg/muse.svg";
import brainwear from "@/app/images/eeg/brainwear.svg";
import headspace from "@/app/images/eeg/headspace.svg";

const CSS = `
.eeg-page,
.eeg-page * { box-sizing: border-box; }
.eeg-page { width: 100%; min-height: 100vh; }
.eeg-page .detail-content { width: 100%; min-width: 0; padding-bottom: 120px;}
.eeg-page .part { margin-bottom: 120px; }

.eeg-page .grid-2,
.eeg-page .grid-3 { display: grid; gap: 12px; margin: 12px 0; }
.eeg-page .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.eeg-page .grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.eeg-page .meta { gap: 24px; margin: 12px 0px 12px 0; }

.eeg-page figure { min-width: 0; margin: 12px 0; }
.eeg-page img { display: block; max-width: 100%; height: auto; margin-inline: auto; }
.eeg-page .full img { width: 100%; }
.eeg-page .media { position: relative; width: 100%; height: 380px; }
.eeg-page .media video { display: block; width: 100%; height: 100%; object-fit: contain; }

.eeg-page .box { min-width: 0; padding: 12px 16px; background-color: var(--color-black-5); }
.eeg-page .step { white-space: pre-line; text-align: center; }
.eeg-page .icon { width: 48px; height: 48px; object-fit: contain; margin: 0 0 8px; }
.eeg-page .todo { margin: 12px 0; padding: 8px 12px; border: 1px dashed currentColor; opacity: 0.6; }

.eeg-page .iteration-image { position: relative; width: 100%; height: 320px; }
.eeg-page .iteration-buttons { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 12px 0; }
.eeg-page .iteration-btn { padding: 6px 14px; border: 0; border-radius: 6px; background: transparent; cursor: pointer; }
.eeg-page .iteration-btn.active { background: var(--color-black-20); }

@media (max-width: 1020px) {
  .eeg-page .detail-content { padding-bottom: 24px; }
}

@media (max-width: 640px) {
  .eeg-page .grid-2,
  .eeg-page .grid-3 { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .eeg-page .media { height: 320px; }
  .eeg-page .iteration-image { height: 220px; }
}
`;

const WIDE = "(max-width: 1020px) 100vw, 960px";
const HALF = "(max-width: 640px) 100vw, 480px";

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

const ITERATIONS = [
  { label: "1st", image: iter1, title: "Establishing the Baseline", description: "Early exploration focused on structuring raw timeline data into readable frequency metrics without overwhelming the user." },
  { label: "2nd", image: iter2, title: "Refining Data Grouping", description: "Feedback indicated that raw timelines felt too clinical. We reorganized metrics into distinct visual blocks to improve clarity." },
  { label: "3rd", image: iter3, title: "Integrating Signal Identity", description: "Added waveform cues to align the UI closer to traditional EEG visuals while maintaining a clean, consumer-friendly layout." },
  { label: "4th", image: iter4, title: "Polishing Micro-Interactions", description: "Enhanced score changes with neutral indicators and refined spacing to eliminate unnecessary visual noise during review." },
  { label: "5th", image: iter5, title: "Finalizing the Timeline View", description: "Only the signal’s highest and lowest points are shown in the graph background to avoid overwhelming the user with excessive data." },
];

const DECISIONS: {
  title: string;
  problem: string;
  choice: string;
  why: string;
  image: StaticImageData;
}[] = [
    { title: "Readable color system", problem: "Results need to stay readable for users with visual impairments.", choice: "A WCAG-compliant palette.", why: "Improves readability.", image: colorSvg },
    { title: "One overall result", problem: "Showing every performance level competes with the user's own result.", choice: "Highlight only the overall result.", why: "Users understand their EEG results at a glance.", image: sessionCircle },
    { title: "Neutral score changes", problem: "Colored changes can read as a judgment.", choice: "Neutral arrows instead of colors.", why: "Keeps feedback non-judgmental.", image: updown },
    { title: "Dedicated session types", problem: "Users have different goals.", choice: "Each session type has its own activities, measurements and insights.", why: "Results match the goal of the session.", image: sessionTypes },
    { title: "Metrics with context", problem: "EEG metrics are hard to interpret without expertise.", choice: "Metric cards with descriptions.", why: "Explains what the numbers mean.", image: descriptions },
    { title: "Simplified signal view", problem: "Full signal detail causes cognitive overload.", choice: "Highlight only signal highs and lows.", why: "Keeps the EEG wave look without dashboard fatigue.", image: oneSec },
  ];

// Reminders for you. Hidden in production builds.
function Todo({ text }: { text: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return <div className="todo">TODO: {text}</div>;
}

function Video({ src, caption }: { src: string; caption?: string }) {
  return (
    <figure>
      <div className="media">
        <video src={src} autoPlay loop muted playsInline />
      </div>
      {caption && (
        <figcaption>
          <Typography variant="small">{caption}</Typography>
        </figcaption>
      )}
    </figure>
  );
}

export default function CaseStudy() {
  const [active, setActive] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const current = ITERATIONS[active];

  // restarts the timer after a manual click
  useEffect(() => {
    const timer = setTimeout(() => setActive((i) => (i + 1) % ITERATIONS.length), 10000);
    return () => clearTimeout(timer);
  }, [active]);

  // slow every video to 0.5x
  useEffect(() => {
    pageRef.current?.querySelectorAll("video").forEach((v) => (v.playbackRate = 0.5));
  }, []);

  return (
    <div className="eeg-page" ref={pageRef}>
      <style>{CSS}</style>

      <article className="detail-content">

        {/* 3. PROBLEM */}
        <section className="part" data-section="Problem">
          <SectionTitle subtitle="Problem" title="Accessing brain data is easy; understanding is not." />
          <Text text="EEG (electroencephalogram) measures electrical activity through electrodes placed on or near the scalp, revealing patterns of brain activity." />
          <figure className="full">
            <Image src={whatisEEG} alt="What is EEG" sizes={WIDE} />
          </figure>
          <Text text="Traditionally used in clinical environments, consumer EEG devices have made this technology accessible outside clinical settings, but..." />
          <div className="grid-3 meta">
            {PROBLEMS.map((p) => (
              <SubText key={p.title} title={p.title} text={p.desc} />
            ))}
          </div>
          <SectionTitle title="Solution: Data to make sense" />
          <Text text="For someone without a background in neuroscience, raw EEG signals don't tell much of a story. The goal 
          was to bridge that gap by turning complex brain activity into meaningful, easy-to-understand insights." />
          <Text text="This approach carries through the entire experience, from device setup to session tracking 
          and result interpretation." />

          <VideoTextSection
            video="/videos/coreflow1.mp4"
            title="Connect the device"
            text="If the device is not connected, the app guides users to connect it and check the signal quality."
          />

          <VideoTextSection
            video="/videos/coreflow2.mp4"
            title="Start the session"
            text="Once the device is connected, users can start a session and follow the on-screen instructions."
          />

        </section>

        {/* 4. RESEARCH */}
        <section className="part" data-section="Research">
          <SectionTitle subtitle="Research" title="Exploring what users value" />
          <Text text="Interviews conducted by two psychology students with potential users." />

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-8 mb-8">
            <div className="col-span-1 flex flex-col gap-2">
              <Typography variant="small">Age between</Typography>
              <Typography variant="text">18–45</Typography>
            </div>

            <div className="col-span-2 flex flex-col gap-2">
              <Typography variant="small">Apps tested</Typography>

              <div className="flex w-fit items-center justify-start gap-2">
                <Image src={headspace} alt="Headspace" className="w-10 h-10 object-contain drop-shadow-[0_2px_4px_rgba(53,62,67,0.15)]" />
                <Image src={muse} alt="Muse" className="w-10 h-10 object-contain drop-shadow-[0_2px_4px_rgba(53,62,67,0.15)]" />
                <Image src={brainwear} alt="Brainwear" className="w-10 h-10 object-contain drop-shadow-[0_2px_4px_rgba(53,62,67,0.15)]" />
              </div>
            </div>

            <div className="col-span-3 md:col-span-3 flex flex-col gap-2">
              <Typography variant="small">Backgrounds</Typography>
              <Typography variant="text">
                #Student #FirstTimeEEGUsers #FamiliarWithHealthTech #FamilyCaregiver
              </Typography>
            </div>
          </div>

          <Text text="Participants evaluated different apps, sharing preferences on features, layouts, interactions, and visuals. 
          Target users are diverse, digitally independent, and financially able to access digital health technologies." />

          <div className="grid grid-cols-6 mt-6">
            {/* App name */}
            <div className="col-span-1 flex flex-col gap-3">
              <Typography variant="h3">Headspace</Typography>
            </div>
            <Text text="is although not an EEG app, it makes wellness approachable through simple navigation and friendly visuals, 
              while its basic tracking leaves room for more meaningful data insights." className="col-span-5" />
          </div>

          <div className="grid grid-cols-6 mt-2">
            {/* App name */}
            <div className="col-span-1 flex flex-col gap-3">
              <Typography variant="h3">Muse</Typography>
            </div>
            <Text text="has interactive meditations and real-time EEG feedback, 
            but its data-heavy reports could cause difficulty to navigate." className="col-span-5" />
          </div>

          <div className="grid grid-cols-6 mt-3 mb-3">
            {/* App name */}
            <div className="col-span-1 flex flex-col gap-2">
              <Typography variant="h3">Brainwear</Typography>
            </div>
            <Text text="links EEG measurements to cognitive performance, but its technical, metric-heavy interface that could 
            overwhelm first-time users." className="col-span-5" />
          </div>
          <Text text="The takeaway was that users want clinical depth without analyst-level complexity—guided calm paired with plain-language EEG summaries." />
        </section>

        {/* 5. DEFINE */}
        <section className="part" data-section="Define">
          <SectionTitle subtitle="Define" title="User, flow and scope" />
          <figure className="full">
            <Image src={userSearch} alt="Target audience overview" sizes={WIDE} />
          </figure>
          <Text text="Adults (18+) interested in monitoring their own or their loved ones’ brain activity, with little to no prior EEG knowledge. The age requirement reflects the product's cost and intended adult market." />
          <SubTitle title="Core Flow" />
          <div className="grid-3">
            {STEPS.map((s) => (
              <figure key={s.text}>
                <Image src={s.img} alt="" sizes={HALF} />
                <figcaption className="step">
                  <Typography variant="small">{s.text}</Typography>
                </figcaption>
              </figure>
            ))}
          </div>
          <Todo text="What was in scope, and what did you cut?" />
        </section>

        {/* 6. EXPLORE */}
        <section className="part" data-section="Explore">
          <SectionTitle subtitle="Explore" title="Five iterations of the report" />
          <Text text="We balanced traditional EEG wave aesthetics with a simplified layout to avoid dashboard fatigue." />
          <div className="box">
            <div className="iteration-image">
              <Image src={current.image} alt={`Iteration ${active + 1}`} fill style={{ objectFit: "contain" }} />
            </div>
            <div className="iteration-buttons">
              {ITERATIONS.map((it, i) => (
                <button
                  key={it.label}
                  type="button"
                  aria-pressed={i === active}
                  className={`iteration-btn${i === active ? " active" : ""}`}
                  onClick={() => setActive(i)}
                >
                  <Typography variant="small">{it.label}</Typography>
                </button>
              ))}
            </div>
            <SubTitle title={current.title} subtitle={current.description} />
          </div>
          <Todo text="Add sketches or wireframes, and ideas you rejected." />
        </section>

        {/* 7. KEY DECISIONS */}
        <section className="part" data-section="Key Decisions">
          <SectionTitle subtitle="Key Decisions" title="Session and Report" />
          {DECISIONS.map((d) => (
            <div className="part" key={d.title}>
              <SubTitle title={d.title} />
              <div className="grid-3">
                <SubTitle title="Problem" subtitle={d.problem} />
                <SubTitle title="Choice" subtitle={d.choice} />
                <SubTitle title="Why" subtitle={d.why} />
              </div>
              <figure className="full">
                <Image src={d.image} alt={d.title} sizes={WIDE} />
              </figure>
            </div>
          ))}
          <Video src="/videos/sessionScore.mp4" caption="An overall score shows results at a glance" />
          <Todo text="Add the options you considered for each decision." />
        </section>

        {/* 8. TESTING */}
        <section className="part" data-section="Testing">
          <SectionTitle subtitle="Testing & Iteration" title="4 of 5 correctly explained their results" />
          <div className="grid-2">
            {[ITERATIONS[0], ITERATIONS[4]].map((it, i) => (
              <figure className="full" key={it.label}>
                <Image src={it.image} alt={it.title} sizes={HALF} />
                <figcaption>
                  <Typography variant="small">{i === 0 ? "Before: 1st iteration" : "After: 5th iteration"}</Typography>
                </figcaption>
              </figure>
            ))}
          </div>
          <Todo text="Test method, tasks, what failed and what you changed." />
        </section>

        {/* 9. FINAL DESIGN */}
        <section className="part" data-section="Final Design">
          <SectionTitle subtitle="Final Design" title="Onboarding, sessions and reports" />
          <div className="grid-2">
            <Video src="/videos/onboarding.mp4" caption="Learning to use headband" />
            <Video src="/videos/onboarding2final.mp4" caption="Test session and see the result" />
          </div>
          <div className="grid-2">
            <Video src="/videos/homePage.mp4" />
            <Video src="/videos/sessions.mp4" />
          </div>
          <Text text="The Home page displays assigned sessions and weekly progress, while the Sessions page lets users create custom routines." />
          <div className="grid-2">
            <figure className="full">
              <Image src={analysis} alt="Analysis" sizes={HALF} />
            </figure>
            <figure className="full">
              <Image src={records} alt="Records" sizes={HALF} />
            </figure>
          </div>
          <Text text="Records provide daily tracking with filters, while Analytics offers long-term trends to help users monitor progress." />
          <Todo text="Empty, error and loading states, responsive behavior, prototype link." />
        </section>

        {/* 10. OUTCOME */}
        <section className="part" data-section="Outcome">
          <SectionTitle subtitle="Outcome & Reflection" title="What I learned" />
          <Text text="4 of 5 participants correctly explained their session results." />
          <Todo text="What you'd change, what you learned, next steps." />
        </section>
      </article>
    </div>
  );
}