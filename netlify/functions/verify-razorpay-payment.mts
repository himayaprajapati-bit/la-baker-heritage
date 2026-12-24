import type { Config } from "@netlify/functions";
import { createClient } from "@supabase/supabase-js";

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    orderId?: string;
  };

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const keySecret = Netlify.env.get("RAZORPAY_KEY_SECRET");
  if (!keySecret) {
    if (body.razorpayOrderId?.startsWith("order_demo_")) {
      return Response.json({ verified: true, mode: "sandbox_demo" });
    }
    return Response.json({ error: "RAZORPAY_KEY_SECRET not configured" }, { status: 500 });
  }

  const expected = await hmacSha256Hex(
    keySecret,
    `${body.razorpayOrderId}|${body.razorpayPaymentId}`
  );

  if (!constantTimeEqual(expected, body.razorpaySignature || "")) {
    return Response.json({ verified: false, error: "Invalid payment signature" }, { status: 400 });
  }

  const supabaseUrl =
    Netlify.env.get("SUPABASE_URL") ||
    Netlify.env.get("VITE_SUPABASE_URL") ||
    "https://fcqmemwvjeyghbupckip.supabase.co";
  const serviceKey = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (supabaseUrl && serviceKey && body.orderId) {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        status: "confirmed",
        razorpay_order_id: body.razorpayOrderId,
        razorpay_payment_id: body.razorpayPaymentId,
        razorpay_signature: body.razorpaySignature,
      })
      .eq("id", body.orderId);
  }

  return Response.json({ verified: true, mode: "live" });
};

export const config: Config = {
  path: "/api/razorpay/verify",
};
