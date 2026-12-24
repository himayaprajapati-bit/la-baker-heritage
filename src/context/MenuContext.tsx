import React, { createContext, useContext, useEffect, useState } from "react";
import { MENU_ITEMS } from "../data/menuData";
import type { MenuItem } from "../types";

interface MenuContextValue {
  menuItems: MenuItem[];
  loadingMenu: boolean;
  upsertMenuItem: (item: MenuItem, ownerPin: string) => Promise<void>;
  deleteMenuItem: (id: string, ownerPin: string) => Promise<void>;
  resetMenuDefaults: () => void;
}

const MenuContext = createContext<MenuContextValue | undefined>(undefined);
const MENU_STORAGE_KEY = "lbh_menu_catalog_v1";

export function getEffectivePrice(item: MenuItem): number {
  const discount = Math.max(0, Math.min(90, Number(item.discountPercent || 0)));
  if (discount <= 0) return item.priceInr;
  return Math.round(item.priceInr * (1 - discount / 100));
}

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(MENU_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MenuItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return MENU_ITEMS;
  });
  const [loadingMenu, setLoadingMenu] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    } catch {
      // ignore
    }
  }, [menuItems]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingMenu(true);
      try {
        const res = await fetch("/api/menu");
        if (res.ok) {
          const data = (await res.json()) as {
            items?: Array<Record<string, unknown>>;
            supabaseConnected?: boolean;
          };
          if (mounted && data.supabaseConnected && data.items && data.items.length > 0) {
            const mapped: MenuItem[] = data.items.map((row) => ({
              id: String(row.id),
              name: String(row.name),
              category: row.category as MenuItem["category"],
              subCategory: (row.sub_category as string) || undefined,
              dietaryType: row.dietary_type as MenuItem["dietaryType"],
              priceInr: Number(row.price_inr),
              discountPercent: Number(row.discount_percent || 0),
              offerLabel: (row.offer_label as string) || undefined,
              unitLabel: (row.unit_label as string) || "1 Plate",
              weightKg: (row.weight_kg as string) || undefined,
              image: String(row.image || "/images/thali-veg.jpg"),
              audienceTags: Array.isArray(row.audience_tags)
                ? (row.audience_tags as string[])
                : [],
              description: String(row.description || ""),
              includes: Array.isArray(row.includes) ? (row.includes as string[]) : [],
              ingredientsDetail: (row.ingredients_detail as string) || undefined,
              marinationOrNote: (row.marination_or_note as string) || undefined,
              calories: (row.calories as string) || undefined,
              protein: (row.protein as string) || undefined,
              badge: (row.badge as string) || undefined,
              drinkSizes: Array.isArray(row.drink_sizes)
                ? (row.drink_sizes as MenuItem["drinkSizes"])
                : undefined,
              planDuration: (row.plan_duration as MenuItem["planDuration"]) || undefined,
              planDays: row.plan_days ? Number(row.plan_days) : undefined,
            }));
            setMenuItems(mapped);
          }
        }
      } catch {
        // Fallback to local / static catalog
      } finally {
        if (mounted) setLoadingMenu(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const upsertMenuItem = async (item: MenuItem, ownerPin: string) => {
    setMenuItems((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      if (exists) return prev.map((m) => (m.id === item.id ? item : m));
      return [item, ...prev];
    });

    try {
      await fetch("/api/menu", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-owner-pin": ownerPin,
        },
        body: JSON.stringify({
          id: item.id,
          name: item.name,
          category: item.category,
          sub_category: item.subCategory || null,
          dietary_type: item.dietaryType,
          price_inr: item.priceInr,
          discount_percent: item.discountPercent || 0,
          offer_label: item.offerLabel || null,
          unit_label: item.unitLabel || "1 Plate",
          weight_kg: item.weightKg || null,
          image: item.image,
          audience_tags: item.audienceTags,
          description: item.description,
          includes: item.includes,
          ingredients_detail: item.ingredientsDetail || null,
          marination_or_note: item.marinationOrNote || null,
          calories: item.calories || null,
          protein: item.protein || null,
          badge: item.badge || null,
          drink_sizes: item.drinkSizes || null,
          plan_duration: item.planDuration || null,
          plan_days: item.planDays || null,
          is_active: true,
        }),
      });
    } catch {
      // LocalStorage still persisted
    }
  };

  const deleteMenuItem = async (id: string, ownerPin: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch(`/api/menu?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-owner-pin": ownerPin },
      });
    } catch {
      // LocalStorage still persisted
    }
  };

  const resetMenuDefaults = () => {
    localStorage.removeItem(MENU_STORAGE_KEY);
    setMenuItems(MENU_ITEMS);
  };

  return (
    <MenuContext.Provider
      value={{ menuItems, loadingMenu, upsertMenuItem, deleteMenuItem, resetMenuDefaults }}
    >
      {children}
    </MenuContext.Provider>
  );
};

export function useMenu(): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside MenuProvider");
  return ctx;
}
