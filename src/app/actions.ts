'use server';

import {
  generateMiniatureScene,
  type GenerateMiniatureSceneInput,
} from '@/ai/flows/generate-miniature-scene';

export async function createMiniatureScene(input: GenerateMiniatureSceneInput) {
  console.log('createMiniatureScene action started.');
  try {
    const result = await generateMiniatureScene(input);
    if (!result.generatedImage) {
      throw new Error('Image generation failed to produce an image.');
    }
    console.log('createMiniatureScene action successful.');
    return { success: true, image: result.generatedImage };
  } catch (error) {
    console.error('Error in createMiniatureScene action:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      success: false,
      error: `Sorry, we couldn't create your miniature. ${errorMessage}`,
    };
  }
}
