import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, Phone, MessageCircle, Truck, Store } from "lucide-react";
import { BUSINESS_CONFIG, buildWhatsAppUrl } from "../config/business";

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t-4 border-[#C69C4D] bg-gradient-to-b from-[#163324] to-[#0F241A] text-[#FAF6EE]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pb-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="inline-flex items-center gap-3.5 rounded-2xl bg-[#FAF6EE] p-3 pr-4 text-[#17281F] shadow-xl ring-2 ring-[#C69C4D]">
              <div className="h-18 w-18 shrink-0 rounded-full bg-white p-0.5 shadow-sm ring-2 ring-[#1C3F2D]">
                <img
                  src="/logo.png"
                  alt="La Baker Heritage"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold leading-tight text-[#1C3F2D]">
                  La Baker Heritage
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-[#C85A2B]">
                  Boisar, District Palghar
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#FAF6EE]/85">
              Fresh daily tiffins for college students, school children &amp; office teams, dietician-crafted microgreen sprout salads for hospitals &amp; gyms, snacks, cold drinks, and bespoke Kitty Party catering.
            </p>
          </div>

          {/* Address & Hours */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#C69C4D]">
              Boisar Kitchen &amp; Takeaway
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#FAF6EE]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C69C4D]" />
                <span>{BUSINESS_CONFIG.fullAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C69C4D]" />
                <span>Takeaway &amp; Delivery: {BUSINESS_CONFIG.takeawayTiming}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C69C4D]" />
                <span>{BUSINESS_CONFIG.whatsappDisplay}</span>
              </li>
            </ul>
          </div>

          {/* Fulfillment & Payments */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#C69C4D]">
              Delivery &amp; Payment Options
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF6EE]/80">
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#C69C4D]" />
                Home Delivery across Boisar (₹45.00 pre-order fee)
              </li>
              <li className="flex items-center gap-2">
                <Store className="h-4 w-4 text-[#C69C4D]" />
                Self Takeaway from Boisar Kitchen (₹0.00 fee)
              </li>
              <li>• Online Payment via Razorpay (UPI / Card / NetBanking)</li>
              <li>• Cash on Delivery available</li>
            </ul>
          </div>

          {/* Quick Links & WhatsApp */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#C69C4D]">Quick Links</h4>
            <div className="mt-4 flex flex-col space-y-2 text-sm text-[#FAF6EE]/80">
              <Link to="/checkout" className="hover:text-[#C69C4D]">
                Tomorrow Pre-Order Checkout
              </Link>
              <Link to="/orders" className="hover:text-[#C69C4D]">
                Track My Pre-Orders
              </Link>
              <Link to="/account" className="hover:text-[#C69C4D]">
                Customer Sign In / Register
              </Link>
              <Link to="/owner" className="hover:text-[#C69C4D]">
                Owner Order Dashboard
              </Link>
            </div>
            <a
              href={buildWhatsAppUrl(
                `Hi ${BUSINESS_CONFIG.brandName}, I want to enquire about tomorrow's tiffin / food order in Boisar.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Chat &amp; Order on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#FAF6EE]/10 pt-6 text-xs text-[#FAF6EE]/60 sm:flex-row">
          <p>© {new Date().getFullYear()} La Baker Heritage, Boisar (Dist. Palghar). All rights reserved.</p>
          <p>Freshly prepared daily • Pre-order online for tomorrow</p>
        </div>
      </div>
    </footer>
  );
};
