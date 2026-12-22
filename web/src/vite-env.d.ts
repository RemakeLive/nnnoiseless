/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_REPOSITORY_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_FASTENHANCER_STUDENTS_URL?: string;
  readonly VITE_FASTENHANCER_STUDENTS_REF?: string;
  readonly VITE_FASTENHANCER_MODELS_URL?: string;
  readonly VITE_HUGGINGFACE_OWNER?: string;
  readonly VITE_MODEL_RELEASE_TAG?: string;
  readonly VITE_MODEL_RELEASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
