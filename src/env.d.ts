/** Injecté par vite.config.ts depuis package.json. */
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** Build MSIX pour le Microsoft Store : mises à jour gérées par le Store. */
  readonly VITE_MSIX_STORE_BUILD?: string;
}
