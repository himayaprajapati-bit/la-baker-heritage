import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BUSINESS_CONFIG, getTomorrowDateString } from "../config/business";
import type { CartItem, FulfillmentType, KittyPartyConfig, OrderRecord, PaymentMethod } from "../types";

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "cartKey">) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
  totalItemCount: number;
  subtotalInr: number;
  fulfillmentType: FulfillmentType;
  setFulfillmentType: (type: FulfillmentType) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  scheduledDate: string;
  setScheduledDate: (date: string) => void;
  mealSlot: string;
  setMealSlot: (slot: string) => void;
  deliveryChargeInr: number;
  totalInr: number;
  kittyPartyDraft: KittyPartyConfig | null;
  setKittyPartyDraft: (draft: KittyPartyConfig | null) => void;
  localOrders: OrderRecord[];
  recordPlacedOrder: (order: OrderRecord) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_STORAGE_KEY = "lbh_cart_v1";
const ORDERS_STORAGE_KEY = "lbh_local_orders_v1";

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("home_delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");
  const [scheduledDate, setScheduledDate] = useState<string>(getTomorrowDateString());
  const [mealSlot, setMealSlot] = useState<string>(BUSINESS_CONFIG.mealSlots[1]);
  const [kittyPartyDraft, setKittyPartyDraft] = useState<KittyPartyConfig | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  // Keep payment method compatible when switching between Home Delivery & Takeaway
  useEffect(() => {
    if (fulfillmentType === "takeaway" && paymentMethod === "cod") {
      setPaymentMethod("pay_at_counter");
    } else if (fulfillmentType === "home_delivery" && paymentMethod === "pay_at_counter") {
      setPaymentMethod("cod");
    }
  }, [fulfillmentType, paymentMethod]);

  const addItem = (incoming: Omit<CartItem, "cartKey">) => {
    const cartKey = `${incoming.itemId}::${incoming.variantLabel || "default"}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + incoming.quantity } : i
        );
      }
      return [...prev, { ...incoming, cartKey }];
    });
    setDrawerOpen(true);
  };

  const updateQuantity = (cartKey: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
      return;
    }
    setItems((prev) => prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity } : i)));
  };

  const removeItem = (cartKey: string) => {
    setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
    setKittyPartyDraft(null);
  };

  const recordPlacedOrder = (order: OrderRecord) => {
    setLocalOrders((prev) => {
      const next = [order, ...prev.filter((o) => o.order_code !== order.order_code)];
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalItemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalInr = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPriceInr, 0),
    [items]
  );

  // ₹45.00 pre-order delivery charge on Home Delivery orders (Takeaway = ₹0.00)
  const deliveryChargeInr =
    fulfillmentType === "home_delivery"
      ? BUSINESS_CONFIG.codExtraDeliveryChargeInr
      : 0;

  const totalInr = subtotalInr + deliveryChargeInr;

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItemCount,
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
        setKittyPartyDraft,
        localOrders,
        recordPlacedOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
