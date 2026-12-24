/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTACT_ENDPOINT?: string
  readonly VITE_DATASET_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
