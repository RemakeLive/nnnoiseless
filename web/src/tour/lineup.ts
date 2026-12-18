import published from '../comparison/published.json';
import tracks from './tracks.json';

// tracks.json is also the listening reel order. After the original take,
// every track except the teacher is a student, including the flagship.
export const [original, ...modelIds] = tracks;
export const teacher = { id: 'inworld', name: 'Voice Isolator', label: 'Inworld', validationId: 'vi' };
export const flagship = { id: 'large', paired: published.validation.pairedLargeVsVoiceIsolator };
export const studentIds = modelIds.filter(id => id !== teacher.id);
export const tourTitle = 'FastEnhancer × ' + teacher.label;

export const modelName = (id: string) => id === teacher.id ? teacher.name : id;
export const label = (name: string) => modelName(name) === teacher.name ? teacher.label : name;
