export interface RazorpayCreateOrderResult {
  mode: "live" | "sandbox_demo";
  keyId: string | null;
  orderId: string;
  amountPaise: number;
  currency: string;
  receipt: string;
}

export interface RazorpaySuccessPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  mode: "live" | "sandbox_demo";
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function createServerRazorpayOrder(
  amountInr: number,
  receipt: string
): Promise<RazorpayCreateOrderResult> {
  try {
    const res = await fetch("/api/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountInr, receipt }),
    });
    if (res.ok) {
      return (await res.json()) as RazorpayCreateOrderResult;
    }
  } catch {
    // Fallback below if functions aren't running
  }

  return {
    mode: "sandbox_demo",
    keyId: null,
    orderId: `order_demo_${Date.now()}`,
    amountPaise: Math.round(amountInr * 100),
    currency: "INR",
    receipt,
  };
}

export async function verifyServerRazorpayPayment(payload: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  orderId?: string;
}): Promise<{ verified: boolean }> {
  try {
    const res = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return (await res.json()) as { verified: boolean };
    }
  } catch {
    // Demo fallback
  }
  return { verified: payload.razorpayOrderId.startsWith("order_demo_") };
}
