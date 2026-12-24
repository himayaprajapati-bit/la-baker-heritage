import React, { useMemo, useState } from "react";
import { PartyPopper, CheckCircle2, MessageCircle, ShoppingBag, Users, Calendar } from "lucide-react";
import { KITTY_PARTY_DISHES, MENU_ITEMS } from "../data/menuData";
import { BUSINESS_CONFIG, buildWhatsAppUrl, getTomorrowDateString } from "../config/business";
import { useCart } from "../context/CartContext";
import { DietaryBadge } from "./DietaryBadge";

export const KittyPartyPlanner: React.FC = () => {
  const { addItem, setKittyPartyDraft, setScheduledDate } = useCart();
  const [preference, setPreference] = useState<"veg" | "non_veg" | "mixed">("veg");
  const [guestCount, setGuestCount] = useState(15);
  const [eventDate, setEventDate] = useState(getTomorrowDateString());
  const [eventTime, setEventTime] = useState("4:00 PM (Evening Kitty)");
  const [selectedDishIds, setSelectedDishIds] = useState<string[]>([
    "kp-samosa-cheese",
    "kp-white-pasta-veg",
    "kp-salad-lemon",
    "kp-gulab-jamun",
  ]);
  const [selectedDrinkId, setSelectedDrinkId] = useState("drink-mint-mojito");
  const [selectedDrinkMl, setSelectedDrinkMl] = useState(300);
  const [customNotes, setCustomNotes] = useState("");
  const [addedMessage, setAddedMessage] = useState(false);

  const drinks = useMemo(
    () => MENU_ITEMS.filter((m) => m.category === "cold_drinks"),
    []
  );

  const visibleDishes = useMemo(() => {
    if (preference === "veg") {
      return KITTY_PARTY_DISHES.filter((d) => d.dietaryType === "veg");
    }
    if (preference === "non_veg") {
      return KITTY_PARTY_DISHES;
    }
    return KITTY_PARTY_DISHES;
  }, [preference]);

  const toggleDish = (id: string) => {
    setSelectedDishIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedDishes = useMemo(
    () => visibleDishes.filter((d) => selectedDishIds.includes(d.id)),
    [visibleDishes, selectedDishIds]
  );

  const chosenDrink = drinks.find((d) => d.id === selectedDrinkId) ?? drinks[0];
  const chosenDrinkPrice =
    chosenDrink?.drinkSizes?.find((s) => s.ml === selectedDrinkMl)?.priceInr ?? 45;

  const perPlateCost = useMemo(() => {
    const dishesSum = selectedDishes.reduce((s, d) => s + d.perPlateInr, 0);
    return dishesSum + chosenDrinkPrice;
  }, [selectedDishes, chosenDrinkPrice]);

  const totalCost = perPlateCost * Math.max(5, guestCount);

  const courses = [
    "Starters & Samosas",
    "Pastas & Pav Bhaji",
    "Microgreen Salads",
    "Main Course",
    "Desserts",
  ] as const;

  const handleAddPartyToOrder = () => {
    if (selectedDishes.length === 0) return;

    const dishNames = selectedDishes.map((d) => d.name).join(", ");
    setScheduledDate(eventDate);
    setKittyPartyDraft({
      preference,
      guestCount,
      eventDate,
      eventTime,
      selectedDishes: selectedDishes.map((d) => ({
        id: d.id,
        name: d.name,
        course: d.course,
        dietaryType: d.dietaryType,
        perPlateInr: d.perPlateInr,
      })),
      drinkChoice: chosenDrink?.name,
      drinkSizeMl: selectedDrinkMl,
      notes: customNotes,
    });

    addItem({
      itemId: `kitty-party-${preference}-${Date.now()}`,
      itemName: `Custom Kitty Party Menu (${preference === "veg" ? "Pure Veg" : preference === "non_veg" ? "Non-Veg" : "Veg + Non-Veg"})`,
      category: "kitty_party",
      dietaryType: preference === "veg" ? "veg" : "non_veg",
      variantLabel: `${guestCount} Guests • ${eventTime} • + ${chosenDrink?.name} (${selectedDrinkMl}ml)`,
      quantity: guestCount,
      unitPriceInr: perPlateCost,
      notes: `Menu: ${dishNames}${customNotes ? ` | Notes: ${customNotes}` : ""}`,
    });

    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2500);
  };

  const whatsappText = [
    `Hello ${BUSINESS_CONFIG.brandName} (Boisar)!`,
    `I would like to book a Custom Kitty Party Order:`,
    `• Preference: ${preference === "veg" ? "Pure Vegetarian" : preference === "non_veg" ? "Non-Vegetarian" : "Mixed Veg & Non-Veg"}`,
    `• Guests: ${guestCount} plates`,
    `• Event Date & Time: ${eventDate} at ${eventTime}`,
    `• Selected Dishes: ${selectedDishes.map((d) => d.name).join(", ")}`,
    `• Cold Drink: ${chosenDrink?.name} (${selectedDrinkMl}ml per guest)`,
    `• Estimated Total: ₹${totalCost} (₹${perPlateCost}/guest)`,
    customNotes ? `• Special Notes: ${customNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section
      id="kitty-party"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-[#1C3F2D]/15 bg-white shadow-md"
    >
      {/* Luxury Kitty Party Feast Visual Banner */}
      <div className="relative h-56 w-full overflow-hidden sm:h-68">
        <img
          src="/images/kitty-party-feast.jpg"
          alt="La Baker Heritage Kitty Party & Celebration Spread"
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F241A]/90 via-[#0F241A]/35 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-[#FAF6EE]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EE]/95 px-3 py-1 text-xs font-bold text-[#1C3F2D] border border-[#C69C4D]/50">
              <PartyPopper className="h-3.5 w-3.5 text-[#C85A2B]" />
              Self-Create Kitty Party &amp; Special Event Planner
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#FAF6EE] md:text-4xl">
              Build Your Own Kitty Party Menu
            </h2>
          </div>
          <span className="rounded-xl border border-[#C69C4D]/50 bg-[#0F241A]/75 px-3.5 py-2 text-xs font-semibold text-[#C69C4D] backdrop-blur-sm">
            Pure Veg • Non-Veg • Mixed Platters
          </span>
        </div>
      </div>

      <div className="p-6 md:p-10">
      <div className="flex flex-col gap-4 border-b border-[#1C3F2D]/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="max-w-2xl text-sm text-[#17281F]/75">
            Choose Vegetarian or Non-Vegetarian dishes, set your guest count in Boisar, pick cold drink ml sizes, and send your custom order straight to our kitchen.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "veg", label: "Pure Vegetarian" },
              { id: "non_veg", label: "With Non-Veg" },
              { id: "mixed", label: "Veg + Non-Veg Mixed" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPreference(opt.id);
                if (opt.id === "veg") {
                  setSelectedDishIds((prev) =>
                    prev.filter(
                      (id) =>
                        KITTY_PARTY_DISHES.find((d) => d.id === id)?.dietaryType === "veg"
                    )
                  );
                }
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                preference === opt.id
                  ? "bg-[#1C3F2D] text-[#FAF6EE] shadow-xs"
                  : "bg-[#FAF6EE] text-[#17281F] border border-[#1C3F2D]/15 hover:border-[#1C3F2D]/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Dish Selection */}
        <div className="space-y-6 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block rounded-2xl bg-[#FAF6EE] p-3.5 border border-[#1C3F2D]/10">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1C3F2D]">
                <Users className="h-3.5 w-3.5" /> Guest Count
              </span>
              <input
                type="number"
                min={5}
                max={300}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(5, Number(e.target.value) || 5))}
                className="mt-1.5 w-full rounded-lg border border-[#1C3F2D]/20 bg-white px-3 py-1.5 text-sm font-semibold text-[#17281F]"
              />
            </label>

            <label className="block rounded-2xl bg-[#FAF6EE] p-3.5 border border-[#1C3F2D]/10">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1C3F2D]">
                <Calendar className="h-3.5 w-3.5" /> Event Date
              </span>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#1C3F2D]/20 bg-white px-3 py-1.5 text-sm font-semibold text-[#17281F]"
              />
            </label>

            <label className="block rounded-2xl bg-[#FAF6EE] p-3.5 border border-[#1C3F2D]/10">
              <span className="text-xs font-semibold text-[#1C3F2D]">Event Time Slot</span>
              <select
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#1C3F2D]/20 bg-white px-2.5 py-1.5 text-sm font-semibold text-[#17281F]"
              >
                <option>12:30 PM (Afternoon Lunch)</option>
                <option>4:00 PM (Evening Kitty)</option>
                <option>7:30 PM (Dinner Celebration)</option>
              </select>
            </label>
          </div>

          {courses.map((course) => {
            const courseItems = visibleDishes.filter((d) => d.course === course);
            if (courseItems.length === 0) return null;
            return (
              <div key={course}>
                <h3 className="mb-2.5 font-serif text-xl font-bold text-[#1C3F2D]">
                  {course}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {courseItems.map((dish) => {
                    const checked = selectedDishIds.includes(dish.id);
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => toggleDish(dish.id)}
                        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition cursor-pointer ${
                          checked
                            ? "border-[#1C3F2D] bg-[#1C3F2D]/5 ring-1 ring-[#1C3F2D]"
                            : "border-[#1C3F2D]/12 bg-white hover:border-[#C69C4D]"
                        }`}
                      >
                        {/* Dish / Starter & Samosa Thumbnail + Hover Ingredients */}
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#132B1F]">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1">
                            <DietaryBadge type={dish.dietaryType} />
                          </div>
                          <div className="text-sm font-semibold text-[#17281F] leading-snug">
                            {dish.name}
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-[#1C3F2D]">
                            +₹{dish.perPlateInr} / guest
                          </div>
                          <p className="mt-1 text-[11px] text-[#17281F]/65 line-clamp-1 group-hover:line-clamp-none group-hover:text-[#1C3F2D] transition-all">
                            <span className="font-semibold text-[#C85A2B]">Ingredients: </span>
                            {dish.ingredients}
                          </p>
                        </div>

                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? "border-[#1C3F2D] bg-[#1C3F2D] text-white"
                              : "border-[#1C3F2D]/30 bg-white"
                          }`}
                        >
                          {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Cold drink pairing for Kitty Party */}
          <div className="rounded-2xl bg-[#FAF6EE] p-4 border border-[#1C3F2D]/10">
            <h4 className="font-serif text-lg font-bold text-[#1C3F2D]">
              Pair a Cold Drink Flavor &amp; ml Size per Guest
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <select
                value={selectedDrinkId}
                onChange={(e) => setSelectedDrinkId(e.target.value)}
                className="rounded-xl border border-[#1C3F2D]/20 bg-white px-3 py-2 text-sm font-medium text-[#17281F]"
              >
                {drinks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5">
                {chosenDrink?.drinkSizes?.map((s) => (
                  <button
                    key={s.ml}
                    type="button"
                    onClick={() => setSelectedDrinkMl(s.ml)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      selectedDrinkMl === s.ml
                        ? "bg-[#1C3F2D] text-[#FAF6EE]"
                        : "bg-white text-[#17281F] border border-[#1C3F2D]/15"
                    }`}
                  >
                    {s.label} (₹{s.priceInr})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <textarea
            rows={2}
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            placeholder="Optional Kitty Party instructions (spice level, Jain plating for 2 guests, disposable cutlery, Boisar society wing)..."
            className="w-full rounded-xl border border-[#1C3F2D]/20 bg-[#FAF6EE]/50 px-4 py-2.5 text-sm text-[#17281F] placeholder:text-[#17281F]/45"
          />
        </div>

        {/* Right: Live Quote & Add to Pre-Order */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl bg-heritage-pattern p-6 text-[#FAF6EE] shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C69C4D]">
              Your Custom Platter Summary
            </p>
            <h3 className="mt-1 font-serif text-2xl font-bold">
              {guestCount} Guests •{" "}
              {preference === "veg"
                ? "Pure Veg"
                : preference === "non_veg"
                  ? "Non-Veg"
                  : "Veg & Non-Veg"}
            </h3>
            <p className="mt-1 text-xs text-[#FAF6EE]/75">
              {eventDate} • {eventTime}
            </p>

            <div className="mt-4 max-h-52 space-y-2 overflow-y-auto border-y border-[#FAF6EE]/15 py-3 text-xs">
              {selectedDishes.length === 0 ? (
                <p className="text-[#FAF6EE]/65">Select at least 1 dish to build your menu.</p>
              ) : (
                selectedDishes.map((d) => (
                  <div key={d.id} className="flex justify-between gap-2">
                    <span className="text-[#FAF6EE]/90">{d.name}</span>
                    <span className="shrink-0 font-semibold text-[#C69C4D]">
                      ₹{d.perPlateInr}
                    </span>
                  </div>
                ))
              )}
              <div className="flex justify-between gap-2 pt-1 text-[#FAF6EE]/90">
                <span>
                  {chosenDrink?.name} ({selectedDrinkMl}ml)
                </span>
                <span className="shrink-0 font-semibold text-[#C69C4D]">
                  ₹{chosenDrinkPrice}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between text-sm text-[#FAF6EE]/80">
                <span>Per Plate Estimate</span>
                <span>₹{perPlateCost} / guest</span>
              </div>
              <div className="flex justify-between text-xl font-bold">
                <span>Total ({guestCount} plates)</span>
                <span className="text-[#C69C4D]">₹{totalCost.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={selectedDishes.length === 0}
                onClick={handleAddPartyToOrder}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C69C4D] px-4 py-3 text-sm font-bold text-[#132B1F] transition hover:bg-[#d6ad5e] disabled:opacity-50 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {addedMessage ? "Added to Pre-Order Cart!" : "Pre-Order This Party Menu"}
              </button>

              <a
                href={buildWhatsAppUrl(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FAF6EE]/30 bg-[#FAF6EE]/10 px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] transition hover:bg-[#FAF6EE]/20"
              >
                <MessageCircle className="h-4 w-4 text-emerald-300" />
                Send Kitty Menu via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};
