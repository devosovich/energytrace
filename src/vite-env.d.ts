/// <reference types="vite/client" />

/** Build-time settings, read from the environment. */
interface ImportMetaEnv {
  readonly VITE_BASE?: string;
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
