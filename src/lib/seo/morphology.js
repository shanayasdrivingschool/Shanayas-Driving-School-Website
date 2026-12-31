// Shared by the worker, loader and cache. No browser globals or premium data.
export const MORPHOLOGY_VERSION = 'porter2-2.0.1-v1';
export const MAX_MORPHOLOGY_BYTES = 20 * 1024 * 1024;

export function validateMorphologyData(data) {
  const en = data?.en;
  if (!en || !Array.isArray(en.nouns?.irregularNouns) || !en.nouns?.regexNoun ||
      !Array.isArray(en.verbs?.irregularVerbs) || !en.verbs?.regexVerb ||
      !Array.isArray(en.adjectives?.irregularAdjectives) || !en.adjectives?.regexAdjective) {
    throw new Error('The JSON must contain compatible Yoast English noun, verb and adjective rules under en.');
  }
  return data;
}
