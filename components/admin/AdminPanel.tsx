"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import CollectionEditor from "@/components/admin/CollectionEditor";
import SettingsEditor, {
  type SettingsSection,
} from "@/components/admin/SettingsEditor";
import { COLLECTIONS } from "@/lib/adminSchema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getBrowserClient } from "@/lib/supabase/client";

type TabKey = SettingsSection | (typeof COLLECTIONS)[number]["key"];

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
const INACTIVITY_MS = 30 * 60 * 1000;

function SetupNotice() {
  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <div className="admin-login">
          <h1>Admin setup needed</h1>
          <p>
            The admin area needs Supabase settings before it can work. The
            public site still works.
          </p>
          <ol className="admin-steps">
            <li>Open the project on supabase.com and run supabase/schema.sql in the SQL Editor.</li>
            <li>Create your admin user in Authentication, then add its user id to the admins table.</li>
            <li>
              Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to Vercel and to
              .env.local. Then restart or redeploy.
            </li>
          </ol>
          <p style={{ marginTop: 16 }}>Full steps are in the README.</p>
        </div>
      </div>
    </div>
  );
}

function MfaChallenge({
  supabase,
  factorId,
  onVerified,
}: {
  supabase: SupabaseClient;
  factorId: string;
  onVerified: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const clean = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setBusy(true);
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: clean,
    });
    setBusy(false);
    if (verifyError) {
      setError("That code did not work. Try again.");
      return;
    }
    onVerified();
  }

  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <form className="admin-login" onSubmit={submit} noValidate>
          <h1>Two-factor check</h1>
          <p>Enter the 6-digit code from your authenticator app.</p>
          {error ? (
            <p className="admin-msg admin-msg-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="admin-field">
            <label htmlFor="mfa-code">Code</label>
            <input
              id="mfa-code"
              className="admin-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={8}
            />
          </div>
          <div className="admin-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
              {busy ? "Checking..." : "Verify"}
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MfaSetup({ supabase }: { supabase: SupabaseClient }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    const hasVerified = (data?.totp ?? []).some((factor) => factor.status === "verified");
    setEnabled(hasVerified);
  }, [supabase]);

  useEffect(() => {
    // Checking whether two-factor login is on is a valid effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  async function start() {
    setError("");
    setMessage("");
    setBusy(true);
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Portfolio admin",
    });
    setBusy(false);
    if (enrollError || !data) {
      setError("Could not start two-factor setup.");
      return;
    }
    setFactorId(data.id);
    setQr(data.totp.qr_code);
    setSecret(data.totp.secret);
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const clean = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setBusy(true);
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: clean,
    });
    setBusy(false);
    if (verifyError) {
      setError("That code did not work. Try again.");
      return;
    }
    setQr("");
    setSecret("");
    setCode("");
    setMessage("Two-factor login is on.");
    void refresh();
  }

  if (enabled === null) return null;

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <h2 className="admin-card-title">Two-factor login</h2>
      </div>
      {enabled ? (
        <p className="admin-field-help" style={{ marginTop: 0 }}>
          Two-factor login is on for this account.
        </p>
      ) : qr ? (
        <form onSubmit={verify}>
          <p className="admin-field-help" style={{ marginTop: 0 }}>
            Scan this code with an authenticator app, then type the 6-digit code.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qr}
            alt="Two-factor QR code"
            width={200}
            height={200}
            style={{ background: "#fff", borderRadius: 8, padding: 8 }}
          />
          <p className="admin-field-help">
            Or type this secret into the app: <code>{secret}</code>
          </p>
          <div className="admin-field">
            <label htmlFor="mfa-setup-code">6-digit code</label>
            <input
              id="mfa-setup-code"
              className="admin-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={8}
            />
          </div>
          {error ? (
            <p className="admin-msg admin-msg-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="admin-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
              {busy ? "Checking..." : "Turn on two-factor login"}
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={() => {
                setQr("");
                setSecret("");
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="admin-field-help" style={{ marginTop: 0 }}>
            Protect the admin area with a 6-digit code from an authenticator app.
          </p>
          {message ? (
            <p className="admin-msg admin-msg-success" role="status">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="admin-msg admin-msg-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn-accent"
              onClick={() => void start()}
              disabled={busy}
            >
              {busy ? "Starting..." : "Set up two-factor login"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function AdminWorkspace({
  supabase,
  session,
}: {
  supabase: SupabaseClient;
  session: Session;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("intro");
  const collection = COLLECTIONS.find((item) => item.key === tab);

  // Sign out after 30 minutes without activity.
  useEffect(() => {
    let timer = window.setTimeout(() => undefined, 0);
    const signOutNow = () => {
      void supabase.auth.signOut().finally(() => {
        router.replace("/admin/login?error=timeout");
      });
    };
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(signOutNow, INACTIVITY_MS);
    };
    reset();
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "scroll"];
    events.forEach((name) => window.addEventListener(name, reset, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [router, supabase]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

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
          rel="noopener noreferrer"
        >
          Preview site
        </Link>
        <button type="button" className="admin-btn admin-btn-small" onClick={() => void signOut()}>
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
        <MfaSetup supabase={supabase} />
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

type GateState =
  | { kind: "checking" }
  | { kind: "login" }
  | { kind: "denied" }
  | { kind: "mfa"; factorId: string }
  | { kind: "ready"; session: Session };

function AdminGate({ supabase }: { supabase: SupabaseClient }) {
  const router = useRouter();
  const [state, setState] = useState<GateState>({ kind: "checking" });

  const evaluate = useCallback(
    async (session: Session | null) => {
      if (!session) {
        router.replace("/admin/login");
        return;
      }
      const { data: adminRow } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (!adminRow) {
        await supabase.auth.signOut();
        router.replace("/admin/login?error=not_allowed");
        return;
      }
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const factor = (factors?.totp ?? []).find((item) => item.status === "verified");
        if (factor) {
          setState({ kind: "mfa", factorId: factor.id });
          return;
        }
      }
      setState({ kind: "ready", session });
    },
    [router, supabase],
  );

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      void evaluate(data.session);
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        router.replace("/admin/login");
        return;
      }
      if (!active) return;
      if (session && (event === "SIGNED_IN" || event === "TOKEN_REFRESHED")) {
        void evaluate(session);
      }
    });
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [evaluate, router, supabase]);

  if (state.kind === "checking" || state.kind === "login" || state.kind === "denied") {
    return (
      <div className="admin-root">
        <div className="admin-login-wrap">
          <p className="admin-empty">Checking login...</p>
        </div>
      </div>
    );
  }

  if (state.kind === "mfa") {
    return (
      <MfaChallenge
        supabase={supabase}
        factorId={state.factorId}
        onVerified={() => {
          void supabase.auth.getSession().then(({ data }) => {
            if (data.session) setState({ kind: "ready", session: data.session });
          });
        }}
      />
    );
  }

  return <AdminWorkspace supabase={supabase} session={state.session} />;
}

export default function AdminPanel() {
  const supabase = useMemo(
    () => (isSupabaseConfigured ? getBrowserClient() : null),
    [],
  );

  if (!isSupabaseConfigured || !supabase) return <SetupNotice />;
  return <AdminGate supabase={supabase} />;
}
