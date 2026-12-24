import React from "react";
import type { DietaryType } from "../types";

export const DietaryBadge: React.FC<{ type: DietaryType }> = ({ type }) => {
  const isNonVeg = type === "non_veg";
  const label =
    type === "non_veg"
      ? "Non-Veg"
      : type === "vegan"
        ? "Vegan / Zero-Oil"
        : type === "jain"
          ? "Jain"
          : "Pure Veg";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
        isNonVeg
          ? "bg-red-50 text-red-800 border border-red-200"
          : "bg-emerald-50 text-emerald-900 border border-emerald-200"
      }`}
    >
      <span
        className={`inline-flex h-3 w-3 items-center justify-center rounded-[3px] border ${
          isNonVeg ? "border-red-700" : "border-emerald-700"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isNonVeg ? "bg-red-700" : "bg-emerald-700"
          }`}
        />
      </span>
      {label}
    </span>
  );
};
