export type DietaryType = "veg" | "non_veg" | "vegan" | "jain";

export type CustomerSegment =
  | "student"
  | "school"
  | "office"
  | "hospital_gym"
  | "family"
  | "event";

export type MenuCategory =
  | "thalis"
  | "meal_plans"
  | "microgreen_salads"
  | "samosas"
  | "pav_bhaji"
  | "pastas"
  | "cold_drinks";

export interface DrinkSizeOption {
  ml: number;
  label: string;
  priceInr: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  subCategory?: string;
  dietaryType: DietaryType;
  priceInr: number;
  discountPercent?: number;
  offerLabel?: string;
  unitLabel?: string;
  weightKg?: string;
  image: string;
  audienceTags: string[];
  description: string;
  includes: string[];
  ingredientsDetail?: string;
  marinationOrNote?: string;
  calories?: string;
  protein?: string;
  badge?: string;
  drinkSizes?: DrinkSizeOption[];
  planDuration?: "weekly" | "monthly";
  planDays?: number;
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  itemName: string;
  category: MenuCategory | "kitty_party";
  dietaryType: DietaryType;
  variantLabel?: string;
  quantity: number;
  unitPriceInr: number;
  notes?: string;
}

export type FulfillmentType = "home_delivery" | "takeaway";
export type PaymentMethod = "razorpay" | "cod" | "pay_at_counter";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface KittyPartyConfig {
  preference: "veg" | "non_veg" | "mixed";
  guestCount: number;
  eventDate: string;
  eventTime: string;
  selectedDishes: {
    id: string;
    name: string;
    course: string;
    dietaryType: DietaryType;
    perPlateInr: number;
  }[];
  drinkChoice?: string;
  drinkSizeMl?: number;
  notes?: string;
}

export interface OrderRecord {
  id: string;
  order_code: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_segment: string;
  order_type: "standard" | "meal_plan" | "kitty_party";
  fulfillment_type: FulfillmentType;
  boisar_area: string | null;
  delivery_address: string | null;
  scheduled_date: string;
  meal_slot: string;
  payment_method: PaymentMethod;
  payment_status: "pending" | "paid" | "cod_due" | "failed" | "refunded";
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  subtotal_inr: number;
  delivery_charge_inr: number;
  total_inr: number;
  special_instructions: string | null;
  kitty_party_details?: KittyPartyConfig | null;
  status: OrderStatus;
  created_at: string;
  order_items?: {
    id: string;
    item_id: string;
    item_name: string;
    category: string;
    dietary_type: DietaryType;
    variant_label: string | null;
    quantity: number;
    unit_price_inr: number;
    line_total_inr: number;
    notes: string | null;
  }[];
}

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  customer_segment: CustomerSegment;
  boisar_area: string;
  default_address: string;
}
