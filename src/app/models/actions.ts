'use server';

import { listModels } from 'genkit';

/**
 * Fetches a list of available Google AI models suitable for image generation.
 * @returns A promise that resolves to an array of model objects with id and name.
 */
export async function getAvailableModels(): Promise<{ id: string; name: string }[]> {
  console.log('Fetching available models...');
  const allModels = await listModels();

  // We only want googleai models that support vision/image generation
  // and are not text embedding or tts models.
  const filteredModels = allModels.filter(
    (m) =>
      m.startsWith('googleai/') &&
      !m.includes('embed') &&
      !m.includes('text') &&
      !m.includes('tts')
  );

  console.log(`Found ${filteredModels.length} suitable models.`);

  return filteredModels.map((modelId) => {
    // Attempt to create a more human-readable name
    const name = modelId
      .replace('googleai/', '')
      .replace(/-/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    return { id: modelId, name };
  });
}
