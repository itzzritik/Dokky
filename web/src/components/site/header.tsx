"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Logo } from "../logo";
import { INSTALL, NPM, REPO } from "./data";
import { Arrow, RailH, RailsV, Wordmark } from "./kit";
import { useSignedIn } from "./session";
import { ThemeSwitch } from "./theme";

const SECTIONS = [
  ["Drives", "drives"],
  ["Transfers", "transfers"],
  ["Health", "health"],
  ["Sync", "sync"],
];

const PAGES = [
  ["Security", "/security"],
  ["Docs", "/docs"],
];

const GUIDES = [
  ["Install and first run", "/docs#install", "1 command"],
  ["Add your first drive", "/docs#add-drive", "4 steps"],
  ["Use it on every computer", "/docs#devices", "End-to-end encrypted"],
];

const PROJECT = [
  ["Releases", `${REPO}/releases`],
  ["npm package", NPM],
  ["Report an issue", `${REPO}/issues`],
];

// Stagger for the menu's reveal: each call hands out the next delay.
function stagger(start: number, step = 0.045) {
  let at = start - step;
  return () => {
    at += step;
    return { "--d": `${at.toFixed(2)}s` } as CSSProperties;
  };
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const signedIn = useSignedIn();
  const pathname = usePathname();
  const home = pathname === "/";
  const closeButton = useRef<HTMLButtonElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!home) {
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrent(entry.target.id);
          } else {
            setCurrent((id) => (id === entry.target.id ? "" : id));
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const [, id] of SECTIONS) {
      const el = document.getElementById(id);
      if (el) {
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const root = document.documentElement;
    const opener = openButton.current;
    // Hiding the scrollbar hands its width to the page. site.css keeps that much empty, so nothing moves.
    root.style.setProperty(
      "--scroll-gap",
      `${Math.max(0, window.innerWidth - root.clientWidth)}px`
    );
    root.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      root.style.removeProperty("--scroll-gap");
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);
  const account = signedIn
    ? { href: "/dashboard", label: "Dashboard" }
    : { href: "/signin", label: "Log in" };
  const section = (id: string) => (home ? `#${id}` : `/#${id}`);

  const tools = (
    <>
      <Link
        className="btn hide-sm"
        data-kind="outline"
        data-size="sm"
        href={account.href}
        onClick={close}
      >
        {account.label}
      </Link>
      <Link className="btn" data-size="sm" href="/docs" onClick={close}>
        <DocsLabel />
      </Link>
    </>
  );

  const left = stagger(0.48);
  const middle = stagger(0.57);
  const right = stagger(0.66);

  return (
    <>
      <header className="lp-header">
        <RailsV />
        <RailH edge="bottom" />
        <div className="lp-frame">
          <Link className="lp-logo" href="/">
            <Logo />
          </Link>
          <nav aria-label="Main" className="lp-nav">
            {SECTIONS.map(([label, id]) => (
              <Link
                aria-current={home && current === id ? "true" : undefined}
                href={section(id)}
                key={id}
              >
                {label}
              </Link>
            ))}
            {PAGES.map(([label, href]) => (
              <Link
                aria-current={pathname === href ? "page" : undefined}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="lp-actions">
            {tools}
            <a className="icon-btn hide-sm" href={REPO}>
              <span className="sr">dokky on GitHub</span>
              <GitHubMark />
            </a>
            <button
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-label="Open menu"
              className="icon-btn"
              onClick={() => setOpen(true)}
              ref={openButton}
              type="button"
            >
              <span aria-hidden="true" className="menu-glyph">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        aria-label="Site navigation"
        aria-modal="true"
        className="menu"
        data-open={open ? "" : undefined}
        inert={!open}
        role="dialog"
      >
        <div aria-hidden="true" className="menu-rails">
          <span className="menu-band" data-side="left">
            <span className="rail-hatch" />
            <span className="rail-v" />
          </span>
          <span className="menu-band" data-side="right">
            <span className="rail-hatch" />
            <span className="rail-v" />
          </span>
        </div>
        <Wordmark className="menu-mark" gap={0.08} />
        <div className="menu-stage">
          <div className="menu-bar">
            <div className="lp-frame">
              <Link className="lp-logo" href="/" onClick={close}>
                <Logo />
              </Link>
              <div className="lp-actions">
                {tools}
                <button
                  aria-label="Close menu"
                  className="icon-btn"
                  onClick={close}
                  ref={closeButton}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="menu-glyph"
                    data-crossed={open ? "" : undefined}
                  >
                    <span />
                    <span />
                  </span>
                </button>
              </div>
            </div>
          </div>
          <div className="menu-scroll">
            <nav aria-label="Site" className="lp-frame menu-grid">
              <section className="menu-col">
                <div
                  className="menu-head"
                  style={{ "--d": "0.32s" } as CSSProperties}
                >
                  <span className="menu-label">Product</span>
                </div>
                <div className="menu-group">
                  <div className="menu-label menu-sub menu-fade" style={left()}>
                    What it does
                  </div>
                  <ul className="menu-links">
                    {SECTIONS.map(([label, id]) => (
                      <li key={id}>
                        <Link
                          className="menu-link"
                          href={section(id)}
                          onClick={close}
                          style={left()}
                        >
                          <span>{label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="menu-group">
                  <div className="menu-label menu-sub menu-fade" style={left()}>
                    How it holds up
                  </div>
                  <ul className="menu-links">
                    <li>
                      <Link
                        className="menu-link"
                        href="/security"
                        onClick={close}
                        style={left()}
                      >
                        <span>Security model</span>
                      </Link>
                    </li>
                    <li>
                      <a className="menu-link" href={REPO} style={left()}>
                        <span>Source code</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </section>

              <section className="menu-col">
                <div
                  className="menu-head"
                  style={{ "--d": "0.41s" } as CSSProperties}
                >
                  <span className="menu-label">Resources</span>
                </div>
                <Link
                  className="menu-feature menu-fade"
                  href="/docs"
                  onClick={close}
                  style={middle()}
                >
                  <span aria-hidden="true" className="menu-art">
                    <span>
                      <i>$ </i>
                      {INSTALL}
                    </span>
                    <span>
                      <i>$ </i>dokky
                    </span>
                    <span>
                      <b>✓</b> 4 drives mounted
                    </span>
                  </span>
                  <span className="menu-label">
                    Install · Add drives · Reference
                  </span>
                  <span className="menu-feature-title">Documentation</span>
                  <span className="menu-desc">
                    Install dokky, add your drives and keep them running on
                    every computer.
                  </span>
                </Link>
                <div className="menu-label menu-sub menu-fade" style={middle()}>
                  Start here
                </div>
                {GUIDES.map(([title, href, meta]) => (
                  <Link
                    className="menu-entry menu-fade"
                    href={href}
                    key={href}
                    onClick={close}
                    style={middle()}
                  >
                    <span className="menu-entry-title">{title}</span>
                    <span className="menu-label">{meta}</span>
                  </Link>
                ))}
                <Link
                  className="menu-cta menu-fade"
                  href="/docs"
                  onClick={close}
                  style={middle()}
                >
                  Read the docs
                </Link>
              </section>

              <section className="menu-col">
                <div
                  className="menu-head"
                  style={{ "--d": "0.5s" } as CSSProperties}
                >
                  <span className="menu-label">Project</span>
                </div>
                <div className="menu-aside menu-fade" style={right()}>
                  <div className="menu-label menu-sub">Open source</div>
                  <p className="menu-desc">
                    dokky is MIT licensed. Read the code, open an issue or send
                    a patch.
                  </p>
                  <a className="menu-cta" href={REPO}>
                    GitHub
                  </a>
                </div>
                <div className="menu-group" data-compact>
                  <div
                    className="menu-label menu-sub menu-fade"
                    style={right()}
                  >
                    Links
                  </div>
                  <ul className="menu-links">
                    {PROJECT.map(([label, href]) => (
                      <li key={href}>
                        <a className="menu-link" href={href} style={right()}>
                          <span>{label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="menu-account menu-fade" style={right()}>
                  <div>
                    <div className="menu-label menu-sub">Account</div>
                    <div className="btngroup">
                      <Link href={account.href} onClick={close}>
                        {account.label}
                      </Link>
                      <Link href="/docs" onClick={close}>
                        <DocsLabel />
                      </Link>
                    </div>
                  </div>
                  <div>
                    <div aria-hidden="true" className="menu-label menu-sub">
                      Theme
                    </div>
                    <ThemeSwitch />
                  </div>
                </div>
              </section>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}

function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      fill="currentColor"
      height="15"
      viewBox="0 0 24 24"
      width="15"
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

// Label for a button that opens the docs. A signed-in visitor has already started, so it names the page instead,
// and the stylesheet swaps in the short word on small screens.
export function DocsLabel() {
  if (!useSignedIn()) {
    return "Get started";
  }
  return (
    <>
      <span className="docs-long">Documentation</span>
      <span className="docs-short">Docs</span>
    </>
  );
}

// Account entry that follows the session, for the closing call to action.
export function SyncLink() {
  const signedIn = useSignedIn();
  return (
    <Link
      className="btn"
      data-kind="outline"
      href={signedIn ? "/dashboard" : "/signin"}
    >
      {signedIn ? "Open dashboard" : "Start syncing"}
      <Arrow />
    </Link>
  );
}
