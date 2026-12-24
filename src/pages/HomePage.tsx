import React, { useMemo, useState } from "react";
import {
  MapPin,
  Clock,
  Truck,
  Store,
  CalendarCheck,
  Sparkles,
  GraduationCap,
  Briefcase,
  HeartPulse,
  Baby,
  PartyPopper,
  MessageCircle,
  Search,
  ArrowDown,
  ShieldCheck,
} from "lucide-react";
import { MENU_ITEMS } from "../data/menuData";
import { MenuCard } from "../components/MenuCard";
import { KittyPartyPlanner } from "../components/KittyPartyPlanner";
import { BUSINESS_CONFIG, buildWhatsAppUrl, formatReadableDate, getTomorrowDateString } from "../config/business";
import type { DietaryType, MenuCategory } from "../types";

type CategoryFilter = "all" | MenuCategory;
type DietFilter = "all" | DietaryType;

export const HomePage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const tomorrowFormatted = formatReadableDate(getTomorrowDateString());

  const categoryTabs: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "All Menu Items" },
    { id: "thalis", label: "Thalis (₹70 – ₹200)" },
    { id: "meal_plans", label: "Weekly & Monthly Plans" },
    { id: "microgreen_salads", label: "Microgreen Salads (6)" },
    { id: "samosas", label: "Samosas (6 Varieties)" },
    { id: "pav_bhaji", label: "Pav Bhaji" },
    { id: "pastas", label: "White & Green Pastas" },
    { id: "cold_drinks", label: "Cold Drinks (ml Sizes)" },
  ];

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      const dietMatch = dietFilter === "all" || item.dietaryType === dietFilter;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.audienceTags.some((t) => t.toLowerCase().includes(q));
      return catMatch && dietMatch && textMatch;
    });
  }, [activeCategory, dietFilter, searchQuery]);

  const mealPlans = useMemo(
    () => MENU_ITEMS.filter((i) => i.category === "meal_plans"),
    []
  );
  const salads = useMemo(
    () => MENU_ITEMS.filter((i) => i.category === "microgreen_salads"),
    []
  );

  const jumpToCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-parchment-glow">
      {/* ======================================================= */}
      {/* HERO SECTION */}
      {/* ======================================================= */}
      <section className="bg-heritage-pattern relative overflow-hidden text-[#FAF6EE]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C69C4D]/40 bg-[#FAF6EE]/10 px-3.5 py-1.5 text-xs font-semibold text-[#C69C4D]">
              <MapPin className="h-3.5 w-3.5" />
              <span>Boisar, District Palghar • Home Delivery &amp; Takeaway</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#FAF6EE] sm:text-5xl lg:text-6xl">
              Fresh Heritage Tiffins,{" "}
              <span className="italic text-[#C69C4D]">Microgreen Salads</span> &amp;
              Feasts — Pre-Ordered for Tomorrow.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FAF6EE]/80 sm:text-lg">
              Trusted across Boisar for ₹70–₹200 homestyle Veg &amp; Non-Veg thalis, weekly &amp; monthly plans for students, schools &amp; offices, 6 dietician-grade microgreen sprout salads for hospitals &amp; gyms, 6 samosa varieties, pav bhaji, white &amp; green pastas, cold drinks, and custom Kitty Party menus.
            </p>

            {/* Tomorrow pre-order highlight pill */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#C69C4D]/45 bg-[#132B1F]/80 px-4 py-3 text-sm">
              <CalendarCheck className="h-5 w-5 shrink-0 text-[#C69C4D]" />
              <div>
                <div className="font-semibold text-[#FAF6EE]">
                  Now Accepting Pre-Orders for Tomorrow ({tomorrowFormatted})
                </div>
                <div className="text-xs text-[#FAF6EE]/70">
                  Pay online via Razorpay (₹0 extra) or Cash on Delivery (+₹45 delivery fee)
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#C69C4D] px-6 py-3.5 text-sm font-bold text-[#132B1F] shadow-lg transition hover:bg-[#d6ad5e] cursor-pointer"
              >
                Explore Menu &amp; Pre-Order
                <ArrowDown className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("kitty-party")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[#FAF6EE]/30 bg-[#FAF6EE]/10 px-5 py-3.5 text-sm font-semibold text-[#FAF6EE] transition hover:bg-[#FAF6EE]/20 cursor-pointer"
              >
                <PartyPopper className="h-4 w-4 text-[#C69C4D]" />
                Plan Kitty Party Menu
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Hello ${BUSINESS_CONFIG.brandName} (Boisar)! I would like to book a tiffin / food order for tomorrow.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1FAF54] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#199647]"
              >
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Brand Seal & Quick Price Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#C69C4D]/35 bg-[#132B1F]/70 p-6 backdrop-blur-sm shadow-2xl">
              <div className="flex flex-col items-center text-center">
                <img
                  src="/logo.png"
                  alt="La Baker Heritage Seal"
                  className="h-36 w-36 rounded-full shadow-2xl ring-4 ring-[#C69C4D]/60 sm:h-44 sm:w-44"
                />
                <h2 className="mt-4 font-serif text-2xl font-bold text-[#FAF6EE]">
                  Boisar&apos;s Daily Kitchen
                </h2>
                <p className="mt-1 text-xs text-[#C69C4D]">
                  Home Delivery Across Boisar • Self Takeaway Welcome
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 text-left text-xs">
                <div className="rounded-2xl bg-[#FAF6EE]/10 p-3 border border-[#FAF6EE]/10">
                  <div className="font-bold text-[#C69C4D]">₹70 – ₹200</div>
                  <div className="mt-0.5 text-[#FAF6EE]/85">Daily Veg &amp; Non-Veg Thalis</div>
                </div>
                <div className="rounded-2xl bg-[#FAF6EE]/10 p-3 border border-[#FAF6EE]/10">
                  <div className="font-bold text-[#C69C4D]">6 Varieties</div>
                  <div className="mt-0.5 text-[#FAF6EE]/85">Marinated Microgreen Salads</div>
                </div>
                <div className="rounded-2xl bg-[#FAF6EE]/10 p-3 border border-[#FAF6EE]/10">
                  <div className="font-bold text-[#C69C4D]">6 Samosas + Pastas</div>
                  <div className="mt-0.5 text-[#FAF6EE]/85">Pav Bhaji, White &amp; Green Pasta</div>
                </div>
                <div className="rounded-2xl bg-[#FAF6EE]/10 p-3 border border-[#FAF6EE]/10">
                  <div className="font-bold text-[#C69C4D]">200ml – 1000ml</div>
                  <div className="mt-0.5 text-[#FAF6EE]/85">Flavored Cold Drinks</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* WHO WE SERVE STRIP */}
      {/* ======================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              icon: GraduationCap,
              title: "College Students",
              desc: "₹70 Budget Veg Thalis, 6-Day & 26-Day pocket meal plans.",
              cat: "thalis" as CategoryFilter,
            },
            {
              icon: Baby,
              title: "School Children",
              desc: "₹90 mild-spiced balanced lunch boxes dispatched by 7:30 AM.",
              cat: "meal_plans" as CategoryFilter,
            },
            {
              icon: Briefcase,
              title: "Office Workers",
              desc: "₹120–₹200 Veg & Non-Veg tiffins for Boisar & Tarapur MIDC.",
              cat: "thalis" as CategoryFilter,
            },
            {
              icon: HeartPulse,
              title: "Hospitals, Gyms & Dieticians",
              desc: "6 nutrient-dense microgreen sprout salads with clean marinades.",
              cat: "microgreen_salads" as CategoryFilter,
            },
            {
              icon: PartyPopper,
              title: "Kitty Parties",
              desc: "Self-create Veg or Non-Veg party menus with cold drink sizes.",
              cat: "all" as CategoryFilter,
              scrollTo: "kitty-party",
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() =>
                card.scrollTo
                  ? document.getElementById(card.scrollTo)?.scrollIntoView({ behavior: "smooth" })
                  : jumpToCategory(card.cat)
              }
              className="group rounded-2xl border border-[#1C3F2D]/12 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#C69C4D] hover:shadow-md cursor-pointer"
            >
              <div className="inline-flex rounded-xl bg-[#FAF6EE] p-2.5 text-[#1C3F2D] border border-[#1C3F2D]/10 group-hover:bg-[#1C3F2D] group-hover:text-[#C69C4D] transition">
                <card.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-serif text-lg font-bold text-[#17281F]">
                {card.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#17281F]/70">
                {card.desc}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* ======================================================= */}
      {/* FULL CATEGORIZED MENU EXPLORER */}
      {/* ======================================================= */}
      <section id="menu" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C85A2B]">
              Pre-Order Online for Tomorrow
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
              Categorized Menu &amp; Daily Tiffins
            </h2>
            <p className="mt-1 text-sm text-[#17281F]/70">
              Filter by category or dietary preference. Every order goes straight to our Boisar kitchen for tomorrow&apos;s fresh batch.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17281F]/45" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search thali, salad, samosa, pasta..."
              className="w-full rounded-xl border border-[#1C3F2D]/20 bg-white py-2.5 pl-10 pr-4 text-sm text-[#17281F] placeholder:text-[#17281F]/45 focus:border-[#1C3F2D] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categoryTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                activeCategory === tab.id
                  ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-sm"
                  : "bg-white text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#C69C4D]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dietary Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#17281F]/60">Dietary:</span>
          {(
            [
              { id: "all", label: "All" },
              { id: "veg", label: "Pure Veg" },
              { id: "non_veg", label: "Non-Veg" },
              { id: "vegan", label: "Vegan / Zero-Oil" },
              { id: "jain", label: "Jain" },
            ] as const
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDietFilter(d.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                dietFilter === d.id
                  ? "bg-[#C69C4D] text-[#132B1F]"
                  : "bg-[#F1E9D8]/70 text-[#17281F]/75 hover:bg-[#F1E9D8]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="mt-8 rounded-2xl border border-[#1C3F2D]/15 bg-white p-10 text-center">
            <p className="font-serif text-2xl font-bold text-[#17281F]">
              No matching dishes found
            </p>
            <p className="mt-1 text-sm text-[#17281F]/65">
              Try clearing your search or switching back to &quot;All Menu Items&quot;.
            </p>
          </div>
        )}
      </section>

      {/* ======================================================= */}
      {/* WEEKLY & MONTHLY MEAL PLANS SPOTLIGHT */}
      {/* ======================================================= */}
      <section id="meal-plans" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#1C3F2D]/12 bg-[#F1E9D8]/60 p-6 sm:p-10">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#1C3F2D]">
                <Sparkles className="h-3.5 w-3.5 text-[#C69C4D]" />
                Weekly (6 Days) &amp; Monthly (24–26 Days) Subscriptions
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
                Weekly &amp; Monthly Tiffin Meal Plans
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#17281F]/75">
                Lock in stress-free daily meals for college students, school children, office professionals, and fitness members across Boisar with flexible pause &amp; reschedule support.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mealPlans.map((plan) => (
              <MenuCard key={plan.id} item={plan} />
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* HOSPITALS, GYMS & HEALTH DIETICIANS MICROGREEN SALADS */}
      {/* ======================================================= */}
      <section id="salads" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-800">
              <HeartPulse className="h-3.5 w-3.5" />
              6 Curated Varieties with Custom Marinades
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
              Microgreen Sprout Salads for Hospitals, Gyms &amp; Dieticians
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#17281F]/75">
              Triple-washed living microgreens and protein-rich sprouts paired with 6 clean marinades—including zero-oil hospital detox bowls and high-protein gym recovery bowls.
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {salads.map((salad) => (
            <MenuCard key={salad.id} item={salad} />
          ))}
        </div>
      </section>

      {/* ======================================================= */}
      {/* KITTY PARTY SELF-CREATE MENU PLANNER */}
      {/* ======================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <KittyPartyPlanner />
      </section>

      {/* ======================================================= */}
      {/* BOISAR LOCATION, DELIVERY VS TAKEAWAY & TRUST */}
      {/* ======================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-sm md:grid-cols-3 md:p-10">
          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-[#FAF6EE] p-3 text-[#1C3F2D] border border-[#1C3F2D]/10">
              <Truck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#17281F]">
              Home Delivery in Boisar
            </h3>
            <p className="text-sm text-[#17281F]/75">
              Covering Boisar West, Tarapur Road, Navapur Road, Ostwal Empire, Boisar East, Hospitals, Colleges &amp; Tarapur MIDC. Pay via Razorpay (₹0 extra) or Cash on Delivery (+₹45 delivery charge).
            </p>
          </div>

          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-[#FAF6EE] p-3 text-[#1C3F2D] border border-[#1C3F2D]/10">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#17281F]">
              Boisar Takeaway Counter
            </h3>
            <p className="text-sm text-[#17281F]/75">
              Pick up directly from <strong>{BUSINESS_CONFIG.fullAddress}</strong> ({BUSINESS_CONFIG.takeawayTiming}) with zero delivery charges.
            </p>
          </div>

          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-[#FAF6EE] p-3 text-[#1C3F2D] border border-[#1C3F2D]/10">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#17281F]">
              Direct-to-Owner Pre-Orders
            </h3>
            <p className="text-sm text-[#17281F]/75">
              Every confirmed pre-order for tomorrow goes straight to the La Baker Heritage kitchen dashboard and shows live status in your account.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C3F2D]">
              <Clock className="h-4 w-4 text-[#C69C4D]" />
              <span>Pre-order today • Delivered fresh tomorrow</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
