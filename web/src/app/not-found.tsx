import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow, Title } from "@/components/site/kit";
import { Site } from "@/components/site/shell";

export const metadata: Metadata = { title: "Page not found | dokky" };

export default function NotFound() {
  return (
    <Site>
      <section className="hero" data-page>
        <div className="lp-frame">
          <div
            className="strip"
            data-anim
            style={{ "--d": "50ms" } as CSSProperties}
          >
            <span className="strip-label">404</span>
          </div>
          <Title lines={["Nothing is", "mounted here."]} />
          <p
            className="hero-sub"
            data-anim
            style={{ "--d": "320ms" } as CSSProperties}
          >
            This page doesn't exist or has moved.
          </p>
          <div
            className="hero-cta"
            data-anim
            style={{ "--d": "440ms" } as CSSProperties}
          >
            <Link className="btn" href="/">
              Go home
              <Arrow />
            </Link>
            <Link className="btn" data-kind="outline" href="/docs">
              Read the docs
              <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </Site>
  );
}
