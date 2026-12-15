"use client";

import Link from "next/link";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import CollectionEditor from "@/components/admin/CollectionEditor";
import SettingsEditor, {
  type SettingsSection,
} from "@/components/admin/SettingsEditor";
import { COLLECTIONS } from "@/lib/adminSchema";
import { ADMIN_EMAIL, isSupabaseConfigured } from "@/lib/supabase/config";
import { getBrowserClient } from "@/lib/supabase/client";

type TabKey =
  | SettingsSection
  | (typeof COLLECTIONS)[number]["key"];

const TABS: { key: TabKey; label: string }[] = [
  { key: "intro", label: "Intro & About" },
  { key: "media", label: "Photo & Resume" },
  ...COLLECTIONS.map((collection) => ({
    key: collection.key as TabKey,
    label: collection.title,
  })),
  { key: "site", label: "Site Settings" },
];

const SETTINGS_SECTIONS: TabKey[] = ["intro", "media", "site"];

function SetupNotice() {
  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <div className="admin-login">
          <h1>Admin setup needed</h1>
          <p>
            The admin panel needs Supabase settings before it can work. The
            public site still works with placeholder content.
          </p>
          <ol className="admin-steps">
            <li>Create a free project at supabase.com.</li>
            <li>
              Open the SQL editor and run the file{" "}
              <span className="admin-code" style={{ display: "inline", padding: "2px 6px" }}>
                supabase/schema.sql
              </span>{" "}
              from this repo.
            </li>
            <li>
              Create your admin user in Authentication → Users with your email{" "}
              <strong>{ADMIN_EMAIL}</strong> and a strong password.
            </li>
            <li>
              Copy your Project URL and anon key from Project Settings → API
              into these environment variables:
              <span className="admin-code">
                {"NEXT_PUBLIC_SUPABASE_URL=...\nNEXT_PUBLIC_SUPABASE_ANON_KEY=..."}
              </span>
              Add them in <code>.env.local</code> for local use and in Vercel
              project settings for the live site. Then restart the server.
            </li>
          </ol>
          <p style={{ marginTop: 16 }}>
            Full steps are in the README.
          </p>
        </div>
      </div>
    </div>
  );
}

function LoginScreen({ supabase }: { supabase: SupabaseClient }) {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      const text = signInError.message.toLowerCase();
      if (text.includes("invalid login")) {
        setError("Wrong email or password. Please try again.");
      } else if (text.includes("email not confirmed")) {
        setError(
          "This email is not confirmed yet. Confirm it in Supabase, or create the user with Auto Confirm turned on.",
        );
      } else {
        setError(`Could not sign in: ${signInError.message}`);
      }
    }
    setBusy(false);
  }

  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <form className="admin-login" onSubmit={submit}>
          <h1>Admin login</h1>
          <p>Only the site owner can sign in and change content.</p>

          {error ? (
            <p className="admin-msg admin-msg-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="admin-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              className="admin-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="admin-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={busy}
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>
            <Link className="admin-btn" href="/">
              Back to site
            </Link>
          </div>
          <p className="admin-field-help" style={{ marginTop: 14 }}>
            Forgot your password? Reset it in your Supabase dashboard under
            Authentication → Users.
          </p>
        </form>
      </div>
    </div>
  );
}

function AdminWorkspace({
  supabase,
  session,
}: {
  supabase: SupabaseClient;
  session: Session;
}) {
  const [tab, setTab] = useState<TabKey>("intro");

  const collection = COLLECTIONS.find((item) => item.key === tab);

  return (
    <div className="admin-root">
      <header className="admin-header">
        <div className="admin-brand">
          <span>shyam@portfolio:~$</span> admin
        </div>
        <div className="admin-header-spacer" />
        <span className="admin-user">{session.user.email}</span>
        <Link
          className="admin-btn admin-btn-small"
          href="/"
          target="_blank"
          rel="noreferrer noopener"
        >
          Preview site
        </Link>
        <button
          type="button"
          className="admin-btn admin-btn-small"
          onClick={() => void supabase.auth.signOut()}
        >
          Sign out
        </button>
      </header>

      <div className="admin-tabs" role="tablist" aria-label="Content sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className="admin-tab"
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="admin-main">
        <p className="admin-lead">
          Changes go live right away. No deploy needed. Save each card you
          change, then open Preview to check the site.
        </p>
        {SETTINGS_SECTIONS.includes(tab) ? (
          <SettingsEditor
            key={tab}
            supabase={supabase}
            section={tab as SettingsSection}
          />
        ) : collection ? (
          <CollectionEditor key={collection.key} supabase={supabase} config={collection} />
        ) : null}
      </main>
    </div>
  );
}

function AdminGate({ supabase }: { supabase: SupabaseClient }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [wrongAccount, setWrongAccount] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setWrongAccount(Boolean(data.session));
      }
    });
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setWrongAccount(
          Boolean(nextSession) &&
            nextSession?.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase(),
        );
      },
    );
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [supabase]);

  if (session === undefined) {
    return (
      <div className="admin-root">
        <div className="admin-login-wrap">
          <p className="admin-empty">Checking login...</p>
        </div>
      </div>
    );
  }

  if (session && wrongAccount) {
    return (
      <div className="admin-root">
        <div className="admin-login-wrap">
          <div className="admin-login">
            <h1>Not allowed</h1>
            <p>
              This account ({session.user.email}) is not the site owner. Only{" "}
              {ADMIN_EMAIL} can open the admin panel.
            </p>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign out and try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return <LoginScreen supabase={supabase} />;

  return <AdminWorkspace supabase={supabase} session={session} />;
}

export default function AdminPanel() {
  const supabase = useMemo(
    () => (isSupabaseConfigured ? getBrowserClient() : null),
    [],
  );

  if (!isSupabaseConfigured || !supabase) return <SetupNotice />;
  return <AdminGate supabase={supabase} />;
}
