export const BUSINESS_CONFIG = {
  brandName: "La Baker Heritage",
  tagline: "Tiffin Services • Microgreen Salads • Non-Veg & Artisanal Catering",
  city: "Boisar",
  district: "Palghar",
  state: "Maharashtra",
  pincode: "401501",
  fullAddress:
    "Shop No. 4, Heritage Arcade, Near Tarapur Road, Boisar (West), Taluka & District Palghar, Maharashtra 401501",
  takeawayTiming: "7:30 AM – 10:00 PM (Daily)",
  preOrderCutoffNote: "Pre-order today for guaranteed fresh preparation & delivery tomorrow.",
  // Replace with the owner's live WhatsApp number (with 91 country code, digits only)
  whatsappDigits: "919820000000",
  whatsappDisplay: "+91 98200 00000",
  ownerEmail: "orders@labakerheritage.in",
  codExtraDeliveryChargeInr: 45,
  boisarAreas: [
    "Boisar West (Station Area)",
    "Tarapur Road",
    "Navapur Road",
    "Ostwal Empire / Betegaon",
    "Boisar East",
    "Tarapur MIDC / Industrial Zone",
    "Chitralaya / Yashwant Nagar",
    "Hospital & Clinic Zone (Boisar)",
    "Palghar Road / Umroli",
  ],
  mealSlots: [
    "Morning Breakfast / School Tiffin (7:30 AM – 9:30 AM)",
    "Lunch Tiffin Slot (12:00 PM – 2:00 PM)",
    "Evening Snacks / Gym Salad (4:30 PM – 6:30 PM)",
    "Dinner Tiffin Slot (7:30 PM – 9:30 PM)",
  ],
};

export function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return "Tomorrow";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${BUSINESS_CONFIG.whatsappDigits}?text=${encoded}`;
}
