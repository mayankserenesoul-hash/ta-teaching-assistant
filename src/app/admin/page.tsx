import AdminContent from "@/components/AdminContent";
import AdminFlags from "@/components/AdminFlags";
import AdminLogin from "@/components/AdminLogin";
import AdminLogout from "@/components/AdminLogout";
import AdminLogs from "@/components/AdminLogs";
import AdminUsers from "@/components/AdminUsers";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { adminConfigured, isAdmin } from "@/lib/admin/auth";
import { aiStatus, loadStats } from "@/lib/admin/stats";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin — TA",
  robots: { index: false, follow: false },
};

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass rounded-2xl p-4 text-center">
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}

export default async function AdminPage() {
  let body: React.ReactNode;

  if (!adminConfigured()) {
    body = (
      <div className="glass mx-auto max-w-xl rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-white">Admin is locked</h2>
        <p className="mt-3 text-slate-300">
          No admin password is set on this server, so nobody can log in. To turn the admin area on, add a line
          like this to your <code>.env.local</code> file (use your own long password, at least 12 characters), then restart the app:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-black/40 p-3 text-sm text-cyan-200">ADMIN_PASSWORD=your-own-long-password</pre>
      </div>
    );
  } else if (!(await isAdmin())) {
    body = <AdminLogin />;
  } else {
    const stats = await loadStats();
    const ai = aiStatus();
    body = (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-slate-400">Logged in as admin. The session ends after 2 hours.</p>
          <AdminLogout />
        </div>

        {stats.database !== "ok" && (
          <p role="alert" className="rounded-2xl border border-amber-300/40 bg-amber-300/10 px-4 py-3 text-amber-100">
            {stats.database === "missing"
              ? "No database is connected, so there are no accounts to manage."
              : "The database didn't answer. Check that you ran the 11a database step."}
          </p>
        )}

        <section aria-label="Overview" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Students" value={stats.users} />
          <Stat label="New in 7 days" value={stats.newUsers7d} />
          <Stat label="Hidden" value={stats.hiddenUsers} />
          <Stat label="Activities (24h)" value={stats.activities24h} />
          <Stat label="XP earned (24h)" value={stats.xp24h} />
          <Stat label="Total XP" value={stats.totalXp} />
        </section>

        <section className="glass rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">System status</h2>
          <ul className="mt-4 space-y-2 text-slate-300">
            <li>Database: <strong className="text-white">{stats.database === "ok" ? "connected" : stats.database === "missing" ? "not set up" : "error"}</strong></li>
            <li>AI provider: <strong className="text-white">{ai.provider}</strong> (model {ai.model})</li>
            <li>AI key: <strong className={ai.keySet ? "text-emerald-300" : "text-rose-300"}>{ai.keySet ? "set" : "missing"}</strong> <span className="text-xs text-slate-500">(the key itself is never shown)</span></li>
          </ul>
        </section>

        <AdminFlags />
        <AdminUsers />
        <AdminLogs />
        <AdminContent />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-5xl px-6 py-14">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          <span className="text-gradient">Admin</span>
        </h1>
        <div className="mt-8">{body}</div>
      </main>
      <Footer />
    </>
  );
}
