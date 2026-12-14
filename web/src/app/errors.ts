export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export class ModelDownloadError extends Error {
  constructor(readonly file: string) {
    super(`Could not download ${file}`);
  }
}
