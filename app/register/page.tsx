"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    if (form.password !== form.confirmPassword) {
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "تعذر إنشاء الحساب.");
        return;
      }

      setSuccess(true);
      setMessage("تم إنشاء حسابك بنجاح. أهلاً بك في ALYASERI.");
      setForm({
        fullName: "",
        phone: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch {
      setMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-white/10 bg-[#101d35] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10";

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#071225] px-4 py-12 text-white"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#0c1930]/95 shadow-2xl shadow-black/40 md:grid-cols-2">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 p-12 md:flex">
          <div>
            <div className="text-3xl font-black tracking-wider">
              ALYASERI<span className="text-cyan-300">.</span>
            </div>
            <div className="mt-2 text-sm tracking-[0.3em] text-blue-200">
              DIGITAL SERVICES
            </div>
          </div>

          <div>
            <div className="mb-6 text-6xl">✦</div>
            <h1 className="text-4xl font-black leading-tight">
              عالمك الرقمي
              <br />
              يبدأ من هنا
            </h1>
            <p className="mt-5 max-w-sm leading-8 text-blue-100/80">
              منصة واحدة تجمع خدماتك الرقمية في تجربة سهلة، حديثة ومنظمة.
            </p>
          </div>

          <p className="text-xs text-blue-200/70">
            Your Digital World
          </p>
        </section>

        <section className="p-6 sm:p-10 md:p-12">
          <div className="mb-8 md:hidden">
            <div className="text-2xl font-black tracking-wider">
              ALYASERI<span className="text-cyan-400">.</span>
            </div>
            <p className="mt-1 text-xs tracking-widest text-slate-400">
              DIGITAL SERVICES
            </p>
          </div>

          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-cyan-400">
              انضم إلى منصتنا
            </p>
            <h2 className="text-3xl font-black">إنشاء حساب جديد</h2>
            <p className="mt-3 text-sm text-slate-400">
              أدخل بياناتك لإنشاء حسابك في ALYASERI.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                الاسم الكامل
              </label>
              <input
                className={inputStyle}
                placeholder="اكتب اسمك الكامل"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                minLength={3}
                maxLength={150}
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                رقم الهاتف
              </label>
              <input
                className={inputStyle}
                placeholder="07XXXXXXXXX"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                minLength={7}
                maxLength={30}
                autoComplete="tel"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                البريد الإلكتروني
                <span className="mr-2 text-xs text-slate-500">(اختياري)</span>
              </label>
              <input
                className={inputStyle}
                placeholder="name@example.com"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                maxLength={255}
                autoComplete="email"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                كلمة المرور
              </label>
              <input
                className={inputStyle}
                placeholder="10 أحرف على الأقل"
                type="password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                تأكيد كلمة المرور
              </label>
              <input
                className={inputStyle}
                placeholder="أعد كتابة كلمة المرور"
                type="password"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </div>

            {message && (
              <div
                role="status"
                className={`rounded-xl border p-3 text-sm ${
                  success
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-l from-cyan-500 to-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "جارٍ إنشاء الحساب..." : "إنشاء حساب"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-400">
            لديك حساب بالفعل؟{" "}
            <Link
              href="/login"
              className="font-bold text-cyan-400 hover:text-cyan-300"
            >
              تسجيل الدخول
            </Link>
          </p>

          <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-slate-500">
            ALYASERI — Your Digital World
          </div>
        </section>
      </div>
    </main>
  );
}
