import React from "react";
import { useNavigate } from "react-router-dom";
import { X, Plus, Minus, Trash2, CalendarClock, ArrowRight, MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BUSINESS_CONFIG, buildWhatsAppUrl, formatReadableDate } from "../config/business";

export const CartDrawer: React.FC = () => {
  const {
    items,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    subtotalInr,
    scheduledDate,
    fulfillmentType,
    paymentMethod,
    deliveryChargeInr,
    totalInr,
  } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const waMessage = [
    `Hello ${BUSINESS_CONFIG.brandName} (Boisar)!`,
    `Pre-Order for: ${formatReadableDate(scheduledDate)}`,
    `Fulfillment: ${fulfillmentType === "home_delivery" ? "Home Delivery" : "Takeaway Pickup"}`,
    `Items:`,
    ...items.map(
      (i) =>
        `• ${i.quantity}x ${i.itemName}${i.variantLabel ? ` (${i.variantLabel})` : ""} = ₹${i.quantity * i.unitPriceInr}`
    ),
    `Subtotal: ₹${subtotalInr}`,
    paymentMethod === "cod" ? `COD Delivery Charge: +₹${deliveryChargeInr}` : "",
    `Total Payable: ₹${totalInr}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF6EE] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1C3F2D]/15 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#1C3F2D]" />
            <div>
              <h2 className="font-serif text-xl font-bold text-[#17281F]">
                Your Pre-Order Basket
              </h2>
              <p className="text-xs text-[#17281F]/65">
                Scheduled for {formatReadableDate(scheduledDate)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-[#17281F]/70 hover:bg-[#F1E9D8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-[#1C3F2D] px-5 py-2 text-xs text-[#FAF6EE] flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[#C69C4D] shrink-0" />
          <span>
            Freshly cooked &amp; dispatched for tomorrow (Home Delivery or Boisar Takeaway).
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="rounded-full bg-[#F1E9D8] p-4 text-[#1C3F2D]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="mt-4 font-serif text-2xl font-bold text-[#17281F]">
                Your basket is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#17281F]/65">
                Add Thalis (₹70–₹200), Microgreen Sprout Salads, Meal Plans, Samosas, Pastas, Cold Drinks, or build a Kitty Party menu.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-sm text-[#17281F]">
                      {item.itemName}
                    </h4>
                    {item.variantLabel && (
                      <p className="mt-0.5 text-xs font-medium text-[#1C3F2D]">
                        {item.variantLabel}
                      </p>
                    )}
                    {item.notes && (
                      <p className="mt-1 text-[11px] text-[#17281F]/60 line-clamp-2">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartKey)}
                    className="text-[#17281F]/40 hover:text-red-600 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-xl border border-[#1C3F2D]/15 bg-[#FAF6EE]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                      className="px-2.5 py-1 text-[#1C3F2D] hover:bg-[#F1E9D8] rounded-l-xl cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-[#17281F]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                      className="px-2.5 py-1 text-[#1C3F2D] hover:bg-[#F1E9D8] rounded-r-xl cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-sm font-bold text-[#1C3F2D]">
                    ₹{(item.quantity * item.unitPriceInr).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#1C3F2D]/15 bg-white p-5 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#17281F]/75">
                <span>Items Subtotal</span>
                <span>₹{subtotalInr.toLocaleString("en-IN")}</span>
              </div>
              {paymentMethod === "cod" && (
                <div className="flex justify-between text-[#C85A2B] font-medium">
                  <span>COD Extra Delivery Charge</span>
                  <span>+₹{BUSINESS_CONFIG.codExtraDeliveryChargeInr}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-base font-bold text-[#1C3F2D]">
                <span>Estimated Total</span>
                <span>₹{totalInr.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                navigate("/checkout");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C3F2D] px-4 py-3 text-sm font-bold text-[#FAF6EE] transition hover:bg-[#132B1F] cursor-pointer"
            >
              Proceed to Tomorrow Pre-Order Checkout
              <ArrowRight className="h-4 w-4 text-[#C69C4D]" />
            </button>

            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" />
              Or Send This Basket Directly on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
