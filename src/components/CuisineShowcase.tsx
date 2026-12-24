import React from "react";
import { ArrowUpRight } from "lucide-react";
import type { MenuCategory } from "../types";

interface ShowcaseCard {
  title: string;
  subtitle: string;
  priceTag: string;
  image: string;
  category?: MenuCategory;
  anchor?: string;
}

const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    title: "Daily & Royal Thalis",
    subtitle: "Student, School & Office Veg / Non-Veg Thalis",
    priceTag: "₹70 – ₹200",
    image: "/images/thali-veg.jpg",
    category: "thalis",
  },
  {
    title: "Weekly & Monthly Plans",
    subtitle: "6-Day & 26-Day Reliable Tiffin Subscriptions",
    priceTag: "From ₹400",
    image: "/images/meal-plan-tiffin.jpg",
    category: "meal_plans",
  },
  {
    title: "Microgreen Sprout Salads",
    subtitle: "6 Marinated Varieties for Hospitals & Gyms",
    priceTag: "₹105 – ₹175",
    image: "/images/hero-salads.jpg",
    category: "microgreen_salads",
  },
  {
    title: "6 Samosa Varieties & Pav Bhaji",
    subtitle: "Crispy Artisan Samosas & Amul Butter Pav Bhaji",
    priceTag: "₹40 – ₹130",
    image: "/images/pav-bhaji.jpg",
    category: "samosas",
  },
  {
    title: "White & Green Pastas",
    subtitle: "Creamy Alfredo & Emerald Basil Pesto (Veg/Chicken)",
    priceTag: "₹140 – ₹190",
    image: "/images/pasta-green.jpg",
    category: "pastas",
  },
  {
    title: "Cold Drinks & Kitty Party",
    subtitle: "200ml–1L Beverages & Self-Create Party Menus",
    priceTag: "₹25+ • Custom",
    image: "/images/cold-drinks.jpg",
    category: "cold_drinks",
  },
];

export const CuisineShowcase: React.FC<{
  onSelectCategory: (cat: MenuCategory) => void;
}> = ({ onSelectCategory }) => {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 pb-4 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C85A2B]">
            Crafted Fresh in Boisar, District Palghar
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
            Explore Our Signature Cuisines
          </h2>
        </div>
        <p className="text-xs font-medium text-[#17281F]/65">
          Click any cuisine to jump straight to its dishes
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SHOWCASE_CARDS.map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={() => {
              if (card.anchor) {
                document.getElementById(card.anchor)?.scrollIntoView({ behavior: "smooth" });
              } else if (card.category) {
                onSelectCategory(card.category);
                document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[#1C3F2D]/15 bg-[#132B1F] text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
          >
            <img
              src={card.image}
              alt={card.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F241A]/95 via-[#0F241A]/35 to-transparent" />

            <div className="absolute right-4 top-4 rounded-full bg-[#FAF6EE]/95 px-3 py-1 text-xs font-bold text-[#1C3F2D] shadow-sm">
              {card.priceTag}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF6EE]">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-serif text-2xl font-bold leading-tight text-[#FAF6EE] group-hover:text-[#C69C4D] transition-colors">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#FAF6EE]/80">{card.subtitle}</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C69C4D]/60 bg-[#0F241A]/60 text-[#C69C4D] transition group-hover:bg-[#C69C4D] group-hover:text-[#132B1F]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
