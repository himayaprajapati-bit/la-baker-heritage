import React, { useState } from "react";
import { Plus, Sparkles, Check, Tag, Scale, Info } from "lucide-react";
import { useCart } from "../context/CartContext";
import { getEffectivePrice } from "../context/MenuContext";
import type { MenuItem } from "../types";
import { DietaryBadge } from "./DietaryBadge";

export const MenuCard: React.FC<{ item: MenuItem }> = ({ item }) => {
  const { addItem } = useCart();
  const [selectedDrinkIdx, setSelectedDrinkIdx] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);

  const selectedDrink = item.drinkSizes?.[selectedDrinkIdx];
  const discountPct = Number(item.discountPercent || 0);
  const rawPrice = selectedDrink ? selectedDrink.priceInr : item.priceInr;
  const effectivePrice = selectedDrink
    ? discountPct > 0
      ? Math.round(selectedDrink.priceInr * (1 - discountPct / 100))
      : selectedDrink.priceInr
    : getEffectivePrice(item);

  const variantLabel = selectedDrink
    ? selectedDrink.label
    : item.planDuration
      ? `${item.planDays} Days (${item.planDuration === "weekly" ? "Weekly" : "Monthly"})`
      : item.weightKg
        ? `${item.unitLabel || "Pack"} • ${item.weightKg}`
        : item.unitLabel;

  const hoverIngredients =
    item.ingredientsDetail ||
    item.marinationOrNote ||
    item.includes.join(" • ");

  const handleAdd = () => {
    addItem({
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      dietaryType: item.dietaryType,
      variantLabel,
      quantity: 1,
      unitPriceInr: effectivePrice,
      notes: item.marinationOrNote || item.ingredientsDetail,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1100);
  };

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1C3F2D]/14 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C69C4D]/80 hover:shadow-xl">
      <div>
        {/* Cuisine Photograph Header with Hover Ingredients Reveal */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#132B1F]">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F241A]/80 via-[#0F241A]/15 to-transparent" />

          {/* Hover Ingredients Overlay */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-center bg-[#132B1F]/92 p-4 text-[#FAF6EE] opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C69C4D]">
              <Info className="h-3.5 w-3.5" />
              Ingredients &amp; Fresh Contents
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#FAF6EE]/95 line-clamp-4">
              {hoverIngredients}
            </p>
            {(item.calories || item.protein || item.weightKg) && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-bold text-[#132B1F]">
                {item.calories && (
                  <span className="rounded-md bg-[#FAF6EE] px-2 py-0.5">{item.calories}</span>
                )}
                {item.protein && (
                  <span className="rounded-md bg-[#C69C4D] px-2 py-0.5">{item.protein}</span>
                )}
                {item.weightKg && (
                  <span className="rounded-md bg-emerald-200 px-2 py-0.5">{item.weightKg}</span>
                )}
              </div>
            )}
          </div>

          <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
            <DietaryBadge type={item.dietaryType} />
          </div>

          <div className="absolute right-3.5 top-3.5 flex flex-col items-end gap-1">
            {item.offerLabel || discountPct > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C85A2B] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                <Tag className="h-3 w-3" />
                {item.offerLabel || `${discountPct}% OFF`}
              </span>
            ) : (
              item.badge && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EE]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#1C3F2D] shadow-sm border border-[#C69C4D]/50">
                  <Sparkles className="h-3 w-3 text-[#C69C4D]" />
                  {item.badge}
                </span>
              )
            )}
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
            {item.subCategory && (
              <span className="rounded-md bg-[#0F241A]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#C69C4D] backdrop-blur-xs">
                {item.subCategory}
              </span>
            )}
            <span className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#1C3F2D]">
              Hover for ingredients
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5 pb-0">
          <h3 className="font-serif text-xl font-bold leading-snug text-[#17281F] group-hover:text-[#1C3F2D]">
            {item.name}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-[#17281F]/75">
            {item.description}
          </p>

          {(item.calories || item.protein || item.unitLabel || item.weightKg) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(item.unitLabel || item.weightKg) && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF6EE] px-2 py-0.5 text-xs font-semibold text-[#1C3F2D] border border-[#1C3F2D]/12">
                  <Scale className="h-3 w-3 text-[#C69C4D]" />
                  {[item.unitLabel, item.weightKg].filter(Boolean).join(" • ")}
                </span>
              )}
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

          {!item.drinkSizes && item.includes.length > 0 && (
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
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-[#1C3F2D]">₹{effectivePrice}</span>
            {discountPct > 0 && (
              <span className="text-xs font-medium text-[#17281F]/45 line-through">
                ₹{rawPrice}
              </span>
            )}
          </div>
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
