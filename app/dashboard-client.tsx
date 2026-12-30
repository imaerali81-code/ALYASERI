"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const services = [
  { icon: "◈", title: "المحفظة الرقمية", en: "Digital Wallet", desc: "إدارة رصيدك وحركاتك الرقمية", color: "from-blue-500 to-cyan-400", glow: "shadow-blue-200" },
  { icon: "▣", title: "البطاقات الرقمية", en: "Digital Cards", desc: "خدمات البطاقات الإلكترونية", color: "from-violet-600 to-fuchsia-400", glow: "shadow-violet-200" },
  { icon: "🎮", title: "الألعاب والشحن", en: "Gaming", desc: "عالم الألعاب والخدمات الترفيهية", color: "from-orange-500 to-amber-400", glow: "shadow-orange-200" },
  { icon: "◉", title: "الاتصالات والإنترنت", en: "Telecom", desc: "خدمات الاتصالات والإنترنت", color: "from-emerald-500 to-teal-400", glow: "shadow-emerald-200" },
  { icon: "▤", title: "الفواتير والمدفوعات", en: "Bills & Payments", desc: "إدارة الخدمات والفواتير", color: "from-pink-500 to-rose-400", glow: "shadow-pink-200" },
  { icon: "✦", title: "الخدمات الرقمية", en: "Digital Services", desc: "خدمات رقمية متنوعة في مكان واحد", color: "from-indigo-500 to-blue-400", glow: "shadow-indigo-200" },
];

const navigation = [
  { id: "home", label: "الرئيسية", icon: "⌂" },
  { id: "services", label: "جميع الخدمات", icon: "▦" },
  { id: "wallet", label: "محفظتي", icon: "◈" },
  { id: "orders", label: "طلباتي", icon: "▤" },
  { id: "notifications", label: "الإشعارات", icon: "♧" },
  { id: "settings", label: "الإعدادات", icon: "⚙" },
];

export default function Home({ user }: { user: { id: string; fullName: string; phone: string; role: string; isActive: boolean } }) {
  const router = useRouter();
  const [active, setActive] = useState("home");
  const [language, setLanguage] = useState("ar");
  const [liveServices, setLiveServices] = useState<Array<{
    id: number;
    name: string;
    description: string | null;
    price: number | string;
  }>>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [orders, setOrders] = useState<Array<{
    id: number;
    service_id: number;
    service_name: string;
    amount: number | string;
    status: string;
    created_at: string;
  }>>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [submittingServiceId, setSubmittingServiceId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadLiveServices() {
      try {
        const response = await fetch("/api/services", { cache: "no-store" });
        const data = await response.json();

        if (active && response.ok && data.success) {
          setLiveServices(data.services);
        }
      } catch (error) {
        console.error("Loading customer services failed:", error);
      } finally {
        if (active) setServicesLoading(false);
      }
    }

    void loadLiveServices();
    return () => { active = false; };
  }, []);
  async function loadOrders() {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر تحميل الطلبات.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      console.error("Loading orders failed:", error);
      setOrdersError("تعذر تحميل الطلبات. حاول تحديث الصفحة.");
    } finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    if (active === "orders") {
      void loadOrders();
    }
  }, [active]);

  const [menuOpen, setMenuOpen] = useState(false);
  const ar = language === "ar";

  async function createOrder(serviceId: number) {
    if (submittingServiceId !== null) return;

    setSubmittingServiceId(serviceId);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر إرسال الطلب.");
      }

      alert(ar ? "تم تسجيل طلبك بنجاح، وهو قيد المراجعة." : "Your request was submitted and is under review.");
      await loadOrders();
      setActive("orders");
    } catch (error) {
      const message = error instanceof Error ? error.message : "تعذر إرسال الطلب.";
      alert(message);
    } finally {
      setSubmittingServiceId(null);
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch {
      alert(ar ? "تعذر تسجيل الخروج، حاول مرة أخرى." : "Logout failed. Please try again.");
    }
  }

  const titles: Record<string, string> = {
    home: ar ? "الرئيسية" : "Overview",
    services: ar ? "جميع الخدمات" : "All Services",
    wallet: ar ? "محفظتي الرقمية" : "My Wallet",
    orders: ar ? "طلباتي" : "My Orders",
    notifications: ar ? "الإشعارات" : "Notifications",
    settings: ar ? "الإعدادات" : "Settings",
  };

  function changePage(id: string) {
    setActive(id);
    setMenuOpen(false);
  }

  return (
    <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#F3F5FB] text-[#17213D]">
      <div className="flex min-h-screen">
        {menuOpen && (
          <button
            aria-label="إغلاق القائمة"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-[#08142D]/60 lg:hidden"
          />
        )}

        <aside className={`fixed inset-y-0 z-50 flex w-[270px] flex-col overflow-y-auto bg-[#101A35] text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${ar ? "right-0" : "left-0"} ${menuOpen ? "translate-x-0" : ar ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          <div className="relative overflow-hidden border-b border-white/10 px-7 pb-7 pt-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#48C9FF] via-[#2878F0] to-[#735BFF] text-3xl font-black shadow-lg shadow-blue-500/30">A</div>
              <div>
                <div className="text-2xl font-black tracking-[0.12em]">ALYASERI</div>
                <div className="mt-1 text-[9px] font-bold tracking-[0.3em] text-cyan-300">YOUR DIGITAL WORLD</div>
              </div>
            </div>
            <div className="relative mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <div className="text-[10px] font-bold text-blue-200">DIGITAL SERVICES PLATFORM</div>
              <div className="mt-2 text-sm font-bold">{ar ? "عالمك الرقمي يبدأ هنا" : "Your digital world starts here"}</div>
            </div>
          </div>

          <div className="px-5 pt-7">
            <div className="mb-3 px-3 text-[10px] font-bold tracking-widest text-slate-500">{ar ? "القائمة الرئيسية" : "MAIN MENU"}</div>
            <nav className="space-y-2">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => changePage(item.id)}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-bold transition-all ${active === item.id ? "bg-gradient-to-r from-[#2677F5] to-[#6558E9] text-white shadow-lg shadow-blue-900/40" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xl">{item.icon}</span>
                  {ar ? item.label : ({
                    home: "Overview",
                    services: "All Services",
                    wallet: "My Wallet",
                    orders: "My Orders",
                    notifications: "Notifications",
                    settings: "Settings",
                  } as Record<string, string>)[item.id]}
                  {item.id === "notifications" && <span className="mr-auto rounded-full bg-rose-500 px-2 py-0.5 text-[9px]">0</span>}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#243E75] to-[#18284D] p-4">
              <div className="text-2xl">✦</div>
              <div className="mt-3 text-sm font-black">{ar ? "من العراق إلى العالم" : "From Iraq to the world"}</div>
              <p className="mt-2 text-[11px] leading-6 text-blue-100/70">{ar ? "منصة رقمية بطموح عالمي وتجربة سهلة للجميع." : "A global vision with a simple digital experience."}</p>
            </div>
            <div className="mt-5 text-center text-[9px] text-slate-500">ALYASERI © 2026</div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E8ECF5] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button onClick={() => setMenuOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4FC] text-xl text-[#1D4ED8] lg:hidden">☰</button>
              <div>
                <div className="text-[10px] font-bold text-slate-400">{ar ? "منصة الياسري الرقمية" : "ALYASERI DIGITAL PLATFORM"}</div>
                <h1 className="mt-1 text-lg font-black">{titles[active]}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={() => setLanguage(ar ? "en" : "ar")} className="rounded-xl border border-[#E6EAF2] px-3 py-2 text-xs font-black text-[#294B91] transition hover:bg-blue-50">{ar ? "EN" : "عربي"}</button>
              <button onClick={() => changePage("notifications")} className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F5FB] text-lg">♧<span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" /></button>
              <div className="hidden items-center gap-3 border-r border-slate-100 pr-4 sm:flex">
                <div className="text-left">
                  <div className="text-xs font-black">{user.fullName}</div>
                  <div className="mt-1 text-[9px] text-slate-400">{user.phone}</div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 font-black text-white">A</div>
              </div>
              <button onClick={() => void logout()} className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100">{ar ? "تسجيل الخروج" : "Logout"}</button>
            </div>
          </header>

          <div className="mx-auto max-w-[1600px] space-y-8 p-4 sm:p-7 lg:p-10">
            {active === "home" && (
              <>
                <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101D40] via-[#1746A2] to-[#347FF0] p-7 text-white shadow-2xl shadow-blue-200/70 sm:p-10 lg:p-12">
                  <div className="absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />
                  <div className="absolute -bottom-32 right-1/3 -z-10 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl" />
                  <div className="absolute left-10 top-10 hidden h-40 w-40 rounded-full border border-white/10 sm:block" />
                  <div className="absolute left-20 top-20 hidden h-20 w-20 rounded-full border border-white/10 sm:block" />
                  <div className="relative max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-wider text-cyan-100">
                      <span className="h-2 w-2 rounded-full bg-emerald-300" />
                      ALYASERI DIGITAL SERVICES
                    </div>
                    <h2 className="mt-7 text-3xl font-black leading-tight sm:text-5xl">{ar ? <>عالمك الرقمي،<br /><span className="bg-gradient-to-l from-cyan-200 to-white bg-clip-text text-transparent">بكل تفاصيله هنا.</span></> : <>Your digital world,<br /><span className="text-cyan-200">all in one place.</span></>}</h2>
                    <p className="mt-5 max-w-xl text-sm leading-8 text-blue-100 sm:text-base">{ar ? "اكتشف تجربة رقمية تجمع الخدمات والاحتياجات اليومية في منصة واحدة، بتصميم عصري وتجربة سهلة." : "Discover a digital experience bringing services and everyday needs together in one modern platform."}</p>
                    <button onClick={() => changePage("services")} className="mt-8 rounded-xl bg-white px-6 py-3.5 text-xs font-black text-[#1746A2] shadow-xl transition hover:-translate-y-1 hover:shadow-2xl">{ar ? "اكتشف الخدمات ←" : "Explore Services →"}</button>
                  </div>
                  <div className="absolute bottom-8 left-10 hidden h-28 w-28 items-center justify-center rounded-[30px] border border-white/20 bg-white/10 text-6xl text-white/80 backdrop-blur-md lg:flex">✦</div>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: ar ? "رصيد المحفظة التجريبي" : "Demo Wallet Balance", value: "0", unit: "IQD", icon: "◈", color: "from-blue-500 to-cyan-400" },
                    { label: ar ? "إجمالي الطلبات" : "Total Orders", value: "0", unit: "", icon: "▤", color: "from-violet-500 to-fuchsia-400" },
                    { label: ar ? "أقسام الخدمات" : "Service Categories", value: "6", unit: "", icon: "▦", color: "from-emerald-500 to-teal-400" },
                    { label: ar ? "حالة المنصة" : "Platform Status", value: ar ? "تجريبية" : "Demo", unit: "", icon: "✦", color: "from-orange-400 to-amber-300" },
                  ].map((stat) => (
                    <div key={stat.label} className="group rounded-2xl border border-[#E8ECF5] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100/60">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">{stat.label}</span>
                        <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-xl text-white shadow-lg`}>{stat.icon}</span>
                      </div>
                      <div className="mt-5 text-2xl font-black">{stat.value} <span className="text-xs text-slate-400">{stat.unit}</span></div>
                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100"><div className={`h-full w-1/3 rounded-full bg-gradient-to-r ${stat.color}`} /></div>
                    </div>
                  ))}
                </section>

                <section>
                  <div className="mb-5 flex items-end justify-between">
                    <div>
                      <div className="text-[10px] font-black tracking-[0.2em] text-blue-600">DISCOVER ALYASERI</div>
                      <h2 className="mt-2 text-xl font-black">{ar ? "اكتشف عالم الخدمات" : "Explore Our Services"}</h2>
                      <p className="mt-1 text-xs text-slate-400">{ar ? "كل ما تحتاجه من خدمات رقمية في مكان واحد" : "Everything digital, together in one place"}</p>
                    </div>
                    <button onClick={() => changePage("services")} className="text-xs font-black text-blue-700 hover:underline">{ar ? "عرض الكل ←" : "View All →"}</button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {services.map((service) => (
                      <button key={service.title} onClick={() => changePage("services")} className="group relative overflow-hidden rounded-2xl border border-[#E8ECF5] bg-white p-5 text-start shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                        <div className={`absolute -left-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${service.color} opacity-[0.07] blur-2xl transition group-hover:opacity-20`} />
                        <div className="relative flex items-center justify-between">
                          <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${service.color} text-2xl text-white shadow-lg ${service.glow}`}>{service.icon}</span>
                          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-black text-amber-700">{ar ? "قريباً" : "COMING SOON"}</span>
                        </div>
                        <h3 className="relative mt-5 font-black">{ar ? service.title : service.en}</h3>
                        <p className="relative mt-2 text-xs leading-6 text-slate-400">{ar ? service.desc : service.en}</p>
                        <div className="relative mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-black text-blue-700">
                          <span>{ar ? "استكشف القسم" : "Explore"}</span><span className="text-lg transition group-hover:-translate-x-1">←</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-2">
                  <div className="rounded-2xl border border-[#E8ECF5] bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between"><h2 className="font-black">{ar ? "آخر الطلبات" : "Recent Orders"}</h2><button onClick={() => changePage("orders")} className="text-xs font-bold text-blue-700">{ar ? "عرض الكل" : "View All"}</button></div>
                    <div className="mt-6 rounded-xl bg-[#F6F8FC] px-4 py-9 text-center"><div className="text-3xl text-slate-300">▤</div><p className="mt-3 text-sm font-bold text-slate-500">{ar ? "لا توجد طلبات حالياً" : "No orders yet"}</p><p className="mt-1 text-xs text-slate-400">{ar ? "ستظهر طلباتك هنا عند توفر الخدمات" : "Your orders will appear here"}</p></div>
                  </div>
                  <div className="rounded-2xl border border-[#E8ECF5] bg-white p-6 shadow-sm">
                    <h2 className="font-black">{ar ? "مرحباً بك في ALYASERI" : "Welcome to ALYASERI"}</h2>
                    <div className="mt-5 overflow-hidden rounded-xl bg-gradient-to-br from-[#EAF2FF] to-[#F4F0FF] p-5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl text-blue-700 shadow-sm">✦</div>
                      <p className="mt-4 text-sm font-black text-[#183D85]">{ar ? "طموح عراقي، بمعايير عالمية" : "Iraqi ambition, global standards"}</p>
                      <p className="mt-2 text-xs leading-7 text-[#52698F]">{ar ? "نعمل على بناء تجربة رقمية متكاملة. بعض الأقسام معروضة حالياً للتجربة، وسيتم تفعيل الخدمات بعد اكتمال التطوير والاختبار." : "We are building a complete digital experience. Some sections are currently previews while development continues."}</p>
                    </div>
                  </div>
                </section>
              </>
            )}

            {active === "services" && (
              <section>
                <div className="rounded-2xl bg-gradient-to-l from-[#172D65] to-[#347FF0] p-7 text-white">
                  <div className="text-xs font-bold text-blue-100">ALYASERI SERVICES</div>
                  <h2 className="mt-3 text-2xl font-black">{ar ? "كل الخدمات في مكان واحد" : "All services in one place"}</h2>
                  <p className="mt-2 text-sm text-blue-100">{ar ? "اختر القسم الذي تريد استكشافه." : "Choose a category to explore."}</p>
                </div>
                <section className="mt-7">
                  <h3 className="mb-4 text-lg font-black">{ar ? "الخدمات المفعّلة" : "Active Services"}</h3>
                  {servicesLoading ? (
                    <p className="rounded-xl bg-white p-6 text-center text-sm text-slate-400">{ar ? "جارٍ تحميل الخدمات..." : "Loading services..."}</p>
                  ) : liveServices.length === 0 ? (
                    <p className="rounded-xl border border-slate-100 bg-white p-6 text-center text-sm text-slate-500">
                      {ar ? "لا توجد خدمات مفعّلة حالياً." : "No active services currently."}
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {liveServices.map((service) => (
                        <article key={service.id} className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xl text-white">✦</div>
                          <h3 className="mt-4 font-black text-slate-800">{service.name}</h3>
                          <p className="mt-2 text-xs leading-6 text-slate-500">{service.description || (ar ? "خدمة متاحة على المنصة" : "Available platform service")}</p>
                          <div className="mt-4 border-t border-slate-100 pt-4 text-sm font-black text-blue-700">
                            {Number(service.price).toLocaleString("en-US")} IQD
                          </div>
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="rounded-full bg-emerald-50 px-3 py-2 text-[10px] font-bold text-emerald-700">
                              {ar ? "متاحة" : "Available"}
                            </span>
                            <button
                              type="button"
                              onClick={() => void createOrder(service.id)}
                              disabled={submittingServiceId !== null}
                              className="rounded-xl bg-blue-700 px-5 py-3 text-xs font-black text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {submittingServiceId === service.id
                                ? (ar ? "جارٍ الإرسال..." : "Submitting...")
                                : (ar ? "اطلب الخدمة" : "Request Service")}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
                <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {services.map((service) => (
                    <div key={service.title} className="rounded-2xl border border-[#E8ECF5] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${service.color} text-2xl text-white shadow-lg`}>{service.icon}</div>
                      <h3 className="mt-5 font-black">{ar ? service.title : service.en}</h3>
                      <p className="mt-2 text-xs leading-6 text-slate-400">{ar ? service.desc : service.en}</p>
                      <span className="mt-5 inline-block rounded-full bg-amber-50 px-3 py-2 text-[10px] font-black text-amber-700">{ar ? "قيد التطوير" : "In Development"}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {active === "wallet" && (
              <section className="max-w-3xl">
                <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101D40] via-[#1746A2] to-[#347FF0] p-8 text-white shadow-xl">
                  <div className="text-sm text-blue-100">{ar ? "الرصيد التجريبي" : "Demo Balance"}</div>
                  <div className="mt-5 text-5xl font-black">0 <span className="text-base">IQD</span></div>
                  <div className="mt-8 border-t border-white/20 pt-4 text-xs text-blue-100">{ar ? "هذه محفظة عرض فقط وليست محفظة مالية فعلية." : "Preview only. This is not a real financial wallet."}</div>
                </div>
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800">{ar ? "الإيداع والسحب والتحويل غير مفعّلة. لن يتم تفعيل الخدمات المالية قبل استكمال المتطلبات القانونية والربط بمزودي دفع معتمدين." : "Deposits, withdrawals and transfers are disabled pending legal approvals and authorized payment integrations."}</div>
              </section>
            )}

            {active === "orders" && (
              <section className="rounded-2xl border border-[#E8ECF5] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black">{ar ? "طلباتي" : "My Orders"}</h2>
                    <p className="mt-2 text-xs text-slate-500">{ar ? "تابع طلبات الخدمات وحالة كل طلب." : "Track your service requests and their status."}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadOrders()}
                    disabled={ordersLoading}
                    className="rounded-xl border border-blue-100 px-4 py-2 text-xs font-bold text-blue-700 disabled:opacity-50"
                  >
                    {ordersLoading ? (ar ? "جارٍ التحديث..." : "Loading...") : (ar ? "تحديث الطلبات ↻" : "Refresh ↻")}
                  </button>
                </div>

                {ordersLoading ? (
                  <div className="py-16 text-center text-sm text-slate-400">{ar ? "جارٍ تحميل طلباتك..." : "Loading your orders..."}</div>
                ) : ordersError ? (
                  <div className="mt-6 rounded-xl bg-red-50 p-5 text-center text-sm text-red-700">
                    {ar ? ordersError : "Could not load your orders. Please refresh."}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="text-5xl text-slate-200">▤</div>
                    <p className="mt-4 font-bold text-slate-500">{ar ? "لا توجد طلبات حتى الآن" : "No orders yet"}</p>
                    <p className="mt-2 text-xs text-slate-400">{ar ? "تصفح الخدمات المفعّلة واطلب الخدمة التي تحتاجها." : "Explore active services and request one."}</p>
                    <button
                      type="button"
                      onClick={() => changePage("services")}
                      className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-xs font-black text-white"
                    >
                      {ar ? "استعراض الخدمات" : "Browse Services"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    {orders.map((order) => (
                      <article key={order.id} className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-black text-slate-800">{order.service_name}</h3>
                            <p className="mt-2 text-xs text-slate-400">
                              {ar ? "رقم الطلب" : "Order"} #{order.id}
                            </p>
                          </div>
                          <span className={
                            order.status === "approved"
                              ? "rounded-full bg-emerald-100 px-3 py-2 text-[10px] font-bold text-emerald-700"
                              : order.status === "rejected"
                                ? "rounded-full bg-red-100 px-3 py-2 text-[10px] font-bold text-red-700"
                                : "rounded-full bg-amber-100 px-3 py-2 text-[10px] font-bold text-amber-700"
                          }>
                            {order.status === "approved"
                              ? (ar ? "مقبول" : "Approved")
                              : order.status === "rejected"
                                ? (ar ? "مرفوض" : "Rejected")
                                : (ar ? "قيد المراجعة" : "Pending")}
                          </span>
                        </div>
                        <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-500">
                          <span>{ar ? "القيمة المسجلة" : "Listed amount"}: {Number(order.amount).toLocaleString("en-US")} IQD</span>
                          <span>{new Date(order.created_at).toLocaleDateString(ar ? "ar-IQ" : "en-GB")}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {active === "notifications" && (
              <section className="rounded-2xl border border-[#E8ECF5] bg-white p-8 shadow-sm">
                <h2 className="text-2xl font-black">{ar ? "الإشعارات" : "Notifications"}</h2>
                <div className="py-16 text-center text-sm text-slate-400">{ar ? "لا توجد إشعارات جديدة." : "No new notifications."}</div>
              </section>
            )}

            {active === "settings" && (
              <section className="max-w-2xl rounded-2xl border border-[#E8ECF5] bg-white p-7 shadow-sm">
                <h2 className="text-2xl font-black">{ar ? "الإعدادات" : "Settings"}</h2>
                <div className="mt-7 flex items-center justify-between border-b border-slate-100 py-5">
                  <div><div className="font-bold">{ar ? "لغة المنصة" : "Platform Language"}</div><div className="mt-1 text-xs text-slate-400">{ar ? "العربية والإنجليزية" : "Arabic and English"}</div></div>
                  <button onClick={() => setLanguage(ar ? "en" : "ar")} className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">{ar ? "English" : "العربية"}</button>
                </div>
                <div className="py-5"><div className="font-bold">{ar ? "حالة المنصة" : "Platform Status"}</div><div className="mt-2 text-xs text-emerald-600">{ar ? "نسخة تجريبية قيد التطوير" : "Demo version in development"}</div></div>
              </section>
            )}

            <footer className="border-t border-[#E4E9F2] py-7 text-center">
              <div className="text-lg font-black tracking-[0.2em] text-[#1746B8]">ALYASERI</div>
              <div className="mt-1 text-[9px] font-bold tracking-[0.3em] text-slate-400">YOUR DIGITAL WORLD</div>
              <div className="mt-3 text-[10px] text-slate-400">{ar ? "الإعداد والتطوير: المهندس حسين عدنان" : "Prepared & Developed by: Hussein Adnan"}</div>
              <div className="mt-2 text-[9px] text-slate-300">© 2026 ALYASERI. All rights reserved.</div>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}







