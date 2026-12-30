"use client";

import { useCallback, useEffect, useState } from "react";

type Service = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  is_active: boolean;
};

const emptyForm = {
  name: "",
  description: "",
  price: "0",
  is_active: true,
};

export default function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/founder/services", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر تحميل الخدمات.");
      }

      setServices(data.services as Service[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  function startEdit(service: Service) {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description || "",
      price: String(service.price),
      is_active: service.is_active,
    });
    setMessage("");
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        editingId === null
          ? "/api/founder/services"
          : `/api/founder/services/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
          }),
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر حفظ الخدمة.");
      }

      setMessage(editingId === null ? "تمت إضافة الخدمة." : "تم تحديث الخدمة.");
      resetForm();
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">إدارة الخدمات</h2>
          <p className="mt-2 text-sm text-slate-400">
            إضافة الخدمات وتعديل أسعارها وحالة ظهورها للمستخدمين
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadServices()}
          disabled={loading}
          className="rounded-xl border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
        >
          تحديث القائمة
        </button>
      </div>

      <form onSubmit={saveService} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm text-slate-300">اسم الخدمة</label>
          <input
            required
            maxLength={150}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="مثال: خدمة رقمية"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">السعر</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm text-slate-300">وصف الخدمة</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="اكتب وصفاً مختصراً للخدمة"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
          الخدمة مفعّلة
        </label>

        <div className="flex flex-wrap gap-3 md:justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "جارٍ الحفظ..." : editingId === null ? "إضافة الخدمة" : "حفظ التعديلات"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm"
            >
              إلغاء التعديل
            </button>
          )}
        </div>
      </form>

      {message && <p className="mt-4 text-sm text-green-400">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-7">
        <h3 className="mb-4 font-bold">الخدمات المسجلة</h3>

        {loading ? (
          <p className="py-6 text-center text-sm text-slate-400">جارٍ تحميل الخدمات...</p>
        ) : services.length === 0 ? (
          <p className="rounded-xl bg-slate-950 p-6 text-center text-sm text-slate-400">
            لا توجد خدمات مسجلة حالياً. أضف أول خدمة من النموذج أعلاه.
          </p>
        ) : (
          <div className="space-y-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="min-w-0">
                  <h4 className="font-bold">{service.name}</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    {service.description || "لا يوجد وصف"}
                  </p>
                  <p className="mt-2 text-sm font-bold text-blue-300">
                    {Number(service.price).toLocaleString("en-US")} IQD
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs ${service.is_active ? "bg-green-500/10 text-green-400" : "bg-amber-500/10 text-amber-300"}`}>
                    {service.is_active ? "مفعّلة" : "متوقفة"}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(service)}
                    className="rounded-lg border border-blue-500/40 px-4 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500/10"
                  >
                    تعديل
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
