import { createClient } from "@supabase/supabase-js";

const fallbackSupabaseUrl = "https://ejpemldbilulxrjvynll.supabase.co";
const fallbackSupabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVqcGVtbGRiaWx1bHhyanZ5bmxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNTU3OTcsImV4cCI6MjA5NDgzMTc5N30.ZJljv4W6PJq9xktBpYF-xoVTyMAtO1eFrRHZlKOiHYk";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || fallbackSupabaseUrl;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || fallbackSupabaseAnonKey;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const uploadImageIfNeeded = async (value: string, folder: string) => {
  if (!supabase || !value || !value.startsWith("data:")) return value;

  const response = await fetch(value);
  const blob = await response.blob();
  const extension = blob.type.split("/")[1] || "png";
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("site-images")
    .upload(path, blob, {
      contentType: blob.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from("site-images").getPublicUrl(path);
  return data.publicUrl;
};

export const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;

  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown; details?: unknown; hint?: unknown; code?: unknown };
    const parts = [candidate.message, candidate.details, candidate.hint, candidate.code]
      .filter((part): part is string => typeof part === "string" && part.trim().length > 0);

    if (parts.length) return parts.join(" ");
  }

  return "No se pudo completar la operación. Revisa Supabase.";
};
