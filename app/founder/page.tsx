"use client";

import { useCallback, useEffect, useState } from "react";
import ServicesManager from "./services-manager";

type Overview = {
  total_users: number | string;
  active_users: number | string;
  pending_applications: number | string;
  approved_agents: number | string;
  master_agents: number | string;
  sub_agents: number | string;
  merchants: number | string;
};

const cards = [
  { key: "total_users", title: "إجمالي المستخدمين", icon: "👥", color: "blue" },
  { key: "active_users", title: "المستخدمون النشطون", icon: "🟢", color: "green" },
  { key: "pending_applications", title: "طلبات الوكلاء المعلقة", icon: "📋", color: "yellow" },
  { key: "approved_agents", title: "الوكلاء المعتمدون", icon: "🏢", color: "purple" },
  { key: "master_agents", title: "الوكلاء الرئيسيون", icon: "⭐", color: "indigo" },
  { key: "sub_agents", title: "الوكلاء الفرعيون", icon: "🔗", color: "cyan" },
  { key: "merchants", title: "التجار", icon: "🏪", color: "orange" },
] as const;

export default function FounderDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthorized, setUnauthorized] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    setUnauthorized(false);

    try {
      const response = await fetch("/api/founder/overview", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        setUnauthorized(true);
        setOverview(null);
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر تحميل البيانات.");
      }

      setOverview(data.overview as Overview);
      setLastUpdated(new Date().toLocaleString("ar-IQ"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "حدث خطأ أثناء الاتصال بالخادم."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <header className="mb-10 flex flex-col justify-between gap-5 border-b border-slate-800 pb-7 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold tracking-widest text-blue-400">
              ALYASERI PLATFORM
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">
              لوحة تحكم المؤسس
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              الإدارة المركزية ومتابعة أداء المنصة
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="rounded-xl border border-blue-500/40 bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "جارٍ التحديث..." : "↻ تحديث البيانات"}
          </button>
        </header>

        {unauthorized && (
          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-7">
            <h2 className="text-xl font-bold text-amber-300">
              الوصول مقيّد
            </h2>
            <p className="mt-3 leading-7 text-slate-300">
              يجب تسجيل الدخول بحساب المؤسس للوصول إلى إحصائيات المنصة.
            </p>
            <a
              href="/login"
              className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-3 font-bold hover:bg-blue-500"
            >
              الانتقال إلى تسجيل الدخول
            </a>
          </section>
        )}

        {error && (
          <section className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
            <p className="font-bold text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 font-bold hover:bg-red-500"
            >
              إعادة المحاولة
            </button>
          </section>
        )}

        {!unauthorized && !error && (
          <>
            <section className="mb-7">
              <h2 className="text-xl font-bold">نظرة عامة</h2>
              <p className="mt-2 text-sm text-slate-400">
                إحصائيات المستخدمين وشبكة الوكلاء والتجار
              </p>
            </section>

            {loading && !overview ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
                جارٍ تحميل إحصائيات المنصة...
              </div>
            ) : overview ? (
              <>
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {cards.map((card) => (
                    <article
                      key={card.key}
                      className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg transition hover:-translate-y-1 hover:border-blue-500/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{card.icon}</span>
                        <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-400">
                          ALYASERI
                        </span>
                      </div>
                      <p className="mt-6 text-sm text-slate-400">
                        {card.title}
                      </p>
                      <p className="mt-2 text-3xl font-bold tabular-nums">
                        {Number(overview[card.key]).toLocaleString("en-US")}
                      </p>
                    </article>
                  ))}
                </section>

                <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="text-lg font-bold">حالة الاتصال</h2>
                  <p className="mt-3 text-sm text-green-400">
                    ● تم تحميل البيانات بنجاح من الخادم
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    آخر تحديث: {lastUpdated}
                  </p>
                </section>
              </>
            ) : null}
          </>
        )}

        <ServicesManager />

        <footer className="mt-12 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          ALYASERI © {2026} — Founder Control Center
        </footer>
      </div>
    </main>
  );
}


