import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Truck, Store, MessageCircle, RefreshCw, PackageCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { BUSINESS_CONFIG, buildWhatsAppUrl, formatReadableDate, getTomorrowDateString } from "../config/business";
import type { OrderRecord } from "../types";

const STATUS_BADGES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  preparing: "bg-blue-100 text-blue-900 border-blue-200",
  ready_for_pickup: "bg-indigo-100 text-indigo-900 border-indigo-200",
  out_for_delivery: "bg-purple-100 text-purple-900 border-purple-200",
  delivered: "bg-emerald-700 text-white border-emerald-800",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

export const OrdersPage: React.FC = () => {
  const { user, session } = useAuth();
  const { localOrders } = useCart();
  const [remoteOrders, setRemoteOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    if (!user || !session?.access_token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?userId=${encodeURIComponent(user.id)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { orders?: OrderRecord[] };
        if (data.orders) setRemoteOrders(data.orders);
      }
    } catch {
      // fallback to localOrders
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.id, session?.access_token]);

  const combinedOrders = React.useMemo(() => {
    const map = new Map<string, OrderRecord>();
    for (const o of remoteOrders) map.set(o.order_code, o);
    for (const o of localOrders) {
      if (!map.has(o.order_code)) map.set(o.order_code, o);
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [remoteOrders, localOrders]);

  const tomorrowStr = getTomorrowDateString();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C3F2D]/12 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EE] px-3 py-1 text-xs font-bold text-[#1C3F2D] border border-[#C69C4D]/40">
            <CalendarClock className="h-3.5 w-3.5 text-[#C85A2B]" />
            Customer Pre-Order Tracker
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
            My Scheduled Pre-Orders
          </h1>
          <p className="mt-1 text-sm text-[#17281F]/70">
            View your pre-ordered food for tomorrow, payment status, and live kitchen progress.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 rounded-xl border border-[#1C3F2D]/20 bg-white px-4 py-2 text-xs font-bold text-[#1C3F2D] hover:bg-[#F1E9D8] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Status
        </button>
      </div>

      {combinedOrders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#1C3F2D]/15 bg-white p-12 text-center">
          <PackageCheck className="mx-auto h-10 w-10 text-[#1C3F2D]/50" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-[#17281F]">
            No pre-orders yet
          </h2>
          <p className="mt-1 text-sm text-[#17281F]/65">
            Pre-order your thali, microgreen sprout salad, snacks, or kitty party menu today for fresh delivery tomorrow!
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-xl bg-[#1C3F2D] px-5 py-3 text-sm font-bold text-[#FAF6EE]"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {combinedOrders.map((order) => {
            const isForTomorrow = order.scheduled_date === tomorrowStr;
            return (
              <div
                key={order.order_code}
                className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1C3F2D]/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#1C3F2D]">
                        {order.order_code}
                      </span>
                      {isForTomorrow && (
                        <span className="rounded-full bg-[#C69C4D] px-2.5 py-0.5 text-[11px] font-bold text-[#132B1F]">
                          Scheduled for Tomorrow
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGES[order.status] || STATUS_BADGES.pending
                        }`}
                      >
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#17281F]">
                      {formatReadableDate(order.scheduled_date)} • {order.meal_slot}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold text-[#1C3F2D]">
                      ₹{order.total_inr}
                    </div>
                    <div className="text-xs font-medium text-[#17281F]/65">
                      {order.payment_method === "razorpay"
                        ? `Razorpay Online • Paid${order.delivery_charge_inr > 0 ? ` (incl. ₹${order.delivery_charge_inr.toFixed(2)} delivery)` : ""}`
                        : order.payment_method === "cod"
                          ? `COD (incl. ₹${order.delivery_charge_inr.toFixed(2)} delivery)`
                          : "Pay at Takeaway Counter (₹0.00 delivery)"}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#17281F]/55">
                      Ordered Items
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {order.order_items?.map((item) => (
                        <li key={item.id} className="flex justify-between gap-2">
                          <span>
                            {item.quantity} × {item.item_name}
                            {item.variant_label ? ` (${item.variant_label})` : ""}
                          </span>
                          <span className="font-semibold">₹{item.line_total_inr}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#FAF6EE] p-4 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-[#1C3F2D]">
                      {order.fulfillment_type === "home_delivery" ? (
                        <>
                          <Truck className="h-4 w-4" /> Home Delivery ({order.boisar_area})
                        </>
                      ) : (
                        <>
                          <Store className="h-4 w-4" /> Takeaway Pickup (Boisar)
                        </>
                      )}
                    </div>
                    <p className="text-[#17281F]/75">{order.delivery_address}</p>
                    {order.special_instructions && (
                      <p className="text-[#C85A2B]">
                        Note: {order.special_instructions}
                      </p>
                    )}
                    <div className="pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          `Hi ${BUSINESS_CONFIG.brandName}, checking on my Pre-Order #${order.order_code} for ${formatReadableDate(order.scheduled_date)}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:underline"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Message Kitchen on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
