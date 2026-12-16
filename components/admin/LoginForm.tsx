"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getBrowserClient } from "@/lib/supabase/client";

const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 60;
const MIN_PASSWORD_LENGTH = 12;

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

export default function LoginForm() {
  const router = useRouter();
  const supabase = useMemo(
    () => (isSupabaseConfigured ? getBrowserClient() : null),
    [],
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (reason === "not_allowed") {
      // Reading the URL result once after mount is a valid effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("Not allowed. This account cannot open the admin area.");
      if (supabase) {
        void Promise.resolve(supabase.auth.signOut()).catch(() => undefined);
      }
    } else if (reason === "timeout") {
      setError("You were signed out after 30 minutes of inactivity.");
    }
  }, [supabase]);

  useEffect(() => {
    if (!lockedUntil) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  if (!isSupabaseConfigured || !supabase) return <SetupNotice />;

  const lockRemaining = lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");

    const currentTime = Date.now();
    setNow(currentTime);
    if (lockedUntil > currentTime) {
      const seconds = Math.ceil((lockedUntil - currentTime) / 1000);
      setError(`Too many attempts. Try again in ${seconds} seconds.`);
      return;
    }
    if (!email.trim() || !password) {
      setError("Wrong email or password.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    const client = supabase;
    if (!client) return;
    setBusy(true);
    const { data, error: signInError } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data.session) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCK_SECONDS * 1000);
        setNow(Date.now());
        setAttempts(0);
        setError(`Too many attempts. Try again in ${LOCK_SECONDS} seconds.`);
      } else {
        setError("Wrong email or password. Please try again.");
      }
      setBusy(false);
      return;
    }

    const userId = data.session.user.id;
    const { data: adminRow } = await client
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (!adminRow) {
      await client.auth.signOut();
      setPassword("");
      setBusy(false);
      setError("Not allowed. This account cannot open the admin area.");
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <form className="admin-login" onSubmit={submit} noValidate>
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
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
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
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={200}
            />
          </div>
          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={busy || lockRemaining > 0}
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>
            <Link className="admin-btn" href="/">
              Back to site
            </Link>
          </div>
          <p className="admin-field-help" style={{ marginTop: 14 }}>
            Use at least {MIN_PASSWORD_LENGTH} characters. After 5 wrong tries,
            sign-in pauses for {LOCK_SECONDS} seconds.
          </p>
        </form>
      </div>
    </div>
  );
}
