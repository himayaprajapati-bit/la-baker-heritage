import React from "react";
import { MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG, buildWhatsAppUrl } from "../config/business";
import { useCart } from "../context/CartContext";

export const WhatsAppFloat: React.FC = () => {
  const { items, subtotalInr, scheduledDate, fulfillmentType } = useCart();

  const message =
    items.length > 0
      ? [
          `Hello ${BUSINESS_CONFIG.brandName} (Boisar)!`,
          `I want to order for ${scheduledDate} (${fulfillmentType === "home_delivery" ? "Home Delivery" : "Takeaway"}):`,
          ...items.map(
            (i) =>
              `• ${i.quantity}x ${i.itemName}${i.variantLabel ? ` (${i.variantLabel})` : ""} - ₹${i.quantity * i.unitPriceInr}`
          ),
          `Subtotal: ₹${subtotalInr}`,
        ].join("\n")
      : `Hello ${BUSINESS_CONFIG.brandName} (Boisar)! I would like to pre-order food / tiffin for tomorrow.`;

  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order or Chat via WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1FAF54] px-4 py-3 text-sm font-bold text-white shadow-xl ring-4 ring-white/80 transition hover:scale-105 hover:bg-[#199647]"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
};
