"use client";

import dynamic from "next/dynamic";

/**
 * Loads the admin panel as its own browser bundle. Public pages never import
 * this file, so visitors do not download admin text or admin forms.
 */
const AdminPanel = dynamic(() => import("./AdminPanel"), {
  ssr: false,
  loading: () => (
    <div className="admin-root">
      <div className="admin-login-wrap">
        <p className="admin-empty">Loading...</p>
      </div>
    </div>
  ),
});

export default function AdminLoader() {
  return <AdminPanel />;
}
