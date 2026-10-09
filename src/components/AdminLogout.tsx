"use client";

export default function AdminLogout() {
  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.reload();
    }
  }
  return (
    <button type="button" onClick={logout} className="btn-ghost rounded-xl px-5 py-2 text-sm">
      Log out of admin
    </button>
  );
}
