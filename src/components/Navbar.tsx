import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, User, Menu, X, MapPin, ClipboardList, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { BUSINESS_CONFIG } from "../config/business";

export const Navbar: React.FC = () => {
  const { totalItemCount, setDrawerOpen } = useCart();
  const { user, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: "Thalis & Snacks", to: "/#menu" },
    { label: "Meal Plans", to: "/#meal-plans" },
    { label: "Microgreen Salads", to: "/#salads" },
    { label: "Kitty Party", to: "/#kitty-party" },
    { label: "My Pre-Orders", to: "/orders" },
  ];

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith("/#") && location.pathname === "/") {
      const id = to.replace("/#", "");
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C3F2D]/12 bg-[#FAF6EE]/95 backdrop-blur-md">
      {/* Top Boisar Pre-Order Announcement Strip */}
      <div className="bg-[#1C3F2D] px-4 py-1.5 text-center text-xs font-medium text-[#FAF6EE]">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
          <span className="inline-flex items-center gap-1 text-[#C69C4D] font-semibold">
            <MapPin className="h-3.5 w-3.5" /> {BUSINESS_CONFIG.city}, Dist. {BUSINESS_CONFIG.district}
          </span>
          <span>•</span>
          <span>Home Delivery &amp; Takeaway Available</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline text-[#FAF6EE]/90">
            Pre-order today for fresh delivery tomorrow!
          </span>
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3.5 shrink-0">
          <div className="rounded-full bg-white p-0.5 shadow-md ring-2 ring-[#1C3F2D]">
            <img
              src="/logo.png"
              alt="La Baker Heritage Logo"
              className="h-13 w-13 rounded-full object-cover sm:h-14 sm:w-14"
            />
          </div>
          <div>
            <div className="font-serif text-xl font-bold leading-none text-[#1C3F2D] sm:text-2xl">
              La Baker Heritage
            </div>
            <div className="mt-0.5 text-[11px] font-semibold tracking-wide text-[#C85A2B]">
              Boisar, Palghar • Tiffins &amp; Catering
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => handleNavClick(link.to)}
              className="text-sm font-semibold text-[#17281F]/80 transition hover:text-[#1C3F2D]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/owner"
            className="hidden items-center gap-1.5 rounded-xl border border-[#1C3F2D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#1C3F2D] transition hover:bg-[#F1E9D8] md:inline-flex"
            title="Owner Kitchen & Orders Portal"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#C69C4D]" />
            Owner Portal
          </Link>

          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C3F2D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#17281F] transition hover:border-[#1C3F2D] sm:text-sm"
          >
            <User className="h-4 w-4 text-[#1C3F2D]" />
            <span className="hidden sm:inline max-w-[110px] truncate">
              {user ? profile?.full_name || "My Account" : "Sign In"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-3.5 py-2 text-xs font-semibold text-[#FAF6EE] shadow-sm transition hover:bg-[#132B1F] sm:text-sm cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#C69C4D]" />
            <span>Cart</span>
            {totalItemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C69C4D] px-1.5 text-[11px] font-bold text-[#132B1F]">
                {totalItemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex rounded-xl border border-[#1C3F2D]/15 bg-white p-2 text-[#1C3F2D] lg:hidden cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#1C3F2D]/10 bg-[#FAF6EE] px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => handleNavClick(link.to)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-[#17281F] hover:bg-[#F1E9D8]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/owner"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#1C3F2D] hover:bg-[#F1E9D8]"
            >
              <ClipboardList className="h-4 w-4" /> Owner Portal (Tomorrow's Orders)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
