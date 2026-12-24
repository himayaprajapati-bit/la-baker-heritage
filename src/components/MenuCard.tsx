import React, { useState } from "react";
import { Plus, Sparkles, Check } from "lucide-react";
import { useCart } from "../context/CartContext";
import type { MenuItem } from "../types";
import { DietaryBadge } from "./DietaryBadge";

export const MenuCard: React.FC<{ item: MenuItem }> = ({ item }) => {
  const { addItem } = useCart();
  const [selectedDrinkIdx, setSelectedDrinkIdx] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);

  const selectedDrink = item.drinkSizes?.[selectedDrinkIdx];
  const displayPrice = selectedDrink ? selectedDrink.priceInr : item.priceInr;
  const variantLabel = selectedDrink
    ? selectedDrink.label
    : item.planDuration
      ? `${item.planDays} Days (${item.planDuration === "weekly" ? "Weekly" : "Monthly"})`
      : undefined;

  const handleAdd = () => {
    addItem({
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      dietaryType: item.dietaryType,
      variantLabel,
      quantity: 1,
      unitPriceInr: displayPrice,
      notes: item.marinationOrNote,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1100);
  };

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1C3F2D]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C69C4D]/70 hover:shadow-xl">
      <div>
        {/* Cuisine Photograph Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#132B1F]">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F241A]/75 via-[#0F241A]/10 to-transparent" />

          <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
            <DietaryBadge type={item.dietaryType} />
          </div>

          {item.badge && (
            <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[#FAF6EE]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#1C3F2D] shadow-sm backdrop-blur-xs border border-[#C69C4D]/50">
              <Sparkles className="h-3 w-3 text-[#C69C4D]" />
              {item.badge}
            </span>
          )}

          {item.subCategory && (
            <span className="absolute bottom-3 left-3.5 rounded-md bg-[#0F241A]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#C69C4D] backdrop-blur-xs">
              {item.subCategory}
            </span>
          )}
        </div>

        {/* Card Content */}
        <div className="p-5 pb-0">
          <h3 className="font-serif text-xl font-bold leading-snug text-[#17281F] group-hover:text-[#1C3F2D]">
            {item.name}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-[#17281F]/75">
            {item.description}
          </p>

          {(item.calories || item.protein) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {item.calories && (
                <span className="rounded-md bg-[#F1E9D8] px-2 py-0.5 text-xs font-medium text-[#1C3F2D]">
                  {item.calories}
                </span>
              )}
              {item.protein && (
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-900">
                  {item.protein}
                </span>
              )}
            </div>
          )}

          {item.marinationOrNote && (
            <div className="mt-3 rounded-xl bg-[#FAF6EE] p-2.5 text-xs text-[#1C3F2D] border border-[#1C3F2D]/10">
              <span className="font-semibold text-[#C85A2B]">Marination: </span>
              {item.marinationOrNote}
            </div>
          )}

          {item.drinkSizes && item.drinkSizes.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#17281F]/60">
                Select Bottle / Cup Size (ml)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.drinkSizes.map((opt, idx) => (
                  <button
                    key={opt.ml}
                    type="button"
                    onClick={() => setSelectedDrinkIdx(idx)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      idx === selectedDrinkIdx
                        ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-xs"
                        : "bg-[#FAF6EE] text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#1C3F2D]/40"
                    }`}
                  >
                    {opt.label} • ₹{opt.priceInr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!item.drinkSizes && (
            <ul className="mt-3 space-y-1 text-xs text-[#17281F]/70">
              {item.includes.slice(0, 4).map((inc) => (
                <li key={inc} className="flex items-start gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C69C4D]" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.audienceTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#FAF6EE] px-2 py-0.5 text-[11px] font-medium text-[#17281F]/70 border border-[#1C3F2D]/10"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-5 mb-5 mt-5 flex items-center justify-between border-t border-[#1C3F2D]/10 pt-3.5">
        <div>
          <span className="text-xs text-[#17281F]/55">
            {item.planDuration ? "Plan Total" : "Pre-order Price"}
          </span>
          <div className="text-xl font-bold text-[#1C3F2D]">₹{displayPrice}</div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            addedFlash
              ? "bg-emerald-700 text-white"
              : "bg-[#1C3F2D] text-[#FAF6EE] hover:bg-[#132B1F]"
          }`}
        >
          {addedFlash ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Pre-Order
            </>
          )}
        </button>
      </div>
    </article>
  );
};
