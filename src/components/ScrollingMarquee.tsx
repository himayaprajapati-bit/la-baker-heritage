import React from "react";
import { Sparkles } from "lucide-react";

const MARQUEE_ITEMS = [
  "Boisar, District Palghar • Home Delivery & Takeaway",
  "Daily Thalis ₹70 – ₹200 (Students, School Kids & Office)",
  "6 Marinated Microgreen Sprout Salads for Hospitals & Gyms",
  "6 Artisan Samosa Varieties • Amul Butter Pav Bhaji",
  "White Alfredo & Emerald Green Pesto Pastas (Veg & Chicken)",
  "Cold Drinks in 200ml, 300ml, 500ml, 750ml & 1L Sizes",
  "Self-Create Veg & Non-Veg Kitty Party Menus",
  "Pre-Order Today for Tomorrow • ₹45.00 Delivery Charge",
  "Direct WhatsApp Orders: +91 85999 85899",
];

export const ScrollingMarquee: React.FC = () => {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="La Baker Heritage Highlights"
      className="relative overflow-hidden border-y border-[#C69C4D]/40 bg-gradient-to-r from-[#132B1F] via-[#1C3F2D] to-[#234E38] py-3 text-[#FAF6EE] shadow-inner"
    >
      <div className="animate-marquee flex items-center gap-8">
        {repeated.map((text, idx) => (
          <div
            key={`${text}-${idx}`}
            className="flex shrink-0 items-center gap-3 text-xs font-semibold tracking-wide sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-[#C69C4D]" />
            <span className="text-[#FAF6EE]">{text}</span>
            <span className="ml-3 h-1.5 w-1.5 rounded-full bg-[#C85A2B]" />
          </div>
        ))}
      </div>
    </div>
  );
};
