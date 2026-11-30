/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTENT_SUPABASE_URL?: string;
  readonly VITE_CONTENT_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_CENTRAL_AUTH_SUPABASE_URL?: string;
  readonly VITE_CENTRAL_AUTH_SUPABASE_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
