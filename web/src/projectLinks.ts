// Single source for every public owner/repository URL. When a repository
// moves, change the default here (or set the VITE_* variable in web/.env,
// see web/.env.example) instead of editing call sites.
const env = import.meta.env;
const trimSlash = (value?: string) => value?.replace(/\/$/, '');

export const repositoryUrl = trimSlash(env.VITE_REPOSITORY_URL) || 'https://github.com/RemakeLive/nnnoiseless';
export const siteUrl = trimSlash(env.VITE_SITE_URL) || 'https://remakelive.github.io/nnnoiseless';

export const fastenhancerStudentsUrl =
  trimSlash(env.VITE_FASTENHANCER_STUDENTS_URL) || 'https://github.com/nglmercer/fastenhancer-students';
export const fastenhancerStudentsRef =
  env.VITE_FASTENHANCER_STUDENTS_REF || '39c341edfb2421464078110bf912e22dcb89bd4b';
export const fastenhancerStudentsBlobUrl =
  `${fastenhancerStudentsUrl}/blob/${fastenhancerStudentsRef}`;

export const huggingFaceOwner = env.VITE_HUGGINGFACE_OWNER || 'melser';
export const fastenhancerModelsUrl =
  trimSlash(env.VITE_FASTENHANCER_MODELS_URL) || `https://huggingface.co/${huggingFaceOwner}/fastenhancer-students-onnx`;

// Release assets live on this repository, so they follow repositoryUrl.
export const modelReleaseTag = env.VITE_MODEL_RELEASE_TAG || 'fastenhancer-students-48k-v1';
export const modelReleaseUrl =
  trimSlash(env.VITE_MODEL_RELEASE_URL) || `${repositoryUrl}/releases/tag/${modelReleaseTag}`;
