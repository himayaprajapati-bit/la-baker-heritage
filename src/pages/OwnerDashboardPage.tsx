import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  ChefHat,
  RefreshCw,
  MessageCircle,
  Truck,
  Store,
  Lock,
  CalendarClock,
  UtensilsCrossed,
  Users,
  Plus,
  Pencil,
  Trash2,
  Tag,
  Scale,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { getEffectivePrice, useMenu } from "../context/MenuContext";
import { formatReadableDate, getTomorrowDateString } from "../config/business";
import type {
  DietaryType,
  MenuCategory,
  MenuItem,
  OrderRecord,
  OrderStatus,
  UserProfile,
} from "../types";

const NEXT_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "ready_for_pickup", label: "Ready for Pickup" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const IMAGE_PRESETS = [
  { label: "Veg Thali", value: "/images/thali-veg.jpg" },
  { label: "Royal Heritage Thali", value: "/images/hero-thali.jpg" },
  { label: "Non-Veg Chicken Thali", value: "/images/thali-nonveg.jpg" },
  { label: "Tiffin Meal Plan Box", value: "/images/meal-plan-tiffin.jpg" },
  { label: "Microgreen Veg Sprout Salad", value: "/images/salad-veg-sprout.jpg" },
  { label: "Microgreen Chicken Salad", value: "/images/salad-chicken-sprout.jpg" },
  { label: "Samosas & Chutneys", value: "/images/samosa-platter.jpg" },
  { label: "Amul Butter Pav Bhaji", value: "/images/pav-bhaji.jpg" },
  { label: "White Sauce Alfredo Pasta", value: "/images/pasta-white.jpg" },
  { label: "Green Pesto Pasta", value: "/images/pasta-green.jpg" },
  { label: "Chilled Cold Drinks", value: "/images/cold-drinks.jpg" },
  { label: "Kitty Party Feast", value: "/images/kitty-party-feast.jpg" },
];

type OwnerTab = "orders" | "cuisines" | "customers";

interface CustomerCrmRow {
  key: string;
  name: string;
  phone: string;
  email: string;
  segment: string;
  boisarArea: string;
  address: string;
  orders: OrderRecord[];
  totalSpent: number;
  lastOrderAt: string;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  category: "thalis" as MenuCategory,
  subCategory: "",
  dietaryType: "veg" as DietaryType,
  priceInr: 120,
  discountPercent: 0,
  offerLabel: "",
  unitLabel: "1 Plate",
  weightKg: "0.45 Kg",
  image: "/images/thali-veg.jpg",
  description: "",
  ingredientsDetail: "",
  audienceTagsText: "Office Workers, College Students",
};

export const OwnerDashboardPage: React.FC = () => {
  const { localOrders } = useCart();
  const { menuItems, upsertMenuItem, deleteMenuItem, resetMenuDefaults } = useMenu();

  const [ownerPin, setOwnerPin] = useState("LBH2026");
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<OwnerTab>("orders");

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<"all" | "tomorrow" | "kitty_party">("all");

  // Cuisine CMS state
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [cmsSavedMsg, setCmsSavedMsg] = useState<string | null>(null);
  const [menuSearch, setMenuSearch] = useState("");

  // Customer CRM state
  const [customerSearch, setCustomerSearch] = useState("");
  const [expandedCustomerKey, setExpandedCustomerKey] = useState<string | null>(null);

  const loadOwnerOrders = async (pinToUse = ownerPin) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders?scope=owner", {
        headers: { "x-owner-pin": pinToUse },
      });
      if (res.status === 401) {
        setErrorMsg("Invalid Owner Access PIN (default: LBH2026).");
        setUnlocked(false);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as {
        orders?: OrderRecord[];
        profiles?: UserProfile[];
        supabaseConnected?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to fetch orders.");
      } else {
        setSupabaseConnected(Boolean(data.supabaseConnected));
        const remote = data.orders ?? [];
        const merged = new Map<string, OrderRecord>();
        for (const o of remote) merged.set(o.order_code, o);
        for (const o of localOrders) {
          if (!merged.has(o.order_code)) merged.set(o.order_code, o);
        }
        setOrders(Array.from(merged.values()));
        setProfiles(data.profiles ?? []);
        setUnlocked(true);
      }
    } catch {
      setOrders(localOrders);
      setUnlocked(true);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (!supabaseConnected) return;

    await fetch("/api/orders", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-owner-pin": ownerPin,
      },
      body: JSON.stringify({ orderId, status: nextStatus }),
    });
  };

  const handleSaveCuisine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;

    const existing = formState.id
      ? menuItems.find((m) => m.id === formState.id)
      : undefined;

    const itemToSave: MenuItem = {
      ...(existing ?? {}),
      id: formState.id || `custom-${Date.now()}`,
      name: formState.name.trim(),
      category: formState.category,
      subCategory: formState.subCategory.trim() || existing?.subCategory || "Owner Special",
      dietaryType: formState.dietaryType,
      priceInr: Math.max(1, Number(formState.priceInr) || 0),
      discountPercent: Math.max(0, Math.min(90, Number(formState.discountPercent) || 0)),
      offerLabel: formState.offerLabel.trim() || undefined,
      unitLabel: formState.unitLabel.trim() || "1 Plate",
      weightKg: formState.weightKg.trim() || undefined,
      image: formState.image.trim() || "/images/thali-veg.jpg",
      description: formState.description.trim() || "Freshly prepared at La Baker Heritage, Boisar.",
      ingredientsDetail: formState.ingredientsDetail.trim() || undefined,
      includes:
        formState.ingredientsDetail.trim()
          ? formState.ingredientsDetail
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : existing?.includes ?? [],
      audienceTags: formState.audienceTagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    await upsertMenuItem(itemToSave, ownerPin);
    setCmsSavedMsg(
      formState.id
        ? `Updated "${itemToSave.name}" — changes are now live on the storefront!`
        : `Added "${itemToSave.name}" to the live storefront menu!`
    );
    setFormState(EMPTY_FORM);
    setTimeout(() => setCmsSavedMsg(null), 3500);
  };

  const handleEditCuisine = (item: MenuItem) => {
    setFormState({
      id: item.id,
      name: item.name,
      category: item.category,
      subCategory: item.subCategory || "",
      dietaryType: item.dietaryType,
      priceInr: item.priceInr,
      discountPercent: item.discountPercent || 0,
      offerLabel: item.offerLabel || "",
      unitLabel: item.unitLabel || "1 Plate",
      weightKg: item.weightKg || "",
      image: item.image,
      description: item.description,
      ingredientsDetail: item.ingredientsDetail || item.includes.join(", "),
      audienceTagsText: item.audienceTags.join(", "),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tomorrowStr = getTomorrowDateString();

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filterMode === "tomorrow") return o.scheduled_date === tomorrowStr;
      if (filterMode === "kitty_party") return o.order_type === "kitty_party";
      return true;
    });
  }, [orders, filterMode, tomorrowStr]);

  const tomorrowPrepSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      if (o.scheduled_date !== tomorrowStr || o.status === "cancelled") continue;
      for (const item of o.order_items ?? []) {
        const label = `${item.item_name}${item.variant_label ? ` (${item.variant_label})` : ""}`;
        counts.set(label, (counts.get(label) || 0) + item.quantity);
      }
    }
    return Array.from(counts.entries());
  }, [orders, tomorrowStr]);

  const totalRevenue = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => s + Number(o.total_inr || 0), 0),
    [filteredOrders]
  );

  // Build Customer CRM directory from Supabase profiles + all order records
  const customerDirectory = useMemo<CustomerCrmRow[]>(() => {
    const map = new Map<string, CustomerCrmRow>();

    for (const p of profiles) {
      const key = p.phone || p.email || p.id;
      map.set(key, {
        key,
        name: p.full_name || "Registered Customer",
        phone: p.phone || "—",
        email: p.email || "—",
        segment: p.customer_segment || "office",
        boisarArea: p.boisar_area || "Boisar",
        address: p.default_address || "—",
        orders: [],
        totalSpent: 0,
        lastOrderAt: "",
      });
    }

    for (const o of orders) {
      const key = o.customer_phone || o.user_id || o.customer_name;
      const existing = map.get(key) ?? {
        key,
        name: o.customer_name,
        phone: o.customer_phone,
        email: o.customer_email || "—",
        segment: o.customer_segment || "office",
        boisarArea: o.boisar_area || "Boisar",
        address: o.delivery_address || "—",
        orders: [],
        totalSpent: 0,
        lastOrderAt: o.created_at,
      };
      existing.orders.push(o);
      if (o.status !== "cancelled") {
        existing.totalSpent += Number(o.total_inr || 0);
      }
      if (!existing.lastOrderAt || o.created_at > existing.lastOrderAt) {
        existing.lastOrderAt = o.created_at;
        existing.address = o.delivery_address || existing.address;
        existing.boisarArea = o.boisar_area || existing.boisarArea;
      }
      map.set(key, existing);
    }

    const q = customerSearch.trim().toLowerCase();
    return Array.from(map.values())
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.boisarArea.toLowerCase().includes(q) ||
          c.segment.toLowerCase().includes(q)
      )
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }, [profiles, orders, customerSearch]);

  const filteredCatalog = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.offerLabel || "").toLowerCase().includes(q)
    );
  }, [menuItems, menuSearch]);

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-8 shadow-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1C3F2D] text-[#C69C4D]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#17281F]">
            La Baker Heritage Backend Portal
          </h1>
          <p className="mt-1.5 text-xs text-[#17281F]/70">
            Manage tomorrow&apos;s pre-orders, add/remove cuisines with unit/Kg, pricing, offers &amp; discounts, and view full customer order history profiles.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOwnerOrders(ownerPin);
            }}
            className="mt-6 space-y-3 text-left"
          >
            <label className="block">
              <span className="text-xs font-semibold text-[#17281F]/75">
                Owner Access PIN (Default: LBH2026)
              </span>
              <input
                type="password"
                value={ownerPin}
                onChange={(e) => setOwnerPin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-4 py-2.5 text-sm font-semibold"
              />
            </label>
            {errorMsg && <p className="text-xs font-semibold text-red-700">{errorMsg}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1C3F2D] px-4 py-3 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
            >
              {loading ? "Unlocking..." : "Open Backend Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C3F2D]/15 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3F2D] px-3 py-1 text-xs font-bold text-[#C69C4D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Backend Dashboard • Boisar, District Palghar
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
            Kitchen Orders, Cuisine CMS &amp; Customer CRM
          </h1>
          <p className="mt-1 text-xs text-[#17281F]/65">
            {supabaseConnected
              ? "Connected to live Supabase database."
              : "Preview Sync Mode: orders, cuisine changes, offers, and customer history sync locally until Supabase Service Role Key is connected in Netlify."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOwnerOrders(ownerPin)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-4 py-2.5 text-xs font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Sync Live Data
        </button>
      </div>

      {/* Main Backend Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold transition cursor-pointer ${
            activeTab === "orders"
              ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-md"
              : "bg-white text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#C69C4D]"
          }`}
        >
          <ChefHat className="h-4 w-4 text-[#C69C4D]" />
          Pre-Orders &amp; Kitchen Prep ({orders.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cuisines")}
          className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold transition cursor-pointer ${
            activeTab === "cuisines"
              ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-md"
              : "bg-white text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#C69C4D]"
          }`}
        >
          <UtensilsCrossed className="h-4 w-4 text-[#C69C4D]" />
          Cuisine, Unit/Kg, Price &amp; Offers ({menuItems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("customers")}
          className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold transition cursor-pointer ${
            activeTab === "customers"
              ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-md"
              : "bg-white text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#C69C4D]"
          }`}
        >
          <Users className="h-4 w-4 text-[#C69C4D]" />
          Customers History &amp; Profiles ({customerDirectory.length})
        </button>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: INCOMING ORDERS & TOMORROW PREP                            */}
      {/* ================================================================= */}
      {activeTab === "orders" && (
        <div>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-4">
              <div className="text-xs font-semibold text-[#17281F]/60">Total Orders</div>
              <div className="mt-1 text-2xl font-bold text-[#1C3F2D]">{filteredOrders.length}</div>
            </div>
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-4">
              <div className="text-xs font-semibold text-[#17281F]/60">Tomorrow Pre-Orders</div>
              <div className="mt-1 text-2xl font-bold text-[#C85A2B]">
                {orders.filter((o) => o.scheduled_date === tomorrowStr).length}
              </div>
            </div>
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-4">
              <div className="text-xs font-semibold text-[#17281F]/60">Order Value</div>
              <div className="mt-1 text-2xl font-bold text-[#1C3F2D]">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-4">
              <div className="text-xs font-semibold text-[#17281F]/60">Kitty Party Bookings</div>
              <div className="mt-1 text-2xl font-bold text-[#1C3F2D]">
                {orders.filter((o) => o.order_type === "kitty_party").length}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-[#C69C4D]/50 bg-[#FAF6EE] p-6">
            <div className="flex items-center gap-2 font-serif text-2xl font-bold text-[#1C3F2D]">
              <ChefHat className="h-6 w-6 text-[#C85A2B]" />
              <span>Kitchen Prep Totals for Tomorrow ({formatReadableDate(tomorrowStr)})</span>
            </div>
            {tomorrowPrepSummary.length === 0 ? (
              <p className="mt-2 text-sm text-[#17281F]/65">
                No orders scheduled for tomorrow yet.
              </p>
            ) : (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {tomorrowPrepSummary.map(([name, qty]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm border border-[#1C3F2D]/10"
                  >
                    <span className="font-medium text-[#17281F]">{name}</span>
                    <span className="rounded-lg bg-[#1C3F2D] px-2.5 py-0.5 text-xs font-bold text-[#C69C4D]">
                      × {qty}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Incoming Orders" },
              { id: "tomorrow", label: "Tomorrow Only" },
              { id: "kitty_party", label: "Kitty Party Orders" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id as typeof filterMode)}
                className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                  filterMode === f.id
                    ? "bg-[#1C3F2D] text-[#FAF6EE]"
                    : "bg-white text-[#17281F] border border-[#1C3F2D]/15"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#1C3F2D]/15 bg-white p-10 text-center text-sm text-[#17281F]/65">
                No orders match this filter yet.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const cleanPhone = order.customer_phone.replace(/[^\d]/g, "");
                const customerWaHref = `https://wa.me/${
                  cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`
                }?text=${encodeURIComponent(
                  `Hello ${order.customer_name}, this is La Baker Heritage (Boisar) confirming your pre-order ${order.order_code} for ${formatReadableDate(order.scheduled_date)}.`
                )}`;

                return (
                  <div
                    key={order.order_code}
                    className="rounded-2xl border border-[#1C3F2D]/15 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1C3F2D]/10 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#1C3F2D]">
                            {order.order_code}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EE] px-2.5 py-0.5 text-xs font-semibold text-[#1C3F2D] border border-[#C69C4D]/40">
                            <CalendarClock className="h-3 w-3" />
                            {formatReadableDate(order.scheduled_date)} • {order.meal_slot}
                          </span>
                        </div>
                        <div className="mt-1 text-base font-bold text-[#17281F]">
                          {order.customer_name} • {order.customer_phone}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#17281F]/70">
                          {order.fulfillment_type === "home_delivery" ? (
                            <>
                              <Truck className="h-3.5 w-3.5 text-[#1C3F2D]" />
                              Home Delivery ({order.boisar_area}): {order.delivery_address}
                            </>
                          ) : (
                            <>
                              <Store className="h-3.5 w-3.5 text-[#1C3F2D]" />
                              Takeaway Pickup at Boisar Kitchen
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <div className="text-lg font-bold text-[#1C3F2D]">
                            ₹{order.total_inr}
                          </div>
                          <div className="text-[11px] font-semibold text-[#17281F]/65">
                            {order.payment_method === "razorpay" ? "Razorpay Paid" : order.payment_method === "cod" ? "COD Due" : "Pay at Counter"}{" "}
                            {order.delivery_charge_inr > 0 ? `(incl. ₹${order.delivery_charge_inr} delivery)` : "(₹0 delivery)"}
                          </div>
                        </div>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded-xl border border-[#1C3F2D]/25 bg-[#FAF6EE] px-3 py-2 text-xs font-bold text-[#1C3F2D]"
                        >
                          {NEXT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        <a
                          href={customerWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1FAF54] px-3 py-2 text-xs font-bold text-white hover:bg-[#199647]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {order.order_items?.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-lg bg-[#FAF6EE] px-3 py-1 text-xs font-medium text-[#17281F] border border-[#1C3F2D]/10"
                        >
                          <strong>{item.quantity}×</strong> {item.item_name}
                          {item.variant_label ? ` (${item.variant_label})` : ""} — ₹
                          {item.line_total_inr}
                        </span>
                      ))}
                    </div>

                    {order.special_instructions && (
                      <p className="mt-2 text-xs font-medium text-[#C85A2B]">
                        Instructions: {order.special_instructions}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: CUISINE & MENU CMS (ADD / REMOVE / PRICE / UNIT / KG / OFFER / DISCOUNT) */}
      {/* ================================================================= */}
      {activeTab === "cuisines" && (
        <div className="mt-6 space-y-8">
          <form
            onSubmit={handleSaveCuisine}
            className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C3F2D]/10 pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                  {formState.id ? "Edit Cuisine Item" : "Add New Cuisine / Dish"}
                </h2>
                <p className="text-xs text-[#17281F]/65">
                  Configure dish details, ingredients, MRP price, unit, weight in Kg/ml, offer label &amp; discount %.
                </p>
              </div>
              {formState.id && (
                <button
                  type="button"
                  onClick={() => setFormState(EMPTY_FORM)}
                  className="rounded-xl border border-[#1C3F2D]/20 px-3 py-1.5 text-xs font-bold text-[#17281F] cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#17281F]/75">Cuisine / Dish Name *</span>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g. Heritage Special Mutton Biryani"
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Category</span>
                <select
                  value={formState.category}
                  onChange={(e) =>
                    setFormState({ ...formState, category: e.target.value as MenuCategory })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                >
                  <option value="thalis">Thalis (₹70–₹200)</option>
                  <option value="meal_plans">Weekly &amp; Monthly Plans</option>
                  <option value="microgreen_salads">Microgreen Salads</option>
                  <option value="samosas">Starters &amp; Samosas</option>
                  <option value="pav_bhaji">Pav Bhaji</option>
                  <option value="pastas">White &amp; Green Pastas</option>
                  <option value="cold_drinks">Cold Drinks</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Dietary Type</span>
                <select
                  value={formState.dietaryType}
                  onChange={(e) =>
                    setFormState({ ...formState, dietaryType: e.target.value as DietaryType })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                >
                  <option value="veg">Pure Veg</option>
                  <option value="non_veg">Non-Veg</option>
                  <option value="vegan">Vegan / Zero-Oil</option>
                  <option value="jain">Jain</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Price (MRP ₹) *</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={formState.priceInr}
                  onChange={(e) =>
                    setFormState({ ...formState, priceInr: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm font-semibold"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Discount (%)</span>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={formState.discountPercent}
                  onChange={(e) =>
                    setFormState({ ...formState, discountPercent: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm font-semibold"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">
                  Offer Badge Text
                </span>
                <input
                  type="text"
                  value={formState.offerLabel}
                  onChange={(e) => setFormState({ ...formState, offerLabel: e.target.value })}
                  placeholder="e.g. 15% OFF Today"
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>

              <div className="rounded-xl bg-[#FAF6EE] p-3 border border-[#C69C4D]/40 flex flex-col justify-center">
                <span className="text-[11px] font-semibold text-[#17281F]/60">
                  Final Selling Price
                </span>
                <span className="text-xl font-bold text-[#1C3F2D]">
                  ₹
                  {Math.round(
                    formState.priceInr * (1 - (formState.discountPercent || 0) / 100)
                  )}
                </span>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Unit (e.g. Plate / Box / Thali)</span>
                <input
                  type="text"
                  value={formState.unitLabel}
                  onChange={(e) => setFormState({ ...formState, unitLabel: e.target.value })}
                  placeholder="e.g. 1 Thali / 1 Bowl / 2 pcs"
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Weight / Size (Kg / g / ml)</span>
                <input
                  type="text"
                  value={formState.weightKg}
                  onChange={(e) => setFormState({ ...formState, weightKg: e.target.value })}
                  placeholder="e.g. 0.5 Kg / 1 Kg / 500 ml"
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#17281F]/75">Cuisine Photo Preset</span>
                <select
                  value={formState.image}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label} ({p.value})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#17281F]/75">
                  Ingredients &amp; Hover Details (comma-separated)
                </span>
                <textarea
                  rows={2}
                  value={formState.ingredientsDetail}
                  onChange={(e) =>
                    setFormState({ ...formState, ingredientsDetail: e.target.value })
                  }
                  placeholder="e.g. Basmati Rice, Fresh Paneer, Cashew Gravy, Butter Phulka, Mint Raita"
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2 text-sm"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#17281F]/75">Short Description</span>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Describe taste, freshness & serving style..."
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2 text-sm"
                />
              </label>
            </div>

            {cmsSavedMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                {cmsSavedMsg}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-5 py-3 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#C69C4D]" />
                {formState.id ? "Update Cuisine on Live Menu" : "Add Cuisine to Live Menu"}
              </button>

              <button
                type="button"
                onClick={resetMenuDefaults}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C3F2D]/20 px-4 py-2.5 text-xs font-semibold text-[#17281F]/75 hover:bg-[#FAF6EE] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default Menu
              </button>
            </div>
          </form>

          {/* Existing Cuisine Table */}
          <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1C3F2D]/10">
              <h3 className="font-serif text-2xl font-bold text-[#17281F]">
                Live Menu Inventory ({filteredCatalog.length} items)
              </h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17281F]/40" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search dish or offer..."
                  className="w-full rounded-xl border border-[#1C3F2D]/20 py-2 pl-9 pr-3 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1C3F2D]/12 text-[#17281F]/60 uppercase tracking-wider">
                    <th className="py-3 pr-3">Dish</th>
                    <th className="py-3 pr-3">Category</th>
                    <th className="py-3 pr-3">Unit / Kg</th>
                    <th className="py-3 pr-3">MRP → Final</th>
                    <th className="py-3 pr-3">Offer / Discount</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C3F2D]/8">
                  {filteredCatalog.map((item) => {
                    const effective = getEffectivePrice(item);
                    return (
                      <tr key={item.id} className="hover:bg-[#FAF6EE]/60">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-11 w-14 rounded-lg object-cover shrink-0"
                            />
                            <div>
                              <div className="font-bold text-[#17281F]">{item.name}</div>
                              <div className="text-[11px] text-[#17281F]/60 line-clamp-1 max-w-xs">
                                {item.ingredientsDetail || item.includes.join(", ")}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3 capitalize">{item.category.replace("_", " ")}</td>
                        <td className="py-3 pr-3">
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF6EE] px-2 py-0.5 font-semibold text-[#1C3F2D] border border-[#1C3F2D]/10">
                            <Scale className="h-3 w-3 text-[#C69C4D]" />
                            {[item.unitLabel || "1 Plate", item.weightKg]
                              .filter(Boolean)
                              .join(" • ")}
                          </span>
                        </td>
                        <td className="py-3 pr-3 font-bold text-[#1C3F2D]">
                          {effective < item.priceInr ? (
                            <span>
                              <span className="line-through text-[#17281F]/40 mr-1">
                                ₹{item.priceInr}
                              </span>
                              ₹{effective}
                            </span>
                          ) : (
                            `₹${item.priceInr}`
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          {item.offerLabel || (item.discountPercent ?? 0) > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#C85A2B]/15 px-2.5 py-0.5 font-bold text-[#C85A2B]">
                              <Tag className="h-3 w-3" />
                              {item.offerLabel || `${item.discountPercent}% OFF`}
                            </span>
                          ) : (
                            <span className="text-[#17281F]/40">—</span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditCuisine(item)}
                              className="rounded-lg border border-[#1C3F2D]/20 p-1.5 text-[#1C3F2D] hover:bg-[#F1E9D8] cursor-pointer"
                              title="Edit cuisine, price, unit/kg, offer or discount"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMenuItem(item.id, ownerPin)}
                              className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                              title="Remove cuisine"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: CUSTOMERS HISTORY & PROFILES CRM                           */}
      {/* ================================================================= */}
      {activeTab === "customers" && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1C3F2D]/15 bg-white p-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                Customers History &amp; Profile Directory
              </h2>
              <p className="text-xs text-[#17281F]/65">
                Every customer profile, Boisar delivery address, segment, lifetime spend, and full order history.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17281F]/40" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customer name, phone, area..."
                className="w-full rounded-xl border border-[#1C3F2D]/20 py-2 pl-9 pr-3 text-xs"
              />
            </div>
          </div>

          {customerDirectory.length === 0 ? (
            <div className="rounded-2xl border border-[#1C3F2D]/15 bg-white p-12 text-center text-sm text-[#17281F]/65">
              No customer records found yet. Customer profiles and history appear automatically as users register and place pre-orders.
            </div>
          ) : (
            <div className="space-y-4">
              {customerDirectory.map((cust) => {
                const isExpanded = expandedCustomerKey === cust.key;
                const cleanPhone = cust.phone.replace(/[^\d]/g, "");
                const waUrl = cleanPhone
                  ? `https://wa.me/${cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`}`
                  : null;

                return (
                  <div
                    key={cust.key}
                    className="rounded-2xl border border-[#1C3F2D]/15 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-xl font-bold text-[#17281F]">
                            {cust.name}
                          </h3>
                          <span className="rounded-full bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#1C3F2D] border border-[#C69C4D]/40">
                            {cust.segment.replace("_", " ")}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-[#17281F]/75">
                          Phone: <strong>{cust.phone}</strong> • Email: {cust.email}
                        </div>
                        <div className="mt-0.5 text-xs text-[#17281F]/65">
                          Boisar Area: <strong>{cust.boisarArea}</strong> • Address: {cust.address}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-xl bg-[#FAF6EE] px-3.5 py-2 text-center border border-[#1C3F2D]/10">
                          <div className="text-[10px] font-semibold text-[#17281F]/60">Orders</div>
                          <div className="text-base font-bold text-[#1C3F2D]">
                            {cust.orders.length}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#FAF6EE] px-3.5 py-2 text-center border border-[#1C3F2D]/10">
                          <div className="text-[10px] font-semibold text-[#17281F]/60">
                            Total Spend
                          </div>
                          <div className="text-base font-bold text-[#C85A2B]">
                            ₹{cust.totalSpent.toLocaleString("en-IN")}
                          </div>
                        </div>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1FAF54] px-3 py-2 text-xs font-bold text-white hover:bg-[#199647]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Chat
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCustomerKey(isExpanded ? null : cust.key)
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-[#1C3F2D]/20 px-3 py-2 text-xs font-bold text-[#1C3F2D] hover:bg-[#FAF6EE] cursor-pointer"
                        >
                          Order History
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 border-t border-[#1C3F2D]/10 pt-4 space-y-2.5">
                        {cust.orders.length === 0 ? (
                          <p className="text-xs text-[#17281F]/60">
                            Registered profile — no orders placed yet.
                          </p>
                        ) : (
                          cust.orders.map((ord) => (
                            <div
                              key={ord.order_code}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF6EE] p-3 text-xs border border-[#1C3F2D]/10"
                            >
                              <div>
                                <span className="font-mono font-bold text-[#1C3F2D]">
                                  {ord.order_code}
                                </span>{" "}
                                • {formatReadableDate(ord.scheduled_date)} •{" "}
                                <span className="capitalize">{ord.status.replace(/_/g, " ")}</span>
                                <div className="mt-0.5 text-[#17281F]/70">
                                  {ord.order_items
                                    ?.map((i) => `${i.quantity}× ${i.item_name}`)
                                    .join(", ")}
                                </div>
                              </div>
                              <div className="font-bold text-[#1C3F2D]">
                                ₹{ord.total_inr} ({ord.payment_method.toUpperCase()})
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
