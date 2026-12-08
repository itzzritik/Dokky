import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { auth } from "@/auth";
import { system } from "@/components/shell/devices/labels";
import { AuthSplit } from "@/components/site/auth";
import { GitHubMark, Problem, Submit } from "@/components/site/auth-card";
import { Arrow } from "@/components/site/kit";
import { Site } from "@/components/site/shell";
import { pendingLogin } from "@/lib/device-auth";
import { USER_CODE } from "@/lib/schemas";
import { approve, deny, signInToApprove } from "./actions";

export const metadata: Metadata = { title: "Approve a dokky login" };

function Screen({
  children,
  label,
  sub,
  title,
}: {
  children: ReactNode;
  label: string;
  sub: string;
  title: string;
}) {
  return (
    <Site bare>
      <AuthSplit label={label} sub={sub} title={title}>
        {children}
      </AuthSplit>
    </Site>
  );
}

function Leave({ href, label }: { href: string; label: string }) {
  return (
    <div className="auth-actions">
      <Link className="auth-btn" href={href}>
        {label}
        <Arrow />
      </Link>
    </div>
  );
}

const RESULTS: Record<string, ReactNode> = {
  approved: (
    <Screen
      label="Device approved"
      sub="dokky picks up from here and brings your drives to this computer."
      title="Your terminal is signed in."
    >
      <p className="auth-sub">
        You can close this tab and go back to your terminal.
      </p>
      <Leave href="/dashboard" label="Open dashboard" />
    </Screen>
  ),
  denied: (
    <Screen
      label="Login denied"
      sub="Nothing was added to your account."
      title="Login denied."
    >
      <p className="auth-sub">
        That device was turned away. If it was you, sign in from dokky again.
      </p>
      <Leave href="/dashboard" label="Open dashboard" />
    </Screen>
  ),
  invalid: (
    <Screen
      label="Code not valid"
      sub="Nothing was added to your account."
      title="That code is not valid."
    >
      <p className="auth-sub">Your terminal was not signed in.</p>
      <Problem
        detail="Sign in from dokky again to get a fresh code."
        title="The code is invalid, expired or already used."
      />
      <Leave href="/" label="Go home" />
    </Screen>
  ),
};

function Code({ code }: { code: string }) {
  return (
    <div className="auth-field">
      <span className="auth-micro" id="auth-code-label">
        Code from your terminal
      </span>
      <output
        aria-labelledby="auth-code-label"
        className="auth-value"
        data-code
      >
        {code}
      </output>
    </div>
  );
}

export default async function ApprovePage({
  searchParams,
}: PageProps<"/cli/approve">) {
  const { code, done } = await searchParams;
  if (typeof done === "string" && Object.hasOwn(RESULTS, done)) {
    return RESULTS[done];
  }
  const userCode = typeof code === "string" ? code.trim().toUpperCase() : "";
  if (!USER_CODE.test(userCode)) {
    return RESULTS.invalid;
  }

  const session = await auth();
  if (!session?.user) {
    return (
      <Screen
        label="Sign in to approve"
        sub="A device is asking to join your account. Sign in to decide."
        title="Approve this login."
      >
        <p className="auth-sub">
          Your terminal is waiting. Check the code, then sign in.
        </p>
        <div className="auth-form">
          <Code code={userCode} />
          <span className="auth-field-hint">
            Continue only if this matches the code dokky shows in your terminal.
          </span>
        </div>
        <div className="auth-actions">
          <Submit action={signInToApprove} code={userCode}>
            <GitHubMark />
            Continue with GitHub
          </Submit>
        </div>
      </Screen>
    );
  }

  const login = await pendingLogin(userCode, new Date());
  if (!login) {
    return RESULTS.invalid;
  }

  return (
    <Screen
      label="Approve login"
      sub="Approving gives this device your drives, once it has your master password."
      title="Approve this login."
    >
      <p className="auth-sub">A device wants to join your account.</p>
      <div className="auth-form">
        <Code code={login.userCode} />
        <dl className="auth-facts">
          <dt>Device</dt>
          <dd>{login.deviceName}</dd>
          <dt>System</dt>
          <dd>{system(login)}</dd>
        </dl>
        <span className="auth-field-hint">
          Didn't just sign in from dokky? Deny.
        </span>
      </div>
      <div className="auth-actions">
        <Submit action={approve} code={userCode}>
          Approve
        </Submit>
        <Submit action={deny} code={userCode} kind="outline">
          Deny
        </Submit>
      </div>
    </Screen>
  );
}
