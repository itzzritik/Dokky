import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { REPO } from "@/components/site/data";
import { DocsLabel } from "@/components/site/header";
import { Arrow, ArrowLink, RailH, Strip, Title } from "@/components/site/kit";
import { Lines } from "@/components/site/motion";
import { Site } from "@/components/site/shell";
import { Slab } from "@/components/site/slab";
import "@/components/site/pages.css";

export const metadata: Metadata = {
  title: "dokky security: how your saved sign-ins are encrypted",
  description:
    "How dokky seals your saved sign-ins on your own device, what it encrypts with, what the sync server stores, and what an attacker gets in each scenario.",
};

const CHAIN = [
  [
    "Derive",
    "Your password becomes a key",
    "Argon2id turns your master password and a random salt into a key. It is slow and memory-hungry on purpose, so guessing is expensive.",
    "The salt and cost settings",
  ],
  [
    "Stretch",
    "That key is stretched",
    "HKDF-SHA256 derives a second key from it, labelled for one job: unwrapping. This is the only key that ever touches the wrapped account key.",
    "Nothing",
  ],
  [
    "Unwrap",
    "The account key is unwrapped",
    "The stretched key opens your account key: 32 random bytes, stored wrapped. Changing your password rewraps this one key.",
    "The wrapped account key",
  ],
  [
    "Open",
    "The account key opens your sign-ins",
    "XChaCha20-Poly1305 opens each saved sign-in on your computer, where the drive that needs it is mounted.",
    "The sealed sign-ins",
  ],
];

const SPECS = [
  [
    "Cipher",
    "XChaCha20-Poly1305",
    "Authenticated encryption with a fresh random 24-byte nonce for every seal.",
  ],
  [
    "Key derivation",
    "Argon2id",
    "3 passes over 64 MiB of memory on 4 lanes, with a 32-byte salt.",
  ],
  [
    "Key stretch",
    "HKDF-SHA256",
    "Gives the password, the recovery key and the device key each a wrapping key of their own.",
  ],
  [
    "Recovery key",
    "160 random bits",
    "Shown once as DK1 and groups of letters and numbers, with a checksum that catches typos.",
  ],
  [
    "Device key",
    "System keychain",
    "Opens the account key at startup, so drives mount at login without a prompt.",
  ],
  [
    "Bound to its place",
    "Associated data",
    "Every sealed value is tied to the drive and field it belongs to, so one can't be swapped for another.",
  ],
];

const THREATS = [
  [
    "Someone copies your disk",
    "They get the dokky files, where the account key is wrapped and your sign-ins are sealed. The device key that opens them at startup lives in your system keychain, not in those files. Without it, opening them means guessing your master password, and every guess costs a full Argon2id run over 64 MiB of memory. The local cache holds ordinary copies of recently used files, so keep your system's disk encryption on for those.",
  ],
  [
    "Our server is breached",
    "The attacker gets what we store: sealed sign-ins, a wrapped key, the Argon2id settings and the names of your accounts and drives. That is the same guessing problem as a copied disk. The server never checks your master password, so there is no password database to steal.",
  ],
  [
    "Someone reads your network",
    "Sync only ever sends sealed sign-ins and wrapped keys. Neither is useful without your master password, which is never sent anywhere. Your files travel straight between your computer and your storage, never through our server.",
  ],
  [
    "A computer is lost or stolen",
    "Remove it from the dashboard and tick Lost or stolen. It erases its dokky data the moment it comes online. Until then its drives still open at startup, by design, so your system login and disk encryption are what stand in front of them.",
  ],
  [
    "A program running as you",
    "This is the limit of any mounted drive. While a drive is mounted, software running under your account can read and write its files, the same as any folder. Changing your dokky setup is different: that needs the app unlocked.",
  ],
  [
    "You forget your master password",
    "Your recovery key opens the same account key and lets you set a new password. Lose both and there is no reset. Nobody else can derive your key, which is the whole point.",
  ],
];

const SERVER = [
  "Sealed sign-ins",
  "Wrapped account key",
  "Salt and Argon2id settings",
  "Names of accounts, drives and devices",
  "Your name and email",
];
const LOCAL = [
  "Master password",
  "Recovery key",
  "Unwrapped account key",
  "Sign-ins in plaintext",
  "Your files",
];

export default function SecurityPage() {
  return (
    <Site>
      <section className="hero" data-page>
        <div className="lp-frame">
          <div
            className="strip"
            data-anim
            style={{ "--d": "50ms" } as CSSProperties}
          >
            <span className="strip-label">Security</span>
          </div>
          <Title
            lines={[
              "Your sign-ins are sealed",
              "before they leave",
              "your machine.",
            ]}
          />
          <p
            className="hero-sub"
            data-anim
            style={{ "--d": "320ms" } as CSSProperties}
          >
            dokky seals every saved sign-in on your own device, with a key only
            your master password or recovery key can unlock. The server stores
            sealed copies it has no way to open. This page shows how that works,
            and where the limits are.
          </p>
          <div
            className="hero-cta"
            data-anim
            style={{ "--d": "440ms" } as CSSProperties}
          >
            <Link className="btn" href="/docs">
              <DocsLabel />
              <Arrow />
            </Link>
            <a className="btn" data-kind="outline" href={REPO}>
              Read the source
              <Arrow />
            </a>
          </div>
        </div>
      </section>

      <section className="lp-sec" data-tone="alt" id="key-hierarchy">
        <RailH />
        <div className="lp-frame">
          <Strip
            facts={[
              ["Runs on", "Your device"],
              ["Password", "Never sent"],
              ["Password change", "Rewraps one key"],
            ]}
            label="01 // Key hierarchy"
          />
          <div className="sec-head">
            <div>
              <Lines
                className="lp-h2"
                lines={["One password. Four steps to your sign-ins."]}
              />
              <p className="lp-prose" data-io data-rise>
                Your master password never encrypts a sign-in directly. It
                unlocks a chain of keys, and every step of that chain runs on
                your machine. Below each step is the most the server ever holds
                for it.
              </p>
            </div>
          </div>
          <ol className="chain" data-io data-rise>
            {CHAIN.map(([label, title, text, server], i) => (
              <li key={label}>
                <span className="lp-label">
                  <i>{String(i + 1).padStart(2, "0")}</i>
                  {label}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <dl>
                  <dt>Server holds</dt>
                  <dd>{server}</dd>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-sec" id="primitives">
        <RailH />
        <div className="lp-frame">
          <Strip
            facts={[
              ["Symmetric", "XChaCha20-Poly1305"],
              ["Password hashing", "Argon2id"],
              ["Ways in", "Password, recovery key, this device"],
            ]}
            label="02 // Primitives"
          />
          <div className="sec-head">
            <div>
              <Lines
                className="lp-h2"
                lines={["Standard cryptography, used the boring way."]}
              />
              <p className="lp-prose" data-io data-rise>
                Nothing here is home-made. These are the exact primitives and
                settings in the code that ships.
              </p>
            </div>
          </div>
          <ul className="specs" data-io data-rise>
            {SPECS.map(([label, value, text]) => (
              <li key={label}>
                <span className="lp-label">{label}</span>
                <b>{value}</b>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-sec" data-tone="alt" id="threat-model">
        <RailH />
        <div className="lp-frame">
          <Strip
            accent={false}
            facts={[
              ["Server holds", "Sealed copies"],
              ["Sign-ins readable by us", "0"],
            ]}
            label="03 // Threat model"
          />
          <div className="sec-head">
            <div>
              <Lines
                className="lp-h2"
                lines={["What an attacker actually gets."]}
              />
              <p className="lp-prose" data-io data-rise>
                Six situations, answered plainly. That includes the ones where
                dokky can't help you.
              </p>
            </div>
          </div>
          <div className="threats">
            <div className="acc">
              {THREATS.map(([title, text], i) => (
                <details key={title} name="threat" open={i === 0}>
                  <summary>
                    {title}
                    <i aria-hidden="true" />
                  </summary>
                  <p>{text}</p>
                </details>
              ))}
            </div>
            <div className="ledger">
              <div aria-hidden="true" className="ledger-bar">
                <i />
                <i />
                <i />
                <span>who holds what</span>
              </div>
              <section>
                <h3>Stored on the server</h3>
                <ul>
                  {SERVER.map((item) => (
                    <li key={item}>
                      <span>{item}</span>
                      <span>stored</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section data-local>
                <h3>Never reaches the server</h3>
                <ul>
                  {LOCAL.map((item) => (
                    <li key={item}>
                      <span>{item}</span>
                      <span>never sent</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
          <div className="sec-foot">
            <span className="lp-label">Open source</span>
            <h3 className="lp-h3">
              Don't take our word for it. The vault code is public.
            </h3>
            <ArrowLink href={`${REPO}/tree/main/cli/internal/vault`}>
              Read the vault code
            </ArrowLink>
          </div>
        </div>
      </section>
      <Slab />
    </Site>
  );
}
