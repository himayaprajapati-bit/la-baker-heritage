import type { Config } from "@netlify/functions";

export default async (req: Request) => {
  if (req.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const supabaseUrl =
    Netlify.env.get("SUPABASE_URL") ||
    Netlify.env.get("VITE_SUPABASE_URL") ||
    "https://fcqmemwvjeyghbupckip.supabase.co";
  const supabaseAnonKey = Netlify.env.get("VITE_SUPABASE_ANON_KEY") || "";
  const razorpayKeyId = Netlify.env.get("RAZORPAY_KEY_ID") || Netlify.env.get("VITE_RAZORPAY_KEY_ID") || "";
  const razorpayKeySecret = Netlify.env.get("RAZORPAY_KEY_SECRET") || "";
  const supabaseServiceKey = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  return Response.json({
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
    supabaseAdminConfigured: Boolean(supabaseUrl && supabaseServiceKey),
    supabaseUrl,
    supabaseAnonKey,
    razorpayConfigured: Boolean(razorpayKeyId && razorpayKeySecret),
    razorpayKeyId: razorpayKeyId || null,
    codExtraDeliveryChargeInr: 45,
  });
};

export const config: Config = {
  path: "/api/config",
};
