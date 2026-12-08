import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Compare } from "@/components/site/compare";
import { Install } from "@/components/site/copy";
import { REPO } from "@/components/site/data";
import { DrivesDemo } from "@/components/site/drives-demo";
import { DocsLabel } from "@/components/site/header";
import { HealthDemo } from "@/components/site/health-demo";
import { HeroDemo } from "@/components/site/hero-demo";
import {
  Arrow,
  ArrowLink,
  Facts,
  RailH,
  Strip,
  Title,
} from "@/components/site/kit";
import { Lines, Tick } from "@/components/site/motion";
import { Site } from "@/components/site/shell";
import { Slab } from "@/components/site/slab";
import { SyncDemo } from "@/components/site/sync-demo";
import { TransfersDemo } from "@/components/site/transfers-demo";

export const metadata: Metadata = {
  title: "dokky: your clouds as drives, on every machine",
  description:
    "dokky mounts Google Drive, OneDrive, S3, your NAS and 50+ more as native drives on macOS, Linux and Windows, and brings the same drives to every computer you sign in on.",
};

const INDEX = [
  ["Drives", "drives", "Every cloud as a plain folder. No second copy."],
  ["Transfers", "transfers", "Saves land at once. Uploads finish behind you."],
  ["Health", "health", "One screen says what is wrong. One key fixes it."],
  ["Sync", "sync", "Your drives on every machine. We can't read them."],
];

function Hero() {
  return (
    <section className="hero">
      <div className="lp-frame">
        <div
          className="strip"
          data-anim
          style={{ "--d": "50ms" } as CSSProperties}
        >
          <span className="strip-label">
            One dock · Every drive · Every machine
          </span>
        </div>
        <Title
          lines={["Your clouds, as drives.", "On every machine you use."]}
          words
        />
        <p
          className="hero-sub"
          data-anim
          style={{ "--d": "550ms" } as CSSProperties}
        >
          <span>
            dokky mounts Google Drive, OneDrive, S3, your NAS and 50+ more as
            native drives, so every app opens them like local folders.
          </span>{" "}
          <span>
            Add a drive once and it is ready to mount on every computer you sign
            in on.
          </span>{" "}
          <span>
            Your saved sign-ins sync end-to-end encrypted, so the server only
            ever holds sealed copies.
          </span>
        </p>
        <div
          className="hero-cta"
          data-anim
          style={{ "--d": "700ms" } as CSSProperties}
        >
          <Link className="btn" href="/docs">
            <DocsLabel />
            <Arrow />
          </Link>
          <Install />
        </div>
        <HeroDemo />
      </div>
    </section>
  );
}

function Index() {
  return (
    <section aria-label="What dokky does" className="index">
      <RailH />
      <div className="lp-frame">
        <ol>
          {INDEX.map(([name, id, line], i) => (
            <li key={id}>
              <a href={`#${id}`}>
                <span className="lp-label">
                  {String(i + 1).padStart(2, "0")} / {name}
                </span>
                <p>{line}</p>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Drives() {
  return (
    <section className="lp-sec" data-tone="alt" id="drives">
      <RailH />
      <div className="lp-frame">
        <Strip
          facts={[
            ["Services", "50+"],
            ["Shows up at", "~/dokky/<Name>"],
            ["At login", "Mounts by itself"],
          ]}
          label="01 // Drives"
        />
        <div className="sec-head">
          <div>
            <Lines
              className="lp-h2"
              lines={["Every cloud you use, as a folder on your computer."]}
            />
            <p className="lp-prose" data-io data-rise>
              Sync apps copy your files to disk, one vendor at a time. dokky
              mounts each account as a native drive instead. Files stay where
              they live, open on demand, and work in Finder, Explorer and every
              app you already use.
            </p>
          </div>
        </div>
        <DrivesDemo />
        <div className="sec-foot">
          <span className="lp-label">One account, many drives</span>
          <h3 className="lp-h3">
            Point a drive at one folder, or at the whole account.
          </h3>
          <ArrowLink href="/docs#add-drive">Add your first drive</ArrowLink>
        </div>
      </div>
    </section>
  );
}

function Transfers() {
  return (
    <section className="lp-sec" id="transfers">
      <RailH />
      <div className="lp-frame">
        <Strip
          facts={[
            ["Saving", "Lands at once"],
            ["Uploads", "In the background"],
            ["Network drops", "Tries again by itself"],
          ]}
          label="02 // Transfers"
        />
        <div className="sec-head" data-split>
          <div>
            <Lines
              className="lp-h2"
              lines={["Save now. It uploads behind you."]}
            />
            <p className="lp-prose" data-io data-rise>
              A file you save to a drive lands in a local cache at once, then
              uploads in the background while you keep working. The Transfers
              screen shows every file on its way up or down.
            </p>
          </div>
          <Facts
            items={[
              [
                "Cache",
                "Recently used files open instantly. Each drive has its own size limit.",
              ],
              [
                "Streaming",
                "Large files open without downloading the whole thing first.",
              ],
              [
                "Retries",
                "An upload that fails tries again, and one that keeps failing is shown.",
              ],
            ]}
          />
        </div>
        <TransfersDemo />
        <div className="numerals">
          <div
            aria-label="From 3 uploads waiting down to 0"
            className="stripe"
            data-io
            data-rise
            role="img"
          >
            <span className="tick">3</span>
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 40 20"
            >
              <path d="M0 10h38M30 3l8 7-8 7" />
            </svg>
            <Tick from={3} to={0} />
          </div>
          <div>
            <p className="lp-prose">
              A drive never leaves with files still uploading. Unmounting,
              ejecting in Finder or Explorer, removing a drive and signing a
              computer out all wait until the last file is up.
            </p>
            <ArrowLink href="/docs#cache">How the cache works</ArrowLink>
            <p className="note" style={{ marginTop: "1.25rem" }}>
              Erasing a lost or stolen computer does not wait, so it drops what
              has not uploaded yet.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Health() {
  return (
    <section className="lp-sec" data-tone="alt" id="health">
      <RailH />
      <div className="lp-frame">
        <Strip
          facts={[
            ["Checks", "This computer and every drive"],
            ["Repair", "One key"],
            ["From a script", "dokky doctor"],
          ]}
          label="03 // Health"
        />
        <div className="sec-head" data-split>
          <div>
            <Lines
              className="lp-h2"
              lines={["It says what is wrong. Then it fixes it."]}
            />
            <p className="lp-prose" data-io data-rise>
              A mounted drive depends on a background service, a keychain, a
              cache and a network. Health checks each of them and every drive,
              names the problem in plain words, and repairs what it can.
            </p>
          </div>
          <Facts
            items={[
              [
                "Check",
                "Press 5 for Health. Every check shows its state and what it means.",
              ],
              ["Fix", "Press f to repair everything dokky can fix by itself."],
              [
                "Script",
                "dokky doctor prints the same checks, with the exact fix for each.",
              ],
            ]}
          />
        </div>
        <HealthDemo />
        <div className="sec-foot">
          <span className="lp-label">Always there</span>
          <h3 className="lp-h3">
            Drives mount at login and keep working with the app closed.
          </h3>
          <ArrowLink href="/docs#health">Health and fixes</ArrowLink>
        </div>
      </div>
    </section>
  );
}

function Sync() {
  return (
    <section className="lp-sec" id="sync">
      <RailH />
      <div className="lp-frame">
        <h2 className="sr">Sync</h2>
        <Strip
          accent={false}
          facts={[
            ["Server holds", "Sealed copies"],
            ["Master password", "Never sent"],
            ["Sealed", "On your device"],
            ["Cipher", "XChaCha20-Poly1305"],
          ]}
          label="04 // Sync"
        />
        <SyncDemo />
        <div className="split">
          <div>
            <p className="lp-label lp-kicker">Zero knowledge</p>
            <h3 className="lp-h3">
              One password opens your drives on every machine. It never leaves
              them.
            </h3>
            <p className="lp-prose" style={{ marginBottom: "1.75rem" }}>
              dokky seals each saved sign-in on your own computer before it
              syncs. The key that opens them is locked by your master password
              and, separately, by a recovery key. The server stores sealed
              copies it cannot open, so a breach on our side leaks no way into
              your accounts.
            </p>
            <ArrowLink href="/security">How the encryption works</ArrowLink>
          </div>
          <div className="lp-stat" data-io data-rise>
            <div aria-label="0" className="stripe" data-io role="img">
              0
            </div>
            <span className="lp-label">Saved sign-ins the server can read</span>
          </div>
        </div>
        <div className="lp-block">
          <p className="lp-label lp-kicker">The comparison</p>
          <h3 className="lp-h3">
            One app for every cloud. Not one sync app per vendor.
          </h3>
          <p className="lp-prose">
            Every storage vendor ships its own sync app, and each one only knows
            its own cloud. dokky mounts them all in one place, in the open, and
            remembers your setup on every platform you work on.
          </p>
          <Compare />
        </div>
      </div>
    </section>
  );
}

function OpenSource() {
  return (
    <section
      className="lp-sec"
      data-tone="alt"
      style={{ paddingBlock: "clamp(3rem, 5vw, 4rem)" }}
    >
      <RailH />
      <div className="lp-frame">
        <h2 className="sr">Open source</h2>
        <div style={{ marginBottom: "1.75rem" }}>
          <Strip label="Open source" />
        </div>
        <div className="chips">
          <ul>
            {[
              ["Licence", "MIT"],
              ["Written in", "Go"],
              ["Install with", "npm"],
            ].map(([term, value]) => (
              <li className="chip lp-label" key={term}>
                <span>{term}</span>
                <b>{value}</b>
              </li>
            ))}
          </ul>
          <ArrowLink href={REPO}>Read the source</ArrowLink>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Site>
      <Hero />
      <Index />
      <Drives />
      <Transfers />
      <Health />
      <Sync />
      <OpenSource />
      <Slab />
    </Site>
  );
}
