import type { Config } from "@netlify/functions";
import { createClient } from "@supabase/supabase-js";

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

function isAuthorizedOwner(req: Request): boolean {
  const ownerPin = Netlify.env.get("OWNER_ACCESS_PIN") || "LBH2026";
  const providedPin = req.headers.get("x-owner-pin");
  return Boolean(providedPin && providedPin === ownerPin);
}

export default async (req: Request) => {
  const supabase = getSupabaseAdmin();

  if (req.method === "GET") {
    if (!supabase) {
      return Response.json({ items: [], supabaseConnected: false });
    }
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (error) {
      return Response.json({ items: [], supabaseConnected: true, warning: error.message });
    }
    return Response.json({ items: data ?? [], supabaseConnected: true });
  }

  if (!isAuthorizedOwner(req)) {
    return Response.json({ error: "Invalid owner access PIN" }, { status: 401 });
  }

  if (req.method === "POST") {
    const body = (await req.json()) as Record<string, unknown>;
    if (!supabase) {
      return Response.json({ savedToSupabase: false, item: body });
    }
    const { data, error } = await supabase
      .from("menu_items")
      .upsert(body, { onConflict: "id" })
      .select()
      .single();

    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ savedToSupabase: true, item: data });
  }

  if (req.method === "DELETE") {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return Response.json({ error: "Missing menu item id" }, { status: 400 });
    if (!supabase) {
      return Response.json({ deletedFromSupabase: false, id });
    }
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ deletedFromSupabase: true, id });
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config: Config = {
  path: "/api/menu",
};
