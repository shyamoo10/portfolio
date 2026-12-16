"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeSettings } from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_PDF_TYPES,
  DOCUMENT_BUCKET,
  IMAGE_BUCKET,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
} from "@/lib/supabase/config";
import { themeToCssVars } from "@/lib/themes";
import type { SiteSettings, ThemeColors } from "@/lib/types";

export type SettingsSection = "intro" | "media" | "site";

type Message = { type: "success" | "error"; text: string } | null;

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "background", label: "Background" },
  { key: "text", label: "Text" },
  { key: "prompt", label: "Prompt" },
  { key: "command", label: "Commands and links" },
  { key: "heading", label: "Headings" },
  { key: "highlight", label: "Highlights" },
];

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function UploadControl({
  supabase,
  kind,
  folder,
  value,
  onChange,
}: {
  supabase: SupabaseClient;
  kind: "image" | "pdf";
  folder: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isImage = kind === "image";

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    const allowed: readonly string[] = isImage
      ? ALLOWED_IMAGE_TYPES
      : ALLOWED_PDF_TYPES;
    const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
    if (!allowed.includes(file.type)) {
      setError(
        isImage
          ? "Only PNG, JPG, WebP or GIF images are allowed."
          : "Only PDF files are allowed.",
      );
      return;
    }
    if (file.size > maxBytes) {
      setError(`File is too large. The limit is ${isImage ? "5 MB" : "10 MB"}.`);
      return;
    }
    setBusy(true);
    const ext =
      file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
      (isImage ? "png" : "pdf");
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const bucket = isImage ? IMAGE_BUCKET : DOCUMENT_BUCKET;
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`);
      setBusy(false);
      return;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onChange(data.publicUrl);
    setBusy(false);
  }

  return (
    <div className="admin-upload">
      {value ? (
        isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="admin-thumb" src={value} alt="Current upload preview" />
        ) : (
          <a href={value} target="_blank" rel="noreferrer noopener">
            Open current PDF
          </a>
        )
      ) : (
        <p className="admin-field-help">Nothing uploaded yet.</p>
      )}
      <input
        className="admin-file-input"
        type="file"
        accept={isImage ? "image/png,image/jpeg,image/webp,image/gif" : "application/pdf,.pdf"}
        disabled={busy}
        aria-label={isImage ? "Upload photo" : "Upload resume PDF"}
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <p className="admin-field-help">
        {busy
          ? "Uploading, please wait..."
          : isImage
            ? "PNG, JPG, WebP or GIF. Up to 5 MB. A square photo works best."
            : "PDF only. Up to 10 MB."}
      </p>
      {error ? <p className="admin-file-error">{error}</p> : null}
      <input
        className="admin-input"
        type="url"
        value={value}
        placeholder="Or paste a file URL"
        aria-label={isImage ? "Photo URL" : "Resume PDF URL"}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default function SettingsEditor({
  supabase,
  section,
}: {
  supabase: SupabaseClient;
  section: SettingsSection;
}) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      setMessage({
        type: "error",
        text: `Could not load settings: ${error.message}`,
      });
      setSettings(DEFAULT_SETTINGS);
    } else {
      setSettings(data ? normalizeSettings(data) : DEFAULT_SETTINGS);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    // Loading data from Supabase when the editor opens is a valid effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function update(patch: Partial<SiteSettings>) {
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
    setMessage(null);
  }

  function updateColor(key: keyof ThemeColors, value: string) {
    setSettings((prev) =>
      prev ? { ...prev, colors: { ...prev.colors, [key]: value } } : prev,
    );
    setMessage(null);
  }

  async function save() {
    if (!settings) return;
    if (section === "site") {
      for (const field of COLOR_FIELDS) {
        if (!HEX_COLOR.test(settings.colors[field.key].trim())) {
          setMessage({
            type: "error",
            text: `The "${field.label}" color must be a hex value like #1a1b26.`,
          });
          return;
        }
      }
    }
    setSaving(true);
    setMessage(null);
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      ...settings,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      setMessage({ type: "error", text: `Could not save: ${error.message}` });
    } else {
      setMessage({
        type: "success",
        text: "Saved. Open the site to see the change. No deploy needed.",
      });
    }
    setSaving(false);
  }

  if (loading || !settings) {
    return <p className="admin-empty">Loading...</p>;
  }

  const title =
    section === "intro"
      ? "Intro & About"
      : section === "media"
        ? "Photo & Resume"
        : "Site Settings";

  return (
    <div>
      <p className="admin-lead">
        {section === "intro"
          ? "This text appears on the terminal intro, the about command and the Simple View."
          : section === "media"
            ? "Your profile photo and resume PDF. Files are stored in Supabase Storage."
            : "The page title, welcome message and the six theme colors."}
      </p>

      {message ? (
        <p
          className={`admin-msg admin-msg-${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      ) : null}

      <section className="admin-card">
        <div className="admin-card-head">
          <h2 className="admin-card-title">{title}</h2>
          <a
            className="admin-btn admin-btn-small"
            href="/"
            target="_blank"
            rel="noreferrer noopener"
          >
            Preview site
          </a>
          <a
            className="admin-btn admin-btn-small"
            href="/simple"
            target="_blank"
            rel="noreferrer noopener"
          >
            Preview Simple View
          </a>
        </div>

        {section === "intro" ? (
          <div className="admin-grid">
            <div className="admin-field">
              <label htmlFor="set-name">Name</label>
              <input
                id="set-name"
                className="admin-input"
                type="text"
                value={settings.name}
                onChange={(event) => update({ name: event.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="set-role">Role</label>
              <input
                id="set-role"
                className="admin-input"
                type="text"
                value={settings.role}
                onChange={(event) => update({ role: event.target.value })}
              />
            </div>
            <div className="admin-field admin-field-full">
              <label htmlFor="set-welcome">Welcome message</label>
              <textarea
                id="set-welcome"
                className="admin-textarea"
                rows={2}
                value={settings.welcome_message}
                onChange={(event) =>
                  update({ welcome_message: event.target.value })
                }
              />
              <p className="admin-field-help">
                Shown under the intro on the terminal home page.
              </p>
            </div>
            <div className="admin-field admin-field-full">
              <label htmlFor="set-intro">Intro sentence</label>
              <textarea
                id="set-intro"
                className="admin-textarea"
                rows={2}
                value={settings.intro_text}
                onChange={(event) => update({ intro_text: event.target.value })}
              />
              <p className="admin-field-help">
                Shown as: Name | Role. Intro sentence
              </p>
            </div>
            <div className="admin-field admin-field-full">
              <label htmlFor="set-about">About me</label>
              <textarea
                id="set-about"
                className="admin-textarea admin-textarea-tall"
                value={settings.about_text}
                onChange={(event) => update({ about_text: event.target.value })}
              />
              <p className="admin-field-help">
                Leave one empty line between paragraphs.
              </p>
            </div>
            <div className="admin-field">
              <label htmlFor="set-location">Location</label>
              <input
                id="set-location"
                className="admin-input"
                type="text"
                value={settings.location}
                onChange={(event) => update({ location: event.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="set-availability">Availability</label>
              <input
                id="set-availability"
                className="admin-input"
                type="text"
                value={settings.availability}
                onChange={(event) => update({ availability: event.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="set-email">Public email</label>
              <input
                id="set-email"
                className="admin-input"
                type="email"
                value={settings.email}
                onChange={(event) => update({ email: event.target.value })}
              />
            </div>
          </div>
        ) : null}

        {section === "media" ? (
          <div className="admin-grid">
            <div className="admin-field admin-field-full">
              <label htmlFor="set-photo">Profile photo</label>
              <UploadControl
                supabase={supabase}
                kind="image"
                folder="profile"
                value={settings.photo_url}
                onChange={(url) => update({ photo_url: url })}
              />
            </div>
            <div className="admin-field admin-field-full">
              <label htmlFor="set-resume">Resume PDF</label>
              <UploadControl
                supabase={supabase}
                kind="pdf"
                folder="resume"
                value={settings.resume_url}
                onChange={(url) => update({ resume_url: url })}
              />
            </div>
          </div>
        ) : null}

        {section === "site" ? (
          <div className="admin-grid">
            <div className="admin-field admin-field-full">
              <label htmlFor="set-title">Site title</label>
              <input
                id="set-title"
                className="admin-input"
                type="text"
                value={settings.site_title}
                onChange={(event) => update({ site_title: event.target.value })}
              />
            </div>
            <div className="admin-field admin-field-full">
              <label htmlFor="set-welcome-2">Welcome message</label>
              <textarea
                id="set-welcome-2"
                className="admin-textarea"
                rows={2}
                value={settings.welcome_message}
                onChange={(event) =>
                  update({ welcome_message: event.target.value })
                }
              />
            </div>
            {COLOR_FIELDS.map((field) => (
              <div className="admin-field" key={field.key}>
                <label htmlFor={`color-${field.key}`}>{field.label}</label>
                <div className="admin-color-row">
                  <input
                    type="color"
                    value={
                      HEX_COLOR.test(settings.colors[field.key]) &&
                      settings.colors[field.key].length === 7
                        ? settings.colors[field.key]
                        : "#1a1b26"
                    }
                    aria-label={`Pick ${field.label} color`}
                    onChange={(event) =>
                      updateColor(field.key, event.target.value)
                    }
                  />
                  <input
                    id={`color-${field.key}`}
                    className="admin-input"
                    type="text"
                    value={settings.colors[field.key]}
                    placeholder="#1a1b26"
                    onChange={(event) =>
                      updateColor(field.key, event.target.value)
                    }
                  />
                </div>
              </div>
            ))}
            <div className="admin-field-full">
              <div
                className="admin-color-preview"
                style={themeToCssVars(settings.colors)}
                aria-label="Color preview"
              >
                <p style={{ margin: 0 }}>
                  <span style={{ color: "var(--term-prompt)" }}>
                    shyam@portfolio:~$
                  </span>{" "}
                  <span style={{ color: "var(--term-command)" }}>projects</span>
                </p>
                <p style={{ margin: "4px 0 0", color: "var(--term-heading)" }}>
                  Heading color
                </p>
                <p style={{ margin: "2px 0 0", color: "var(--term-highlight)" }}>
                  Highlight color
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="admin-actions" style={{ marginTop: 8 }}>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => void save()}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            className="admin-btn"
            onClick={() => {
              setMessage(null);
              void load();
            }}
            disabled={saving}
          >
            Undo unsaved changes
          </button>
        </div>
      </section>
    </div>
  );
}
