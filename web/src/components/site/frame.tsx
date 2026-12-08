import type { ReactNode } from "react";
import { Anchors } from "./anchors";
import { fonts } from "./fonts";
import { Footer } from "./footer";
import { Glitch } from "./glitch";
import { Header } from "./header";
import { RailsV } from "./kit";
import { MotionRoot } from "./motion";
import { Session } from "./session";
import "./site.css";

// The frame every public page shares. `bare` drops the header, rails and footer for full-bleed pages like sign-in.
// It reads nothing from the server, so the error page, which renders in the browser, can use it as it is.
export function Frame({
  bare,
  children,
  signedIn = false,
}: {
  bare?: boolean;
  children: ReactNode;
  signedIn?: boolean;
}) {
  return (
    <Session signedIn={signedIn}>
      <div className={`lp ${fonts}`}>
        <MotionRoot />
        <Anchors />
        <Glitch />
        {bare ? (
          children
        ) : (
          <>
            <div aria-hidden="true" className="lp-rails">
              <RailsV />
            </div>
            <Header />
            <main>{children}</main>
            <Footer />
          </>
        )}
      </div>
    </Session>
  );
}
