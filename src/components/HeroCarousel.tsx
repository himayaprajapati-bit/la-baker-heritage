import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
  MapPin,
  MessageCircle,
  PartyPopper,
  Sparkles,
  ArrowDown,
} from "lucide-react";
import { BUSINESS_CONFIG, buildWhatsAppUrl, formatReadableDate, getTomorrowDateString } from "../config/business";
import type { MenuCategory } from "../types";

export interface HeroSlide {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  subtitle: string;
  image: string;
  fallbackImage: string;
  ctaLabel: string;
  targetCategory?: "all" | MenuCategory;
  targetAnchor?: string;
  badgeText: string;
  metrics: { label: string; value: string }[];
}

const SLIDES: HeroSlide[] = [
  {
    id: "royal-thalis",
    eyebrow: "Boisar, District Palghar • Home Delivery & Takeaway",
    titlePrefix: "Heritage ",
    titleHighlight: "Daily Tiffins",
    titleSuffix: " & Royal Thalis for Tomorrow",
    subtitle:
      "Handcrafted ₹70–₹200 Veg & Non-Veg Thalis plus Weekly & Monthly meal plans for college students, school children, and office teams across Boisar & Tarapur MIDC.",
    image: "/images/hero-thali.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1600&q=80",
    ctaLabel: "Explore Thalis (₹70 – ₹200)",
    targetCategory: "thalis",
    badgeText: "Fresh Daily Batch • ₹70 – ₹200",
    metrics: [
      { label: "Student & School", value: "₹70 – ₹90" },
      { label: "Office & Royal Non-Veg", value: "₹120 – ₹200" },
    ],
  },
  {
    id: "microgreen-salads",
    eyebrow: "Hospitals • Gyms • Health Dieticians",
    titlePrefix: "Living ",
    titleHighlight: "Microgreen Sprout",
    titleSuffix: " Salads in 6 Marinades",
    subtitle:
      "Triple-washed moong, alfalfa & broccoli microgreen bowls with probiotic hung-curd tandoori, zero-oil mint detox, and high-protein grilled chicken marinades.",
    image: "/images/hero-salads.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=80",
    ctaLabel: "View 6 Marinated Salads",
    targetCategory: "microgreen_salads",
    badgeText: "Dietician Approved • 6 Flavors",
    metrics: [
      { label: "Zero-Oil Detox Bowl", value: "195 kcal" },
      { label: "Chicken Recovery Bowl", value: "34g Protein" },
    ],
  },
  {
    id: "snacks-pastas-drinks",
    eyebrow: "Artisan Snacks • Pastas • Chilled Beverages",
    titlePrefix: "6 Samosas, ",
    titleHighlight: "Butter Pav Bhaji",
    titleSuffix: ", Pastas & Cold Drinks",
    subtitle:
      "Crispy Punjabi, Corn-Cheese, Chicken Keema & Dry-Fruit Mawa samosas alongside Amul Butter Pav Bhaji, White Alfredo & Green Pesto Pastas, and 200ml–1L Cold Drinks.",
    image: "/images/samosa-platter.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1600&q=80",
    ctaLabel: "Order Snacks & Cold Drinks",
    targetCategory: "samosas",
    badgeText: "200 ml – 1000 ml Drink Sizes",
    metrics: [
      { label: "Samosa Varieties", value: "6 Flavors" },
      { label: "White & Green Pasta", value: "Veg & Chicken" },
    ],
  },
  {
    id: "kitty-party",
    eyebrow: "Bespoke Boisar Gatherings • Self-Create Menu",
    titlePrefix: "Curate Your ",
    titleHighlight: "Kitty Party Feast",
    titleSuffix: " Online",
    subtitle:
      "Design your own Pure Veg or Non-Veg party menu plate-by-plate—choose starters, pastas, salads, main course, desserts, and chilled drink ml sizes with instant pricing.",
    image: "/images/kitty-party-feast.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1600&q=80",
    ctaLabel: "Build Kitty Party Menu",
    targetAnchor: "kitty-party",
    badgeText: "Veg & Non-Veg Custom Catering",
    metrics: [
      { label: "Minimum Booking", value: "5+ Guests" },
      { label: "Payment", value: "Razorpay / COD" },
    ],
  },
];

interface HeroCarouselProps {
  onSelectCategory: (cat: "all" | MenuCategory) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ onSelectCategory }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const tomorrowFormatted = formatReadableDate(getTomorrowDateString());

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentSlide = SLIDES[activeIndex];

  const handlePrimaryAction = () => {
    if (currentSlide.targetAnchor) {
      document.getElementById(currentSlide.targetAnchor)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (currentSlide.targetCategory) {
      onSelectCategory(currentSlide.targetCategory);
      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-[600px] lg:min-h-[670px] w-full overflow-hidden bg-[#132B1F] text-[#FAF6EE]"
    >
      {/* Background Sliding Layers with Ken Burns Zoom */}
      {SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const src = imgErrors[slide.id] ? slide.fallbackImage : slide.image;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? "opacity-100 z-0" : "opacity-0 -z-10 pointer-events-none"
            }`}
          >
            <img
              key={isActive ? `active-${slide.id}-${activeIndex}` : slide.id}
              src={src}
              alt={slide.titleHighlight}
              onError={() =>
                setImgErrors((prev) => (prev[slide.id] ? prev : { ...prev, [slide.id]: true }))
              }
              className={`h-full w-full object-cover object-center ${
                isActive ? "animate-ken-burns" : ""
              }`}
            />
            {/* Multi-stop Heritage Gradient Overlay for crisp luxury readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F241A]/95 via-[#132B1F]/80 to-[#132B1F]/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F241A]/90 via-transparent to-[#0F241A]/40" />
          </div>
        );
      })}

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div key={currentSlide.id} className="lg:col-span-8 animate-slide-up">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C69C4D]/55 bg-[#0F241A]/75 px-4 py-1.5 text-xs font-semibold text-[#C69C4D] backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5" />
            <span>{currentSlide.eyebrow}</span>
          </div>

          <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-[#FAF6EE] sm:text-5xl lg:text-6xl drop-shadow-sm">
            {currentSlide.titlePrefix}
            <span className="italic text-[#C69C4D]">{currentSlide.titleHighlight}</span>
            {currentSlide.titleSuffix}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FAF6EE]/85 sm:text-lg animate-slide-up-delay">
            {currentSlide.subtitle}
          </p>

          {/* Tomorrow Pre-Order Banner Pill */}
          <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#C69C4D]/50 bg-[#0F241A]/80 px-4 py-3 text-sm backdrop-blur-md shadow-lg">
            <CalendarCheck className="h-5 w-5 shrink-0 text-[#C69C4D]" />
            <div>
              <div className="font-semibold text-[#FAF6EE]">
                Pre-Ordering Now Open for Tomorrow ({tomorrowFormatted})
              </div>
              <div className="text-xs text-[#FAF6EE]/80">
                Pre-Order Home Delivery: ₹45.00 • Takeaway: ₹0.00 • Razorpay &amp; Cash on Delivery
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C69C4D] px-6 py-3.5 text-sm font-bold text-[#132B1F] shadow-xl transition hover:bg-[#d8af61] hover:-translate-y-0.5 cursor-pointer"
            >
              {currentSlide.ctaLabel}
              <ArrowDown className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                document.getElementById("kitty-party")?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[#FAF6EE]/35 bg-[#FAF6EE]/10 px-5 py-3.5 text-sm font-semibold text-[#FAF6EE] backdrop-blur-sm transition hover:bg-[#FAF6EE]/20 cursor-pointer"
            >
              <PartyPopper className="h-4 w-4 text-[#C69C4D]" />
              Kitty Party Planner
            </button>

            <a
              href={buildWhatsAppUrl(
                `Hello ${BUSINESS_CONFIG.brandName} (Boisar)! I would like to pre-order food for tomorrow.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1FAF54] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#199647]"
            >
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </a>
          </div>
        </div>

        {/* Right Floating Glassmorphic Brand & Slide Spotlight Card */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-[#C69C4D]/45 bg-[#0F241A]/75 p-6 backdrop-blur-md shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="shrink-0 rounded-full bg-white p-1 shadow-2xl ring-3 ring-[#C69C4D]">
                <img
                  src="/logo.png"
                  alt="La Baker Heritage Seal"
                  className="h-22 w-22 rounded-full object-cover"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C69C4D]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#C69C4D] border border-[#C69C4D]/40">
                  <Sparkles className="h-3 w-3" /> {currentSlide.badgeText}
                </span>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#FAF6EE]">
                  La Baker Heritage
                </h2>
                <p className="text-xs text-[#FAF6EE]/80">
                  Boisar, District Palghar • 401501
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {currentSlide.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-[#FAF6EE]/12 bg-[#FAF6EE]/8 p-3"
                >
                  <div className="text-[11px] text-[#FAF6EE]/70">{m.label}</div>
                  <div className="mt-0.5 text-sm font-bold text-[#C69C4D]">{m.value}</div>
                </div>
              ))}
            </div>

            {/* Interactive Slide Selector Pills */}
            <div className="mt-5 space-y-2 border-t border-[#FAF6EE]/15 pt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#FAF6EE]/65">
                <span>Featured Collections</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
                    }
                    aria-label="Previous Hero Slide"
                    className="rounded-full border border-[#FAF6EE]/20 p-1 hover:bg-[#FAF6EE]/15 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % SLIDES.length)}
                    aria-label="Next Hero Slide"
                    className="rounded-full border border-[#FAF6EE]/20 p-1 hover:bg-[#FAF6EE]/15 cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {SLIDES.map((s, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`relative overflow-hidden rounded-xl border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "border-[#C69C4D] bg-[#C69C4D]/20 text-[#FAF6EE]"
                          : "border-[#FAF6EE]/12 bg-[#FAF6EE]/5 text-[#FAF6EE]/70 hover:bg-[#FAF6EE]/10"
                      }`}
                    >
                      <span className="line-clamp-1">{s.titleHighlight}</span>
                      {active && (
                        <span
                          key={`prog-${activeIndex}-${isPaused}`}
                          className={`absolute bottom-0 left-0 h-0.5 bg-[#C69C4D] ${
                            isPaused ? "w-full" : "animate-progress-fill"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
