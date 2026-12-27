interface AppConfig {
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
}

declare global {
  interface Window {
    APP_CONFIG?: AppConfig
  }
}

// config.js (рантайм, Docker/GitHub Pages) имеет приоритет над переменными сборки
const runtime = window.APP_CONFIG ?? {}

export const config = {
  supabaseUrl: runtime.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || "",
  supabaseAnonKey: runtime.SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "",
}
