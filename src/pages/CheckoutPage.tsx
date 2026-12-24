import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Lock,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { BUSINESS_CONFIG, buildWhatsAppUrl, formatReadableDate, getTodayDateString } from "../config/business";
import {
  createServerRazorpayOrder,
  loadRazorpayCheckoutScript,
  verifyServerRazorpayPayment,
} from "../lib/razorpay";
import type { OrderRecord } from "../types";

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotalInr,
    fulfillmentType,
    setFulfillmentType,
    paymentMethod,
    setPaymentMethod,
    scheduledDate,
    setScheduledDate,
    mealSlot,
    setMealSlot,
    deliveryChargeInr,
    totalInr,
    kittyPartyDraft,
    clearCart,
    recordPlacedOrder,
  } = useCart();

  const { user, profile } = useAuth();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerSegment, setCustomerSegment] = useState("office");
  const [boisarArea, setBoisarArea] = useState(BUSINESS_CONFIG.boisarAreas[0]);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  // Sandbox demo modal state when live Razorpay keys aren't set yet
  const [demoRazorpayPrompt, setDemoRazorpayPrompt] = useState<{
    orderId: string;
    amountInr: number;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      if (profile.full_name && !customerName) setCustomerName(profile.full_name);
      if (profile.phone && !customerPhone) setCustomerPhone(profile.phone);
      if (profile.email && !customerEmail) setCustomerEmail(profile.email);
      if (profile.boisar_area) setBoisarArea(profile.boisar_area);
      if (profile.default_address && !deliveryAddress) setDeliveryAddress(profile.default_address);
      if (profile.customer_segment) setCustomerSegment(profile.customer_segment);
    } else if (user?.email && !customerEmail) {
      setCustomerEmail(user.email);
    }
  }, [profile, user]);

  const submitFinalOrderToBackend = async (razorpayData?: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    const orderType = kittyPartyDraft
      ? "kitty_party"
      : items.some((i) => i.category === "meal_plans")
        ? "meal_plan"
        : "standard";

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user?.id ?? null,
        customerName,
        customerPhone,
        customerEmail,
        customerSegment,
        orderType,
        fulfillmentType,
        boisarArea,
        deliveryAddress:
          fulfillmentType === "home_delivery"
            ? deliveryAddress
            : BUSINESS_CONFIG.fullAddress,
        scheduledDate,
        mealSlot,
        paymentMethod,
        razorpayOrderId: razorpayData?.razorpayOrderId,
        razorpayPaymentId: razorpayData?.razorpayPaymentId,
        razorpaySignature: razorpayData?.razorpaySignature,
        specialInstructions,
        kittyPartyDetails: kittyPartyDraft,
        items: items.map((i) => ({
          itemId: i.itemId,
          itemName: i.itemName,
          category: i.category,
          dietaryType: i.dietaryType,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
          unitPriceInr: i.unitPriceInr,
          notes: i.notes,
        })),
      }),
    });

    const data = (await response.json()) as {
      order?: OrderRecord;
      error?: string;
    };

    if (!response.ok || !data.order) {
      throw new Error(data.error || "Could not place order. Please try again.");
    }

    recordPlacedOrder(data.order);
    setPlacedOrder(data.order);
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg("Please enter your full name and mobile/WhatsApp number.");
      return;
    }
    if (fulfillmentType === "home_delivery" && !deliveryAddress.trim()) {
      setErrorMsg("Please enter your full Boisar home/office/hospital delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === "razorpay") {
        const rzpOrder = await createServerRazorpayOrder(totalInr, `lbh_${Date.now()}`);

        if (rzpOrder.mode === "sandbox_demo" || !rzpOrder.keyId) {
          setDemoRazorpayPrompt({ orderId: rzpOrder.orderId, amountInr: totalInr });
          setSubmitting(false);
          return;
        }

        const loaded = await loadRazorpayCheckoutScript();
        if (!loaded || !window.Razorpay) {
          throw new Error("Unable to load Razorpay Checkout. Check your internet connection or select Cash on Delivery.");
        }

        const rzp = new window.Razorpay({
          key: rzpOrder.keyId,
          amount: rzpOrder.amountPaise,
          currency: rzpOrder.currency,
          name: BUSINESS_CONFIG.brandName,
          description: `Tomorrow Pre-Order (${formatReadableDate(scheduledDate)})`,
          image: "/logo.png",
          order_id: rzpOrder.orderId,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone,
          },
          theme: { color: "#1C3F2D" },
          handler: async (res: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verification = await verifyServerRazorpayPayment({
                razorpayOrderId: res.razorpay_order_id,
                razorpayPaymentId: res.razorpay_payment_id,
                razorpaySignature: res.razorpay_signature,
              });
              if (!verification.verified) {
                setErrorMsg("Payment signature verification failed.");
                setSubmitting(false);
                return;
              }
              await submitFinalOrderToBackend({
                razorpayOrderId: res.razorpay_order_id,
                razorpayPaymentId: res.razorpay_payment_id,
                razorpaySignature: res.razorpay_signature,
              });
            } catch (err) {
              setErrorMsg(err instanceof Error ? err.message : "Failed to save paid order.");
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
            },
          },
        });
        rzp.open();
        return;
      }

      // Cash on Delivery (+₹45) or Pay at Takeaway Counter
      await submitFinalOrderToBackend();
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to place order.");
      setSubmitting(false);
    }
  };

  const handleConfirmSandboxRazorpay = async () => {
    if (!demoRazorpayPrompt) return;
    setSubmitting(true);
    setDemoRazorpayPrompt(null);
    try {
      const paymentId = `pay_demo_${Date.now()}`;
      await submitFinalOrderToBackend({
        razorpayOrderId: demoRazorpayPrompt.orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: "demo_verified_signature",
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const waConfirmMsg = [
      `Hello ${BUSINESS_CONFIG.brandName} (Boisar)!`,
      `I have placed Pre-Order #${placedOrder.order_code}`,
      `• Date: ${formatReadableDate(placedOrder.scheduled_date)} (${placedOrder.meal_slot})`,
      `• Fulfillment: ${placedOrder.fulfillment_type === "home_delivery" ? `Home Delivery (${placedOrder.boisar_area} - ${placedOrder.delivery_address})` : "Takeaway Pickup at Boisar Kitchen"}`,
      `• Payment: ${placedOrder.payment_method.toUpperCase()} (${placedOrder.payment_status === "paid" ? "PAID" : "Due ₹" + placedOrder.total_inr})`,
      `• Total: ₹${placedOrder.total_inr}`,
    ].join("\n");

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-emerald-700/20 bg-white p-8 shadow-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-[#FAF6EE] px-3 py-1 text-xs font-bold text-[#1C3F2D] border border-[#C69C4D]/40">
            Pre-Ordered Online for {formatReadableDate(placedOrder.scheduled_date)}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
            Thank You, {placedOrder.customer_name}!
          </h1>
          <p className="mt-2 text-sm text-[#17281F]/75">
            Your order <strong>{placedOrder.order_code}</strong> has been sent directly to the{" "}
            <strong>La Baker Heritage</strong> kitchen owner in Boisar. Your food will be prepared fresh and{" "}
            {placedOrder.fulfillment_type === "home_delivery"
              ? "delivered to your Boisar address"
              : "ready for takeaway pickup"}{" "}
            on <strong>{formatReadableDate(placedOrder.scheduled_date)}</strong>.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FAF6EE] p-5 text-left text-sm border border-[#1C3F2D]/12 space-y-2">
            <div className="flex justify-between">
              <span className="text-[#17281F]/65">Order Code</span>
              <span className="font-bold text-[#1C3F2D]">{placedOrder.order_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#17281F]/65">Scheduled Date &amp; Slot</span>
              <span className="font-semibold text-[#17281F]">
                {formatReadableDate(placedOrder.scheduled_date)} • {placedOrder.meal_slot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#17281F]/65">Fulfillment</span>
              <span className="font-semibold text-[#17281F]">
                {placedOrder.fulfillment_type === "home_delivery"
                  ? `Home Delivery (${placedOrder.boisar_area})`
                  : "Boisar Kitchen Takeaway"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#17281F]/65">Payment</span>
              <span className="font-semibold text-[#17281F]">
                {placedOrder.payment_method === "razorpay"
                  ? "Razorpay Online (Paid)"
                  : placedOrder.payment_method === "cod"
                    ? `Cash on Delivery (includes +₹${placedOrder.delivery_charge_inr} delivery fee)`
                    : "Pay at Takeaway Counter"}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#1C3F2D]/15 pt-2 text-base font-bold text-[#1C3F2D]">
              <span>Total Amount</span>
              <span>₹{placedOrder.total_inr}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-5 py-3 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F]"
            >
              Track My Pre-Orders
              <ArrowRight className="h-4 w-4 text-[#C69C4D]" />
            </Link>

            <a
              href={buildWhatsAppUrl(waConfirmMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1FAF54] px-5 py-3 text-sm font-bold text-white hover:bg-[#199647]"
            >
              <MessageCircle className="h-4 w-4" />
              Share Order Receipt on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3F2D] px-3 py-1 text-xs font-semibold text-[#C69C4D]">
          <CalendarClock className="h-3.5 w-3.5" />
          Tomorrow Pre-Order Checkout • Boisar, Palghar
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#17281F] sm:text-4xl">
          Schedule Your Food for Tomorrow
        </h1>
        <p className="mt-1 text-sm text-[#17281F]/70">
          Choose Home Delivery or Boisar Takeaway, and pay via Razorpay Online or Cash on Delivery (+₹45 COD delivery charge).
        </p>
      </div>

      {!user && (
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#C69C4D]/50 bg-[#FAF6EE] p-4 sm:flex-row sm:items-center">
          <div className="text-sm text-[#17281F]">
            <strong>Want your pre-orders saved to your account?</strong> Sign in or create an account so you can track tomorrow&apos;s delivery live.
          </div>
          <Link
            to="/account?redirect=/checkout"
            className="shrink-0 rounded-xl bg-[#1C3F2D] px-4 py-2 text-xs font-bold text-[#FAF6EE] hover:bg-[#132B1F]"
          >
            Sign In / Create Account
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-12 text-center">
          <h2 className="font-serif text-2xl font-bold text-[#17281F]">
            Your pre-order basket is empty
          </h2>
          <p className="mt-1 text-sm text-[#17281F]/65">
            Explore our ₹70–₹200 Thalis, 6 Microgreen Sprout Salads, Samosas, Pastas, Cold Drinks, or Kitty Party Planner first.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1C3F2D] px-5 py-3 text-sm font-bold text-[#FAF6EE]"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Step 1: Pre-order Date & Slot */}
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-6 shadow-xs">
              <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                1. Delivery / Pickup Schedule
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">
                    Scheduled Date (Default: Tomorrow)
                  </span>
                  <input
                    type="date"
                    min={getTodayDateString()}
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-[#1C3F2D]/20 bg-[#FAF6EE]/50 px-3.5 py-2.5 text-sm font-semibold text-[#17281F]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">
                    Preferred Meal / Dispatch Slot
                  </span>
                  <select
                    value={mealSlot}
                    onChange={(e) => setMealSlot(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#1C3F2D]/20 bg-[#FAF6EE]/50 px-3.5 py-2.5 text-sm font-semibold text-[#17281F]"
                  >
                    {BUSINESS_CONFIG.mealSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Step 2: Home Delivery vs Takeaway */}
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-6 shadow-xs">
              <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                2. Home Delivery or Boisar Takeaway
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setFulfillmentType("home_delivery")}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                    fulfillmentType === "home_delivery"
                      ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                      : "border-[#1C3F2D]/15 hover:border-[#C69C4D]"
                  }`}
                >
                  <Truck className="mt-0.5 h-5 w-5 text-[#1C3F2D]" />
                  <div>
                    <div className="text-sm font-bold text-[#17281F]">Home Delivery</div>
                    <div className="text-xs text-[#17281F]/65">
                      Delivered anywhere in Boisar &amp; Tarapur MIDC
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFulfillmentType("takeaway")}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                    fulfillmentType === "takeaway"
                      ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                      : "border-[#1C3F2D]/15 hover:border-[#C69C4D]"
                  }`}
                >
                  <Store className="mt-0.5 h-5 w-5 text-[#1C3F2D]" />
                  <div>
                    <div className="text-sm font-bold text-[#17281F]">Takeaway Pickup</div>
                    <div className="text-xs text-[#17281F]/65">
                      Collect from Boisar Kitchen (₹0 delivery fee)
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">Full Name *</span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rohan Patil"
                    className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">
                    Phone / WhatsApp Number *
                  </span>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">Email (Optional)</span>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">Category / Purpose</span>
                  <select
                    value={customerSegment}
                    onChange={(e) => setCustomerSegment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                  >
                    <option value="office">Office Worker</option>
                    <option value="student">College Student / Hostel</option>
                    <option value="school">School Child Tiffin</option>
                    <option value="hospital_gym">Hospital / Gym / Dietician</option>
                    <option value="family">Home / Family</option>
                    <option value="event">Kitty Party / Special Event</option>
                  </select>
                </label>
              </div>

              {fulfillmentType === "home_delivery" ? (
                <div className="mt-4 space-y-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">
                      Boisar Area / Locality *
                    </span>
                    <select
                      value={boisarArea}
                      onChange={(e) => setBoisarArea(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                    >
                      {BUSINESS_CONFIG.boisarAreas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">
                      Complete Boisar Delivery Address (Building, Flat/Office/Ward No., Landmark) *
                    </span>
                    <textarea
                      rows={2}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Flat 302, Shanti Residency, Near Tarapur Road, Boisar (W), Palghar"
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2 text-sm"
                    />
                  </label>
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-[#FAF6EE] p-4 text-xs text-[#1C3F2D] border border-[#1C3F2D]/10">
                  <strong>Pickup Address:</strong> {BUSINESS_CONFIG.fullAddress}
                  <br />
                  <span className="text-[#17281F]/70">
                    Show your Order Code at the takeaway counter during your selected slot.
                  </span>
                </div>
              )}

              <label className="mt-4 block">
                <span className="text-xs font-semibold text-[#17281F]/75">
                  Special Kitchen Instructions (Optional)
                </span>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Less spicy, extra chutney, zero-oil for hospital patient, etc."
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>
            </div>

            {/* Step 3: Payment Method */}
            <div className="rounded-2xl border border-[#1C3F2D]/12 bg-white p-6 shadow-xs">
              <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                3. Payment Method
              </h2>
              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                    paymentMethod === "razorpay"
                      ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                      : "border-[#1C3F2D]/15 hover:border-[#C69C4D]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <CreditCard className="mt-0.5 h-5 w-5 text-[#1C3F2D]" />
                    <div>
                      <div className="text-sm font-bold text-[#17281F]">
                        Pay Online via Razorpay (UPI / Cards / NetBanking)
                      </div>
                      <div className="text-xs text-[#17281F]/65">
                        Instant confirmation for tomorrow&apos;s batch • No extra delivery fee
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                    ₹0 Fee
                  </span>
                </button>

                {fulfillmentType === "home_delivery" ? (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                      paymentMethod === "cod"
                        ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                        : "border-[#1C3F2D]/15 hover:border-[#C69C4D]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Banknote className="mt-0.5 h-5 w-5 text-[#C85A2B]" />
                      <div>
                        <div className="text-sm font-bold text-[#17281F]">
                          Cash on Delivery (COD)
                        </div>
                        <div className="text-xs text-[#17281F]/65">
                          Pay cash when your pre-ordered food arrives tomorrow (+₹45 extra delivery charge applies)
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      +₹{BUSINESS_CONFIG.codExtraDeliveryChargeInr} COD Fee
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("pay_at_counter")}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                      paymentMethod === "pay_at_counter"
                        ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                        : "border-[#1C3F2D]/15 hover:border-[#C69C4D]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Store className="mt-0.5 h-5 w-5 text-[#1C3F2D]" />
                      <div>
                        <div className="text-sm font-bold text-[#17281F]">
                          Pay Cash / UPI at Boisar Takeaway Counter
                        </div>
                        <div className="text-xs text-[#17281F]/65">
                          Pay when collecting your order from our Boisar kitchen
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                      ₹0 Fee
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#1C3F2D]/15 bg-white p-6 shadow-md">
              <h2 className="font-serif text-2xl font-bold text-[#17281F]">
                Tomorrow&apos;s Order Summary
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#1C3F2D]">
                For {formatReadableDate(scheduledDate)} • {mealSlot}
              </p>

              <div className="mt-4 divide-y divide-[#1C3F2D]/10 max-h-72 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.cartKey} className="flex justify-between gap-3 py-3 text-sm">
                    <div>
                      <div className="font-semibold text-[#17281F]">
                        {item.quantity} × {item.itemName}
                      </div>
                      {item.variantLabel && (
                        <div className="text-xs text-[#17281F]/60">{item.variantLabel}</div>
                      )}
                    </div>
                    <div className="shrink-0 font-bold text-[#17281F]">
                      ₹{(item.quantity * item.unitPriceInr).toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#1C3F2D]/15 pt-4 text-sm">
                <div className="flex justify-between text-[#17281F]/75">
                  <span>Items Subtotal</span>
                  <span>₹{subtotalInr.toLocaleString("en-IN")}</span>
                </div>

                <div className="flex justify-between text-[#17281F]/75">
                  <span>
                    {paymentMethod === "cod"
                      ? "Cash on Delivery Extra Delivery Charge"
                      : fulfillmentType === "home_delivery"
                        ? "Online Payment Delivery Charge"
                        : "Takeaway Pickup Fee"}
                  </span>
                  <span
                    className={
                      deliveryChargeInr > 0
                        ? "font-bold text-[#C85A2B]"
                        : "font-semibold text-emerald-700"
                    }
                  >
                    {deliveryChargeInr > 0 ? `+₹${deliveryChargeInr}` : "FREE (₹0)"}
                  </span>
                </div>

                <div className="flex justify-between border-t border-[#1C3F2D]/15 pt-3 text-xl font-bold text-[#1C3F2D]">
                  <span>Total Payable</span>
                  <span>₹{totalInr.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {errorMsg && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800 border border-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C3F2D] px-5 py-3.5 text-sm font-bold text-[#FAF6EE] shadow-md transition hover:bg-[#132B1F] disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-[#C69C4D]" />
                {submitting
                  ? "Processing Pre-Order..."
                  : paymentMethod === "razorpay"
                    ? `Pay ₹${totalInr.toLocaleString("en-IN")} with Razorpay`
                    : `Confirm Pre-Order (₹${totalInr.toLocaleString("en-IN")})`}
              </button>

              <p className="mt-3 text-center text-[11px] text-[#17281F]/55">
                Order details go directly to the La Baker Heritage owner dashboard in Boisar.
              </p>
            </div>
          </div>
        </form>
      )}

      {/* Razorpay Sandbox Demo Modal (when merchant API keys aren't set yet) */}
      {demoRazorpayPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#1C3F2D]/20">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-full" />
                <div>
                  <div className="font-bold text-[#17281F]">La Baker Heritage</div>
                  <div className="text-xs text-gray-500">
                    Razorpay Test Gateway Preview
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                <Lock className="h-3 w-3" /> Test Mode
              </span>
            </div>

            <div className="mt-4 rounded-2xl bg-[#FAF6EE] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order Reference</span>
                <span className="font-mono text-xs">{demoRazorpayPrompt.orderId}</span>
              </div>
              <div className="mt-2 flex justify-between text-lg font-bold text-[#1C3F2D]">
                <span>Amount</span>
                <span>₹{demoRazorpayPrompt.amountInr.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-600">
              Live Razorpay keys (<code>RAZORPAY_KEY_ID</code> &amp; <code>RAZORPAY_KEY_SECRET</code>) are not configured in environment variables yet. Complete this simulated payment to test the full end-to-end order confirmation &amp; owner dashboard flow.
            </p>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setDemoRazorpayPrompt(null)}
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSandboxRazorpay}
                className="flex-1 rounded-xl bg-[#1C3F2D] px-4 py-2.5 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
              >
                Simulate Payment Success
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
