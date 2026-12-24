import React, { useMemo, useState } from "react";
import {
  Truck,
  Store,
  Sparkles,
  GraduationCap,
  Briefcase,
  HeartPulse,
  Baby,
  PartyPopper,
  Search,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { useMenu } from "../context/MenuContext";
import { MenuCard } from "../components/MenuCard";
import { KittyPartyPlanner } from "../components/KittyPartyPlanner";
import { HeroCarousel } from "../components/HeroCarousel";
import { ScrollingMarquee } from "../components/ScrollingMarquee";
import { CuisineShowcase } from "../components/CuisineShowcase";
import { TestimonialsSection } from "../components/TestimonialsSection";
import { BUSINESS_CONFIG } from "../config/business";
import type { DietaryType, MenuCategory } from "../types";

type CategoryFilter = "all" | MenuCategory;
type DietFilter = "all" | DietaryType;

export const HomePage: React.FC = () => {
  const { menuItems } = useMenu();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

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
    return menuItems.filter((item) => {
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
  }, [menuItems, activeCategory, dietFilter, searchQuery]);

  const mealPlans = useMemo(
    () => menuItems.filter((i) => i.category === "meal_plans"),
    [menuItems]
  );
  const salads = useMemo(
    () => menuItems.filter((i) => i.category === "microgreen_salads"),
    [menuItems]
  );

  const jumpToCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-parchment-glow">
      {/* ======================================================= */}
      {/* ANIMATED SLIDING HERO BANNERS */}
      {/* ======================================================= */}
      <HeroCarousel onSelectCategory={setActiveCategory} />

      {/* ======================================================= */}
      {/* SCROLLING MARQUEE BANNER BELOW HERO */}
      {/* ======================================================= */}
      <ScrollingMarquee />

      {/* ======================================================= */}
      {/* VISUAL CUISINE SHOWCASE GALLERY */}
      {/* ======================================================= */}
      <CuisineShowcase onSelectCategory={(cat) => setActiveCategory(cat)} />

      {/* ======================================================= */}
      {/* WHO WE SERVE STRIP (Multi-Color Heritage Accents) */}
      {/* ======================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              icon: GraduationCap,
              title: "College Students",
              desc: "₹70 Budget Veg Thalis, 6-Day & 26-Day pocket meal plans.",
              cat: "thalis" as CategoryFilter,
              accent: "border-t-4 border-t-[#1C3F2D]",
              iconBg: "bg-emerald-50 text-[#1C3F2D]",
            },
            {
              icon: Baby,
              title: "School Children",
              desc: "₹90 mild-spiced balanced lunch boxes dispatched by 7:30 AM.",
              cat: "meal_plans" as CategoryFilter,
              accent: "border-t-4 border-t-[#C69C4D]",
              iconBg: "bg-amber-50 text-amber-800",
            },
            {
              icon: Briefcase,
              title: "Office Workers",
              desc: "₹120–₹200 Veg & Non-Veg tiffins for Boisar & Tarapur MIDC.",
              cat: "thalis" as CategoryFilter,
              accent: "border-t-4 border-t-[#C85A2B]",
              iconBg: "bg-orange-50 text-[#C85A2B]",
            },
            {
              icon: HeartPulse,
              title: "Hospitals, Gyms & Dieticians",
              desc: "6 nutrient-dense microgreen sprout salads with clean marinades.",
              cat: "microgreen_salads" as CategoryFilter,
              accent: "border-t-4 border-t-emerald-700",
              iconBg: "bg-emerald-100/70 text-emerald-900",
            },
            {
              icon: PartyPopper,
              title: "Kitty Parties",
              desc: "Self-create Veg or Non-Veg party menus with cold drink sizes.",
              cat: "all" as CategoryFilter,
              scrollTo: "kitty-party",
              accent: "border-t-4 border-t-[#8A5A1E]",
              iconBg: "bg-amber-100/70 text-[#8A5A1E]",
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
              className={`group rounded-2xl border border-[#1C3F2D]/12 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#C69C4D] hover:shadow-md cursor-pointer ${card.accent}`}
            >
              <div
                className={`inline-flex rounded-xl p-2.5 border border-[#1C3F2D]/10 group-hover:bg-[#1C3F2D] group-hover:text-[#C69C4D] transition ${card.iconBg}`}
              >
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
              Pre-Order Online for Tomorrow • Hover Dish Image for Ingredients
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
        <div className="rounded-3xl border border-[#C69C4D]/35 bg-gradient-to-br from-[#F3E9D7] via-[#FAF6EE] to-[#E6EFE9] p-6 sm:p-10 shadow-sm">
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

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      {/* CUSTOMER TESTIMONIALS WITH STAR RATINGS & IMAGES */}
      {/* ======================================================= */}
      <TestimonialsSection />

      {/* ======================================================= */}
      {/* BOISAR LOCATION, DELIVERY VS TAKEAWAY & TRUST */}
      {/* ======================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-sm md:grid-cols-3 md:p-10">
          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-orange-50 p-3 text-[#C85A2B] border border-orange-200">
              <Truck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#17281F]">
              Home Delivery in Boisar
            </h3>
            <p className="text-sm text-[#17281F]/75">
              Covering Boisar West, Tarapur Road, Navapur Road, Ostwal Empire, Boisar East, Hospitals, Colleges &amp; Tarapur MIDC. Pre-order delivery charge: <strong>₹45.00</strong> (Razorpay or COD).
            </p>
          </div>

          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-emerald-50 p-3 text-[#1C3F2D] border border-emerald-200">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#17281F]">
              Boisar Takeaway Counter
            </h3>
            <p className="text-sm text-[#17281F]/75">
              Pick up directly from <strong>{BUSINESS_CONFIG.fullAddress}</strong> ({BUSINESS_CONFIG.takeawayTiming}) with ₹0.00 delivery charges.
            </p>
          </div>

          <div className="space-y-3">
            <div className="inline-flex rounded-xl bg-amber-50 p-3 text-[#8A5A1E] border border-amber-200">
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
