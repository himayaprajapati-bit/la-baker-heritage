import type { Config } from "@netlify/functions";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let amountInr = 0;
  let receipt = `lbh_${Date.now()}`;
  try {
    const body = (await req.json()) as { amountInr?: number; receipt?: string };
    amountInr = Number(body.amountInr) || 0;
    if (body.receipt) receipt = body.receipt;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (amountInr <= 0) {
    return Response.json({ error: "Amount must be greater than zero" }, { status: 400 });
  }

  const amountPaise = Math.round(amountInr * 100);
  const keyId = Netlify.env.get("RAZORPAY_KEY_ID") || Netlify.env.get("VITE_RAZORPAY_KEY_ID");
  const keySecret = Netlify.env.get("RAZORPAY_KEY_SECRET");

  if (!keyId || !keySecret) {
    // Graceful sandbox simulation when merchant keys have not yet been added
    return Response.json({
      mode: "sandbox_demo",
      keyId: null,
      orderId: `order_demo_${Date.now()}`,
      amountPaise,
      currency: "INR",
      receipt,
    });
  }

  const basicAuth = btoa(`${keyId}:${keySecret}`);
  const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
    }),
  });

  if (!rzpResponse.ok) {
    const errText = await rzpResponse.text();
    return Response.json(
      { error: "Razorpay order creation failed", details: errText },
      { status: 502 }
    );
  }

  const rzpOrder = (await rzpResponse.json()) as {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
  };

  return Response.json({
    mode: "live",
    keyId,
    orderId: rzpOrder.id,
    amountPaise: rzpOrder.amount,
    currency: rzpOrder.currency,
    receipt: rzpOrder.receipt,
  });
};

export const config: Config = {
  path: "/api/razorpay/create-order",
};
