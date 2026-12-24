import type { Config } from "@netlify/functions";
import { createClient } from "@supabase/supabase-js";

const COD_EXTRA_CHARGE_INR = 45;

interface OrderItemInput {
  itemId: string;
  itemName: string;
  category: string;
  dietaryType: "veg" | "non_veg" | "vegan" | "jain";
  variantLabel?: string;
  quantity: number;
  unitPriceInr: number;
  notes?: string;
}

interface CreateOrderPayload {
  userId?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerSegment?: string;
  orderType?: "standard" | "meal_plan" | "kitty_party";
  fulfillmentType: "home_delivery" | "takeaway";
  boisarArea?: string;
  deliveryAddress?: string;
  scheduledDate: string;
  mealSlot: string;
  paymentMethod: "razorpay" | "cod" | "pay_at_counter";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  specialInstructions?: string;
  kittyPartyDetails?: Record<string, unknown> | null;
  items: OrderItemInput[];
}

function getSupabaseAdmin() {
  const url =
    Netlify.env.get("SUPABASE_URL") ||
    Netlify.env.get("VITE_SUPABASE_URL") ||
    "https://fcqmemwvjeyghbupckip.supabase.co";
  const serviceKey = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function generateOrderCode(scheduledDate: string) {
  const cleanDate = scheduledDate.replace(/-/g, "").slice(0, 8) || "TOMORROW";
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LBH-${cleanDate}-${rand}`;
}

function isAuthorizedOwner(req: Request): boolean {
  const ownerPin = Netlify.env.get("OWNER_ACCESS_PIN") || "LBH2026";
  const providedPin = req.headers.get("x-owner-pin");
  return Boolean(providedPin && providedPin === ownerPin);
}

export default async (req: Request) => {
  const supabase = getSupabaseAdmin();

  if (req.method === "GET") {
    const url = new URL(req.url);
    const scope = url.searchParams.get("scope");
    const userId = url.searchParams.get("userId");

    if (!supabase) {
      return Response.json(
        {
          orders: [],
          supabaseConnected: false,
          message: "Supabase server credentials not yet configured.",
        },
        { status: 200 }
      );
    }

    if (scope === "owner") {
      if (!isAuthorizedOwner(req)) {
        return Response.json({ error: "Invalid owner access PIN" }, { status: 401 });
      }
      const [{ data, error }, { data: profilesData }] = await Promise.all([
        supabase
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200),
      ]);

      if (error) {
        return Response.json({ error: error.message }, { status: 500 });
      }
      return Response.json({
        orders: data ?? [],
        profiles: profilesData ?? [],
        supabaseConnected: true,
      });
    }

    if (userId) {
      const authHeader = req.headers.get("authorization") || "";
      const token = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (!token) {
        return Response.json({ error: "Authentication required" }, { status: 401 });
      }
      const { data: userRes, error: authErr } = await supabase.auth.getUser(token);
      if (authErr || !userRes.user || userRes.user.id !== userId) {
        return Response.json({ error: "Unauthorized" }, { status: 403 });
      }
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        return Response.json({ error: error.message }, { status: 500 });
      }
      return Response.json({ orders: data ?? [], supabaseConnected: true });
    }

    return Response.json({ error: "Missing query scope" }, { status: 400 });
  }

  if (req.method === "POST") {
    let body: CreateOrderPayload;
    try {
      body = (await req.json()) as CreateOrderPayload;
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (!body.customerName?.trim() || !body.customerPhone?.trim() || !body.scheduledDate || !body.items?.length) {
      return Response.json(
        { error: "Customer name, phone, scheduled date, and at least one item are required." },
        { status: 400 }
      );
    }

    if (body.fulfillmentType === "home_delivery" && !body.deliveryAddress?.trim()) {
      return Response.json({ error: "Delivery address is required for Home Delivery." }, { status: 400 });
    }

    // Recompute authoritative totals on the server
    const subtotalInr = body.items.reduce((sum, item) => {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const unit = Math.max(0, Number(item.unitPriceInr) || 0);
      return sum + qty * unit;
    }, 0);

    // ₹45.00 delivery charge on Home Delivery pre-orders (Takeaway = ₹0.00)
    const deliveryChargeInr = body.fulfillmentType === "home_delivery" ? COD_EXTRA_CHARGE_INR : 0;
    const totalInr = subtotalInr + deliveryChargeInr;
    const orderCode = generateOrderCode(body.scheduledDate);

    const paymentStatus =
      body.paymentMethod === "razorpay" && body.razorpayPaymentId
        ? "paid"
        : body.paymentMethod === "cod"
          ? "cod_due"
          : "pending";

    if (!supabase) {
      // Graceful fallback response when Supabase env vars are not yet connected
      return Response.json({
        persistedToSupabase: false,
        order: {
          id: crypto.randomUUID(),
          order_code: orderCode,
          user_id: body.userId ?? null,
          customer_name: body.customerName.trim(),
          customer_phone: body.customerPhone.trim(),
          customer_email: body.customerEmail?.trim() || null,
          customer_segment: body.customerSegment || "office",
          order_type: body.orderType || "standard",
          fulfillment_type: body.fulfillmentType,
          boisar_area: body.boisarArea || "Boisar West",
          delivery_address:
            body.fulfillmentType === "home_delivery"
              ? body.deliveryAddress?.trim()
              : "Takeaway Pickup — La Baker Heritage Kitchen, Boisar",
          scheduled_date: body.scheduledDate,
          meal_slot: body.mealSlot,
          payment_method: body.paymentMethod,
          payment_status: paymentStatus,
          razorpay_order_id: body.razorpayOrderId || null,
          razorpay_payment_id: body.razorpayPaymentId || null,
          subtotal_inr: subtotalInr,
          delivery_charge_inr: deliveryChargeInr,
          total_inr: totalInr,
          special_instructions: body.specialInstructions?.trim() || null,
          kitty_party_details: body.kittyPartyDetails || null,
          status: paymentStatus === "paid" ? "confirmed" : "pending",
          created_at: new Date().toISOString(),
          order_items: body.items.map((item) => ({
            id: crypto.randomUUID(),
            item_id: item.itemId,
            item_name: item.itemName,
            category: item.category,
            dietary_type: item.dietaryType,
            variant_label: item.variantLabel || null,
            quantity: Math.max(1, Math.floor(item.quantity)),
            unit_price_inr: item.unitPriceInr,
            line_total_inr: Math.max(1, Math.floor(item.quantity)) * item.unitPriceInr,
            notes: item.notes || null,
          })),
        },
      });
    }

    const { data: insertedOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        user_id: body.userId ?? null,
        customer_name: body.customerName.trim(),
        customer_phone: body.customerPhone.trim(),
        customer_email: body.customerEmail?.trim() || null,
        customer_segment: body.customerSegment || "office",
        order_type: body.orderType || "standard",
        fulfillment_type: body.fulfillmentType,
        boisar_area: body.boisarArea || "Boisar West",
        delivery_address:
          body.fulfillmentType === "home_delivery"
            ? body.deliveryAddress?.trim()
            : "Takeaway Pickup — La Baker Heritage Kitchen, Boisar",
        scheduled_date: body.scheduledDate,
        meal_slot: body.mealSlot,
        payment_method: body.paymentMethod,
        payment_status: paymentStatus,
        razorpay_order_id: body.razorpayOrderId || null,
        razorpay_payment_id: body.razorpayPaymentId || null,
        razorpay_signature: body.razorpaySignature || null,
        subtotal_inr: subtotalInr,
        delivery_charge_inr: deliveryChargeInr,
        total_inr: totalInr,
        special_instructions: body.specialInstructions?.trim() || null,
        kitty_party_details: body.kittyPartyDetails || null,
        status: paymentStatus === "paid" ? "confirmed" : "pending",
      })
      .select()
      .single();

    if (orderError || !insertedOrder) {
      return Response.json({ error: orderError?.message || "Failed to save order" }, { status: 500 });
    }

    const itemsRows = body.items.map((item) => {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const unit = Math.max(0, Number(item.unitPriceInr) || 0);
      return {
        order_id: insertedOrder.id,
        item_id: item.itemId,
        item_name: item.itemName,
        category: item.category,
        dietary_type: item.dietaryType,
        variant_label: item.variantLabel || null,
        quantity: qty,
        unit_price_inr: unit,
        line_total_inr: qty * unit,
        notes: item.notes || null,
      };
    });

    const { data: insertedItems, error: itemsError } = await supabase
      .from("order_items")
      .insert(itemsRows)
      .select();

    if (itemsError) {
      return Response.json({ error: itemsError.message }, { status: 500 });
    }

    // Optional instant webhook alert to owner (Slack/Discord/Make/n8n)
    const webhookUrl = Netlify.env.get("OWNER_ORDER_WEBHOOK_URL");
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: `New La Baker Heritage Pre-Order ${orderCode} for ${body.scheduledDate} (${body.mealSlot}) - ₹${totalInr} [${body.paymentMethod.toUpperCase()}] by ${body.customerName} (${body.customerPhone})`,
            order: insertedOrder,
            items: insertedItems,
          }),
        });
      } catch {
        // Non-blocking webhook notification
      }
    }

    return Response.json({
      persistedToSupabase: true,
      order: { ...insertedOrder, order_items: insertedItems ?? itemsRows },
    });
  }

  if (req.method === "PATCH") {
    if (!supabase) {
      return Response.json({ error: "Supabase server credentials not configured" }, { status: 503 });
    }
    if (!isAuthorizedOwner(req)) {
      return Response.json({ error: "Invalid owner access PIN" }, { status: 401 });
    }
    const { orderId, status, paymentStatus } = (await req.json()) as {
      orderId?: string;
      status?: string;
      paymentStatus?: string;
    };
    if (!orderId) {
      return Response.json({ error: "orderId is required" }, { status: 400 });
    }
    const patch: Record<string, string> = {};
    if (status) patch.status = status;
    if (paymentStatus) patch.payment_status = paymentStatus;

    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", orderId)
      .select("*, order_items(*)")
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return Response.json({ order: data });
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config: Config = {
  path: "/api/orders",
};
