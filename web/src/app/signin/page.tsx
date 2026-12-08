import type { Metadata } from "next";
import { cookies } from "next/headers";
import { signInAgain } from "@/app/actions";
import { AuthSplit } from "@/components/site/auth";
import { GitHubMark, Problem, Submit } from "@/components/site/auth-card";
import { Site } from "@/components/site/shell";

export const metadata: Metadata = {
  title: "Sign in to dokky",
  description:
    "Sign in to bring your drives to every computer you use. Your saved sign-ins are sealed before they leave your machine.",
};

const REASONS: Record<string, string> = {
  AccessDenied: "GitHub didn't allow the sign-in.",
  Configuration: "Sign-in isn't working on our side. Try again soon.",
  OAuthAccountNotLinked: "That email is already linked to another sign-in.",
};

// Auth.js keeps where the sign-in was headed in this cookie
async function returnTo(): Promise<string> {
  const jar = await cookies();
  const raw = (
    jar.get("__Secure-authjs.callback-url") ?? jar.get("authjs.callback-url")
  )?.value;
  if (!raw) {
    return "/dashboard";
  }
  const url = URL.parse(raw, "http://local");
  return url ? url.pathname + url.search : "/dashboard";
}

export default async function SignInPage({
  searchParams,
}: PageProps<"/signin">) {
  const { error } = await searchParams;
  const failed = typeof error === "string" && error !== "";
  const action = signInAgain.bind(null, await returnTo());
  return (
    <Site bare>
      <AuthSplit
        label={failed ? "Sign-in failed" : "Sign in"}
        sub="One account brings your drives to every computer you use. The server never sees your sign-ins or your master password."
        title={failed ? "Sign-in didn't finish." : "Sign in to dokky."}
      >
        <p className="auth-sub">
          {failed
            ? "Nothing was changed on your account. You can try again."
            : "Use your GitHub account to continue. Your saved sign-ins are sealed before they leave your machine."}
        </p>
        {failed ? (
          <Problem title={REASONS[error] ?? "GitHub sign-in didn't finish."} />
        ) : null}
        <div className="auth-actions">
          <Submit action={action}>
            <GitHubMark />
            {failed ? "Try again" : "Continue with GitHub"}
          </Submit>
        </div>
      </AuthSplit>
    </Site>
  );
}
