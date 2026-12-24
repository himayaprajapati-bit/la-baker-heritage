import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_SUPABASE_URL = "https://fcqmemwvjeyghbupckip.supabase.co";
const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_SUPABASE_URL;
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseClientConfigured = Boolean(
  envUrl && envKey && !envUrl.includes("your-project-ref") && !envKey.includes("your-supabase")
);

let clientInstance: SupabaseClient | null = isSupabaseClientConfigured
  ? createClient(envUrl!, envKey!)
  : null;

export function getSupabaseClient(): SupabaseClient | null {
  return clientInstance;
}

export async function ensureSupabaseClient(): Promise<{
  client: SupabaseClient | null;
  configured: boolean;
}> {
  if (clientInstance) {
    return { client: clientInstance, configured: true };
  }
  try {
    const res = await fetch("/api/config");
    if (!res.ok) return { client: null, configured: false };
    const data = (await res.json()) as {
      supabaseConfigured?: boolean;
      supabaseUrl?: string;
      supabaseAnonKey?: string;
    };
    if (data.supabaseConfigured && data.supabaseUrl && data.supabaseAnonKey) {
      clientInstance = createClient(data.supabaseUrl, data.supabaseAnonKey);
      return { client: clientInstance, configured: true };
    }
  } catch {
    // Ignore when running purely static preview without functions
  }
  return { client: null, configured: false };
}
