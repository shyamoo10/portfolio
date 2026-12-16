/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CollectionConfig, FieldConfig } from "@/lib/adminSchema";
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_PDF_TYPES,
  DOCUMENT_BUCKET,
  IMAGE_BUCKET,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
} from "@/lib/supabase/config";

type Row = Record<string, unknown>;
type Message = { type: "success" | "error"; text: string } | null;

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function linesOf(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function isNewRow(row: Row): boolean {
  return row.__isNew === true;
}

function cleanLines(value: unknown): string[] {
  return linesOf(value)
    .map((item) => item.trim())
    .filter(Boolean);
}

function FileUploadField({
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

    const allowedTypes: readonly string[] = isImage
      ? ALLOWED_IMAGE_TYPES
      : ALLOWED_PDF_TYPES;
    const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;

    if (!allowedTypes.includes(file.type)) {
      setError(
        isImage
          ? "Only PNG, JPG, WebP or GIF images are allowed."
          : "Only PDF files are allowed.",
      );
      return;
    }
    if (file.size > maxBytes) {
      setError(
        `File is too large. The limit is ${isImage ? "5 MB" : "10 MB"}.`,
      );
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
          <img className="admin-thumb" src={value} alt="Current upload preview" />
        ) : (
          <a href={value} target="_blank" rel="noreferrer noopener">
            Open current PDF
          </a>
        )
      ) : (
        <p className="admin-field-help">No file uploaded yet.</p>
      )}
      <input
        className="admin-file-input"
        type="file"
        accept={
          isImage ? "image/png,image/jpeg,image/webp,image/gif" : "application/pdf,.pdf"
        }
        disabled={busy}
        aria-label={isImage ? "Upload image" : "Upload PDF"}
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <p className="admin-field-help">
        {busy
          ? "Uploading, please wait..."
          : isImage
            ? "PNG, JPG, WebP or GIF. Up to 5 MB."
            : "PDF only. Up to 10 MB."}
      </p>
      {error ? <p className="admin-file-error">{error}</p> : null}
      <input
        className="admin-input"
        type="url"
        value={value}
        placeholder="Or paste a file URL"
        aria-label={isImage ? "Image URL" : "PDF URL"}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function FieldInput({
  field,
  row,
  supabase,
  onChange,
}: {
  field: FieldConfig;
  row: Row;
  supabase: SupabaseClient;
  onChange: (value: unknown) => void;
}) {
  const id = `field-${field.name}-${textOf(row.id)}`;
  const value = row[field.name];

  let control;
  if (field.type === "textarea" || field.type === "lines") {
    const text =
      field.type === "lines" ? linesOf(value).join("\n") : textOf(value);
    control = (
      <textarea
        id={id}
        className={
          field.type === "textarea"
            ? "admin-textarea"
            : "admin-textarea"
        }
        rows={field.type === "lines" ? 4 : 3}
        value={text}
        placeholder={field.placeholder}
        onChange={(event) =>
          onChange(
            field.type === "lines"
              ? event.target.value.split("\n")
              : event.target.value,
          )
        }
      />
    );
  } else if (field.type === "select") {
    const current = textOf(value) || String(field.options?.[0] ?? "");
    control = (
      <select
        id={id}
        className="admin-select"
        value={current}
        onChange={(event) => onChange(event.target.value)}
      >
        {(field.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  } else if (field.type === "image" || field.type === "pdf") {
    control = (
      <FileUploadField
        supabase={supabase}
        kind={field.type}
        folder="projects"
        value={textOf(value)}
        onChange={(url) => onChange(url)}
      />
    );
  } else {
    control = (
      <input
        id={id}
        className="admin-input"
        type={field.type === "url" ? "url" : "text"}
        value={textOf(value)}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <div className={`admin-field${field.full ? " admin-field-full" : ""}`}>
      <label htmlFor={id}>{field.label}</label>
      {control}
      {field.help ? <p className="admin-field-help">{field.help}</p> : null}
    </div>
  );
}

export default function CollectionEditor({
  supabase,
  config,
}: {
  supabase: SupabaseClient;
  config: CollectionConfig;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) {
      setMessage({
        type: "error",
        text: `Could not load ${config.title.toLowerCase()}: ${error.message}`,
      });
    } else {
      setRows(
        (data ?? []).map((item) => ({
          ...(item as Row),
          __isNew: false,
        })),
      );
    }
    setLoading(false);
  }, [config.table, config.title, supabase]);

  useEffect(() => {
    // Loading data from Supabase when the editor opens is a valid effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function updateRow(id: string, patch: Row) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    setMessage(null);
  }

  function addRow() {
    const nextOrder =
      Math.max(0, ...rows.map((row) => Number(row.sort_order) || 0)) + 1;
    const tempId = `new-${Date.now()}-${rows.length}`;
    setRows((prev) => [
      ...prev,
      {
        id: tempId,
        __isNew: true,
        sort_order: nextOrder,
        ...config.defaults,
      },
    ]);
    setMessage(null);
  }

  async function saveRow(row: Row) {
    const id = textOf(row.id);
    for (const field of config.fields) {
      if (field.required && !textOf(row[field.name]).trim()) {
        setMessage({
          type: "error",
          text: `Please fill in the "${field.label}" field.`,
        });
        return;
      }
    }

    const payload: Row = {};
    for (const field of config.fields) {
      payload[field.name] =
        field.type === "lines" ? cleanLines(row[field.name]) : (row[field.name] ?? "");
    }
    payload.sort_order = Number(row.sort_order) || 0;

    setBusyId(id);
    setMessage(null);

    if (isNewRow(row)) {
      const { data, error } = await supabase
        .from(config.table)
        .insert(payload)
        .select()
        .single();
      if (error) {
        setMessage({
          type: "error",
          text: `Could not save: ${error.message}`,
        });
      } else {
        setRows((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...(data as Row), __isNew: false }
              : item,
          ),
        );
        setMessage({ type: "success", text: "Saved. The site is updated." });
      }
    } else {
      const { error } = await supabase
        .from(config.table)
        .update(payload)
        .eq("id", id);
      if (error) {
        setMessage({
          type: "error",
          text: `Could not save: ${error.message}`,
        });
      } else {
        setRows((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, ...payload, __isNew: false }
              : item,
          ),
        );
        setMessage({ type: "success", text: "Saved. The site is updated." });
      }
    }
    setBusyId(null);
  }

  async function deleteRow(row: Row) {
    const id = textOf(row.id);
    if (isNewRow(row)) {
      setRows((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    const label = textOf(row[config.titleField]) || config.itemLabel;
    const confirmed = window.confirm(
      `Delete "${label}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setBusyId(id);
    setMessage(null);
    const { error } = await supabase.from(config.table).delete().eq("id", id);
    if (error) {
      setMessage({ type: "error", text: `Could not delete: ${error.message}` });
    } else {
      setRows((prev) => prev.filter((item) => item.id !== id));
      setMessage({ type: "success", text: "Deleted." });
    }
    setBusyId(null);
  }

  async function moveRow(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const current = rows[index];
    const neighbour = rows[target];
    if (isNewRow(current) || isNewRow(neighbour)) {
      setMessage({
        type: "error",
        text: "Save the new item first, then you can move it.",
      });
      return;
    }

    const currentOrder = Number(current.sort_order) || index + 1;
    const neighbourOrder = Number(neighbour.sort_order) || target + 1;
    let newCurrentOrder: number;
    let newNeighbourOrder: number;
    if (currentOrder === neighbourOrder) {
      const base = Math.min(currentOrder, neighbourOrder);
      newCurrentOrder = direction === -1 ? base - 1 : base + 1;
      newNeighbourOrder = direction === -1 ? base + 1 : base - 1;
    } else {
      newCurrentOrder = neighbourOrder;
      newNeighbourOrder = currentOrder;
    }

    const previous = rows;
    const reordered = rows.map((row) => {
      if (row.id === current.id) return { ...row, sort_order: newCurrentOrder };
      if (row.id === neighbour.id) return { ...row, sort_order: newNeighbourOrder };
      return row;
    });
    reordered.sort(
      (a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0),
    );
    setRows(reordered);
    setMessage(null);

    const [first, second] = await Promise.all([
      supabase
        .from(config.table)
        .update({ sort_order: newCurrentOrder })
        .eq("id", current.id),
      supabase
        .from(config.table)
        .update({ sort_order: newNeighbourOrder })
        .eq("id", neighbour.id),
    ]);

    if (first.error || second.error) {
      setMessage({
        type: "error",
        text: `Could not reorder: ${first.error?.message ?? second.error?.message ?? "unknown error"}`,
      });
      setRows(previous);
    } else {
      setMessage({ type: "success", text: "Order saved." });
    }
  }

  return (
    <div>
      <p className="admin-lead">{config.description}</p>

      <div className="admin-actions" style={{ marginBottom: 14 }}>
        <button type="button" className="admin-btn admin-btn-accent" onClick={addRow}>
          + Add {config.itemLabel}
        </button>
        <button
          type="button"
          className="admin-btn"
          onClick={() => {
            setMessage(null);
            void load();
          }}
        >
          Reload
        </button>
      </div>

      {message ? (
        <p
          className={`admin-msg admin-msg-${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      ) : null}

      {loading ? (
        <p className="admin-empty">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="admin-empty">
          Nothing here yet. Click &quot;Add {config.itemLabel}&quot; to start.
        </p>
      ) : (
        rows.map((row, index) => {
          const id = textOf(row.id);
          const title = textOf(row[config.titleField]).trim();
          const busy = busyId === id;
          return (
            <section key={id} className="admin-card">
              <div className="admin-card-head">
                <h2 className="admin-card-title">
                  {isNewRow(row) ? "New item (not saved yet)" : title || "Untitled"}
                </h2>
                <div className="admin-actions" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn-small"
                    onClick={() => void moveRow(index, -1)}
                    disabled={index === 0 || isNewRow(row)}
                    aria-label={`Move ${title || "item"} up`}
                  >
                    ↑ Up
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-small"
                    onClick={() => void moveRow(index, 1)}
                    disabled={index === rows.length - 1 || isNewRow(row)}
                    aria-label={`Move ${title || "item"} down`}
                  >
                    ↓ Down
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-small"
                    onClick={() => void deleteRow(row)}
                    disabled={busy}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary admin-btn-small"
                    onClick={() => void saveRow(row)}
                    disabled={busy}
                  >
                    {busy ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>

              <div className="admin-grid">
                {config.fields.map((field) => (
                  <FieldInput
                    key={field.name}
                    field={field}
                    row={row}
                    supabase={supabase}
                    onChange={(value) => updateRow(id, { [field.name]: value })}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
