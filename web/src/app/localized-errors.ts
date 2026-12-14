import { t } from '../i18n';
import { errorMessage, ModelDownloadError } from './errors';

// Workers and AudioWorklets report diagnostics without the page's language preferences.
const diagnostics: Record<string, string> = {
  'Isolator busy': 'isolatorBusy',
  'Isolator duration': 'isolatorDuration',
  'Cannot start ONNX Runtime': 'onnxStartup',
  'Inference fell behind. Try FastEnhancer tiny or RNNoise.': 'inferenceBehind',
  'Unexpected FastEnhancer input': 'unexpectedEnhancerInput',
  'Invalid model output': 'invalidModelOutput',
};

export function localizedDiagnostic(error: unknown): string {
  if (error instanceof ModelDownloadError) return t('studio.diagnostics.downloadModel', { file: error.file });
  const message = errorMessage(error);
  return Object.hasOwn(diagnostics, message) ? t(`studio.diagnostics.${diagnostics[message]}`) : message;
}
