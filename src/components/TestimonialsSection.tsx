import React from "react";
import { Star, Quote, CheckCircle2, MapPin } from "lucide-react";

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  area: string;
  rating: number;
  orderedDish: string;
  dishImage: string;
  initials: string;
  accentBg: string;
  quote: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "rev-1",
    name: "Atharva Deshmukh",
    role: "Engineering Student",
    area: "Boisar West (Station Area)",
    rating: 5,
    orderedDish: "₹70 Pocket Thali & Monthly Plan",
    dishImage: "/images/thali-veg.jpg",
    initials: "AD",
    accentBg: "bg-[#1C3F2D]",
    quote:
      "Consistent ghar-ka-khana every afternoon! The ₹70 student thali and 26-day plan saved me from oily hotel food, and tomorrow's lunch always arrives right on time.",
  },
  {
    id: "rev-2",
    name: "Snehal Kulkarni",
    role: "HR & Admin, Tarapur MIDC",
    area: "Tarapur Road, Boisar",
    rating: 5,
    orderedDish: "₹120 Office Executive Veg Thali",
    dishImage: "/images/meal-plan-tiffin.jpg",
    initials: "SK",
    accentBg: "bg-[#C85A2B]",
    quote:
      "We pre-order 14 office thalis a day ahead for our Tarapur MIDC team. Soft phulkas, zero leak packaging, and Razorpay receipts make billing effortless.",
  },
  {
    id: "rev-3",
    name: "Dr. Meera Joshi",
    role: "Clinical Dietician",
    area: "Hospital Zone, Boisar",
    rating: 5,
    orderedDish: "Zero-Oil Mint Detox Sprout Bowl",
    dishImage: "/images/salad-veg-sprout.jpg",
    initials: "MJ",
    accentBg: "bg-emerald-800",
    quote:
      "Finding genuinely triple-washed microgreen sprouts with zero-oil mint marination in Boisar was impossible until La Baker Heritage. My patients love the freshness.",
  },
  {
    id: "rev-4",
    name: "Vikram Rathod",
    role: "Strength & Fitness Coach",
    area: "Navapur Road, Boisar",
    rating: 5,
    orderedDish: "Honey-Mustard Chicken Sprout Bowl",
    dishImage: "/images/salad-chicken-sprout.jpg",
    initials: "VR",
    accentBg: "bg-[#8A5A1E]",
    quote:
      "34g protein in the Honey-Mustard Chicken Sprout Salad! Half our gym members subscribe to their 26-day salad plan because every box lists exact macros.",
  },
  {
    id: "rev-5",
    name: "Pooja Sawant",
    role: "Kitty Party Host",
    area: "Ostwal Empire, Boisar",
    rating: 5,
    orderedDish: "Custom 25-Guest Kitty Party Menu",
    dishImage: "/images/kitty-party-feast.jpg",
    initials: "PS",
    accentBg: "bg-[#1C3F2D]",
    quote:
      "Built our entire 25-lady Kitty Party menu online—Corn-Cheese Samosas, Green Pesto Pasta, Pav Bhaji, and 300ml Mint Mojitos. Everything arrived piping hot!",
  },
  {
    id: "rev-6",
    name: "Neha & Kabir Sharma",
    role: "School Parents",
    area: "Chitralaya, Boisar East",
    rating: 5,
    orderedDish: "₹90 School Kids Balanced Tiffin",
    dishImage: "/images/pav-bhaji.jpg",
    initials: "NS",
    accentBg: "bg-[#C85A2B]",
    quote:
      "Morning 7:45 AM dispatch before the school bus arrives! Mild spices, fresh fruit cubes, and on weekends our kids can't get enough of their Cheese Pav Bhaji.",
  },
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-spice-lattice border-y border-[#C69C4D]/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3F2D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#C69C4D]">
              <Star className="h-3.5 w-3.5 fill-[#C69C4D] text-[#C69C4D]" />
              4.9 / 5.0 Rated Across Boisar &amp; Palghar
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
              Loved by Students, Offices, Gyms &amp; Families in Boisar
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#17281F]/75">
            Real feedback from our daily tiffin subscribers, clinical dieticians, fitness coaches, and Kitty Party hosts.
          </p>
        </div>

        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1C3F2D]/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C69C4D] hover:shadow-xl"
            >
              {/* Dish Thumbnail Strip */}
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={t.dishImage}
                  alt={t.orderedDish}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#132B1F]/85 via-[#132B1F]/20 to-transparent" />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-0.5 rounded-full bg-[#FAF6EE]/95 px-2.5 py-1 shadow-xs">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-[#C69C4D] text-[#C69C4D]"
                    />
                  ))}
                  <span className="ml-1 text-[11px] font-bold text-[#1C3F2D]">5.0</span>
                </div>
                <div className="absolute bottom-3 left-3.5 right-3.5 text-xs font-semibold text-[#FAF6EE]">
                  Ordered: <span className="text-[#C69C4D]">{t.orderedDish}</span>
                </div>
              </div>

              {/* Quote Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <Quote className="h-5 w-5 text-[#C69C4D]/70" />
                  <p className="mt-2 text-sm leading-relaxed text-[#17281F]/85">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#1C3F2D]/10 pt-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#FAF6EE] ring-2 ring-[#C69C4D]/50 ${t.accentBg}`}
                    >
                      {t.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-sm font-bold text-[#17281F]">
                        <span>{t.name}</span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      </div>
                      <div className="text-[11px] font-medium text-[#17281F]/65">
                        {t.role}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-semibold text-[#1C3F2D] border border-[#1C3F2D]/12">
                    <MapPin className="h-2.5 w-2.5 text-[#C85A2B]" />
                    {t.area.split("(")[0].trim()}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
