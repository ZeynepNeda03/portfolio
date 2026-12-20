"use client";

import React from "react";
import RingTimer from "./ringTimer";
import AirPodsWidget from "./airPods";
import MusicPlayerWidget from "./musicPlayer1";
import WakeUpWidget from "./dayNode";
import TransitWidget from "./transit";
import EmojiWidget from "./emoji";
import CircularPlanner from "./circularPlanner";
import RadialDateWidget from "./Radialdatewidget";
import MeetingWidget from "./meetingWidget";
import Daydial from "./Daydial";
import ScreenTimeWidget from "./screenTime";
import NoteDustWidget from "./noteDust";
import CoinFlipWidget from "./coinFlip";
import RecordWidget from "./vinly";
import SteamyGlass from "./dropBoard";
import StoryWidget from "./storyWidget";
import DaisyWidget from "./daisy"

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@500;700&display=swap');
@import url('https://api.fontshare.com/v2/css?f[]=satoshi@500;700&display=swap');
`;

const CSS = `
${FONT_IMPORT}

/* LOCAL SCOPED VARIABLES & BASE WIDGET STYLES */
#widgets {
  --bg: #F2F0EF;
  --black: #161616;
  --muted: #6C6C6C;
  --tile: #D9D9D9;

  font-family: -apple-system, BlinkMacSystemFont,
    "SF Pro Display", "SF Pro Text",
    "Helvetica Neue", sans-serif;
  font-weight: 500;
}

#widgets .widget-card img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  display: block !important;
}

/* RESPONSIVE WIDGET GRID SCOPED TO #widgets */
#widgets.widgets-grid-container {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, 169px) !important;
  grid-auto-rows: 169px !important;
  gap: 24px !important;
  width: 100%;
  max-width: 748px;
  margin: 0 auto;
  justify-content: center;
  align-items: start;
  box-sizing: border-box;
  margin-bottom: 24px;
}

/* STANDARD WIDGET CARD (1x1) */
#widgets .widget-card {
  display: flex !important;
  width: 169px;
  height: 169px;
  background: var(--tile);
  border-radius: 24px;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  text-decoration: none;
  color: var(--black);
  box-sizing: border-box !important;
}

#widgets .widget-card > * {
  width: 100% !important;
  height: 100% !important;
  box-sizing: border-box !important;
}

/* CUSTOM SPAN SIZES */

/* Daydial: 2 columns + gap (362px) x 2 rows + gap (362px) */
#widgets .widget-card.widget-daydial {
  grid-column: span 2 !important;
  grid-row: span 2 !important;
  width: 362px !important;
  height: 362px !important;
}

/* SteamyGlass: 2 columns + gap (362px) x 2 rows + gap (362px) */
#widgets .widget-card.widget-steamy {
  grid-column: span 2 !important;
  grid-row: span 2 !important;
  width: 362px !important;
  height: 362px !important;
}

/* MeetingWidget: 2 columns (362px) x 1 row (169px) */
#widgets .widget-card.widget-meeting {
  grid-column: span 2 !important;
  grid-row: span 1 !important;
  width: 362px !important;
  height: 169px !important;
}

/* ScreenTimeWidget: 2 columns (362px) x 1 row (169px) */
#widgets .widget-card.widget-screentime {
  grid-column: span 2 !important;
  grid-row: span 1 !important;
  width: 362px !important;
  height: 169px !important;
}

/* StoryWidget: 1 column (169px) x 2 rows + gap (362px) */
#widgets .widget-card.widget-story {
  grid-column: span 1 !important;
  grid-row: span 2 !important;
  width: 169px !important;
  height: 362px !important;
}
`;

export default function WidgetsPage() {
  const widgets = [
    { id: "ring", component: <RingTimer /> },
    { id: "airpods", component: <AirPodsWidget /> },
    { id: "music", component: <MusicPlayerWidget /> },
    { id: "wakeup", component: <WakeUpWidget /> },
    {
      id: "transit",
      component: (
        <TransitWidget
          eta={22}
          address="18 Rue de Rivoli, 75004 Paris, France"
        />
      ),
    },
    { id: "emoji", component: <EmojiWidget /> },
    { id: "planner", component: <CircularPlanner /> },
    { id: "date", component: <RadialDateWidget /> },
    { id: "notedust", component: <NoteDustWidget /> },
    { id: "coin", component: <CoinFlipWidget /> },
    { id: "daydial", component: <Daydial size={360} />, className: "widget-daydial" },
    { id: "meeting", component: <MeetingWidget />, className: "widget-meeting" },
    { id: "screentime", component: <ScreenTimeWidget />, className: "widget-screentime" },
    { id: "record", component: <RecordWidget /> },
    { id: "steamy", component: <SteamyGlass size={360} />, className: "widget-steamy" },
    { id: "story", component: <StoryWidget />, className: "widget-story" },
    { id: "daisy", component: <DaisyWidget /> },
  ];

  return (
    <div className="widgets-wrapper">
      <style>{CSS}</style>

      <div className="widgets-grid-container" id="widgets">
        {widgets.map((item) => (
          <div
            key={item.id}
            className={`widget-card ${item.className || ""}`}
          >
            {item.component}
          </div>
        ))}
      </div>
    </div>
  );
}