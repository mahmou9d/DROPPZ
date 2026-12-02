import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const getDeviceId = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("X-Device-ID");
};

export const getCurrentLang = (): "ar" | "en" => {
  if (typeof window === "undefined") return "ar";
  return localStorage.getItem("lang")?.toLowerCase() === "en" ? "en" : "ar";
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: (url, options = {}) => {
      const headers = new Headers(options.headers || {});
      const deviceId = getDeviceId();
      if (deviceId) {
        headers.set("x-device-id", deviceId);
      }
      return fetch(url, { ...options, headers });
    },
  },
});

