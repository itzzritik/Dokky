"use client";

import { type CSSProperties, useState } from "react";
import { REPO } from "./data";

// level: 3 = yes, 2 = with conditions, 1 = barely, 0 = no.
type Row = [tool: string, detail: string, answer: string, level: number];

interface Question {
  note: string;
  rows: Row[];
  sub: string;
  tab: string;
  title: string;
}

const QUESTIONS: Question[] = [
  {
    tab: "One app",
    sub: "Every service",
    title: "One app for every place your files live",
    note: "Five clouds usually means five sync apps. One app means one list and one place to look when something breaks.",
    rows: [
      ["dokky", "50+ services", "Yes", 3],
      ["rclone", "70+ storage systems", "Yes", 3],
      ["Mountain Duck", "Cloud and server protocols", "Yes", 3],
      [
        "Vendor sync apps",
        "Google Drive, OneDrive, Dropbox",
        "One app each",
        0,
      ],
    ],
  },
  {
    tab: "Platforms",
    sub: "Where it runs",
    title: "Runs on the computers you actually use",
    note: "Laptops, a Linux box under the desk and the Windows machine at work.",
    rows: [
      ["dokky", "Terminal app", "macOS, Linux, Windows", 3],
      ["rclone", "Command-line tool", "macOS, Linux, Windows", 3],
      ["Mountain Duck", "Desktop app", "macOS, Windows", 2],
      [
        "Vendor sync apps",
        "Linux only from some vendors",
        "Mostly macOS, Windows",
        2,
      ],
    ],
  },
  {
    tab: "New computer",
    sub: "Drive list",
    title: "Your drives follow you to a new computer",
    note: "Sign in, type your master password, and every drive is there, ready to mount.",
    rows: [
      ["dokky", "End-to-end encrypted", "Yes", 3],
      ["rclone", "Copy the config file yourself", "By hand", 1],
      ["Mountain Duck", "Move the bookmarks folder yourself", "By hand", 1],
      ["Vendor sync apps", "Install and sign in to each one", "Per app", 1],
    ],
  },
  {
    tab: "At login",
    sub: "No scripts",
    title: "Drives are back after a restart, without a script",
    note: "A drive that is missing after a restart is a drive you stop trusting.",
    rows: [
      ["dokky", "Built in, chosen per drive", "Yes", 3],
      [
        "rclone",
        "Write a launchd, systemd or Task Scheduler job",
        "By hand",
        1,
      ],
      ["Mountain Duck", "Login item", "Yes", 3],
      ["Vendor sync apps", "Start with the system", "Yes", 3],
    ],
  },
  {
    tab: "Open source",
    sub: "Auditable",
    title: "You can read the code that touches your files",
    note: "The dokky app, its mounting layer and the sync server are all in one public repository.",
    rows: [
      ["dokky", "MIT licence", "Yes", 3],
      ["rclone", "MIT licence", "Yes", 3],
      [
        "Mountain Duck",
        "Commercial app on open source Cyberduck",
        "In part",
        2,
      ],
      ["Vendor sync apps", "Proprietary", "No", 0],
    ],
  },
];

const WIDTH = [0.03, 0.3, 0.6, 1];

export function Compare() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const question = QUESTIONS[active];
  const next = () => setActive((i) => (i + 1) % QUESTIONS.length);

  return (
    <div
      className="cmp"
      data-io
      data-paused={paused ? "" : undefined}
      data-rise
    >
      <div
        aria-label="Comparison questions"
        className="cmp-tabs"
        role="tablist"
      >
        {QUESTIONS.map((item, i) => (
          <button
            aria-controls="cmp-panel"
            aria-selected={i === active}
            className="cmp-tab"
            id={`cmp-tab-${i}`}
            key={item.tab}
            onClick={() => setActive(i)}
            role="tab"
            type="button"
          >
            <b>{item.tab}</b>
            <span>{item.sub}</span>
            {/* The progress line is the auto-advance timer: when its animation ends, the next tab opens. */}
            <i onAnimationEnd={next} />
          </button>
        ))}
      </div>
      <div aria-labelledby={`cmp-tab-${active}`} id="cmp-panel" role="tabpanel">
        <div className="cmp-head">
          <div>
            <h4>{question.title}</h4>
            <p>{question.note}</p>
          </div>
          <div className="cmp-ctl">
            <span className="lp-label">
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(QUESTIONS.length).padStart(2, "0")}
            </span>
            <button
              className="btn"
              data-kind="outline"
              onClick={() => setPaused((value) => !value)}
              type="button"
            >
              {paused ? "Play" : "Pause"}
            </button>
          </div>
        </div>
        <table>
          <thead>
            <tr className="lp-label">
              <th scope="col" style={{ width: "30%" }}>
                Tool
              </th>
              <th scope="col">
                <span className="sr">Coverage</span>
              </th>
              <th scope="col" style={{ width: "30%" }}>
                Answer
              </th>
            </tr>
          </thead>
          <tbody>
            {question.rows.map(([tool, detail, answer, level], i) => (
              <tr data-us={i === 0 ? "" : undefined} key={tool}>
                <td>
                  <b>{tool}</b>
                  <span>{detail}</span>
                </td>
                <td>
                  <div
                    className="cmp-bar"
                    style={{ "--v": WIDTH[level] } as CSSProperties}
                  />
                </td>
                <td>
                  <span className="cmp-ans lp-label" data-level={level}>
                    {answer}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="cmp-note">
          Summarised from each tool's public documentation. If a row is out of
          date, <a href={`${REPO}/issues`}>open an issue</a> and it gets fixed.
        </p>
      </div>
    </div>
  );
}
