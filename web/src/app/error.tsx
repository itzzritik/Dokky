"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Frame } from "@/components/site/frame";
import { Arrow, Title } from "@/components/site/kit";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest =
    error instanceof Error && "digest" in error ? String(error.digest) : "";
  return (
    <Frame>
      <section className="hero" data-page>
        <div className="lp-frame">
          <div
            className="strip"
            data-anim
            style={{ "--d": "50ms" } as CSSProperties}
          >
            <span className="strip-label">
              {digest ? `Error · Ref ${digest}` : "Error"}
            </span>
          </div>
          <Title lines={["Something", "went wrong."]} />
          <p
            className="hero-sub"
            data-anim
            style={{ "--d": "320ms" } as CSSProperties}
          >
            This page hit an error. Try again or go home.
          </p>
          <div
            className="hero-cta"
            data-anim
            style={{ "--d": "440ms" } as CSSProperties}
          >
            <button className="btn" onClick={retry} type="button">
              Try again
              <Arrow />
            </button>
            <Link className="btn" data-kind="outline" href="/">
              Go home
              <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </Frame>
  );
}
