/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Leave unset: the app calls /api on its own origin, which the Vite dev proxy
   * (VITE_API_PROXY_TARGET), vercel.json or nginx.conf forwards to z_building_backend.
   * Set it only to call the API host directly — that host must then list this app's
   * origin in its CORS_ALLOWED_ORIGINS.
   */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
