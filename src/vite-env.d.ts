/// <reference types="vite/client" />

/** Build-time settings, read from the environment. */
interface ImportMetaEnv {
  readonly VITE_BASE?: string;
  readonly VITE_SITE_URL?: string;
  /** BerryTrace CRM lead endpoint for the EnergyTrace list, e.g. https://crm.example/api/v1/leads/energytrace. */
  readonly VITE_LEADS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
