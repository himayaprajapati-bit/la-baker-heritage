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
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatReadableDate, getTomorrowDateString } from "../config/business";
import type { OrderRecord, OrderStatus } from "../types";

const NEXT_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "ready_for_pickup", label: "Ready for Pickup" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export const OwnerDashboardPage: React.FC = () => {
  const { localOrders } = useCart();
  const [ownerPin, setOwnerPin] = useState("LBH2026");
  const [unlocked, setUnlocked] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<"all" | "tomorrow" | "kitty_party">("all");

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
        setUnlocked(true);
      }
    } catch {
      // Offline preview fallback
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

  const tomorrowStr = getTomorrowDateString();

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filterMode === "tomorrow") return o.scheduled_date === tomorrowStr;
      if (filterMode === "kitty_party") return o.order_type === "kitty_party";
      return true;
    });
  }, [orders, filterMode, tomorrowStr]);

  // Aggregate kitchen prep quantities for Tomorrow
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

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-8 shadow-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1C3F2D] text-[#C69C4D]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#17281F]">
            La Baker Heritage Owner Portal
          </h1>
          <p className="mt-1.5 text-xs text-[#17281F]/70">
            Enter your Kitchen Owner PIN to view incoming pre-orders for tomorrow, Boisar delivery addresses, COD fees, and Kitty Party menus.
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
              {loading ? "Unlocking..." : "Open Owner Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C3F2D]/15 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3F2D] px-3 py-1 text-xs font-bold text-[#C69C4D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Kitchen &amp; Dispatch Portal • Boisar
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
            Incoming Pre-Orders &amp; Tomorrow&apos;s Kitchen Sheet
          </h1>
          <p className="mt-1 text-xs text-[#17281F]/65">
            {supabaseConnected
              ? "Connected to live Supabase orders database."
              : "Preview Mode: showing orders saved in this browser. Connect Supabase Service Role Key in Netlify to sync all live customer orders."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOwnerOrders(ownerPin)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-4 py-2.5 text-xs font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Sync Orders
        </button>
      </div>

      {/* KPIs */}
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

      {/* Tomorrow Prep Summary */}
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

      {/* Filters */}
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

      {/* Orders List */}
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
                        {order.payment_method === "razorpay"
                          ? "Razorpay Paid"
                          : order.payment_method === "cod"
                            ? `COD (+₹${order.delivery_charge_inr} fee)`
                            : "Pay at Counter"}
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
  );
};
