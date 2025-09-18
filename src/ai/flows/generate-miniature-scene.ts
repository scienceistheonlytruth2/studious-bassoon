// src/ai/flows/generate-miniature-scene.ts
'use server';
/**
 * @fileOverview Generates a whimsical image by placing a miniaturized version of a person into a mouse house backdrop.
 *
 * - generateMiniatureScene - A function that handles the image generation process.
 * - GenerateMiniatureSceneInput - The input type for the generateMiniatureScene function.
 * - GenerateMiniatureSceneOutput - The return type for the generateMiniatureScene function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMiniatureSceneInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  backdropDescription: z.string().describe('The description of the mouse house backdrop.'),
  customDescription: z.string().optional().describe('An optional user-provided description for the scene.'),
  model: z.string().optional().describe('The model to use for generation.'),
});
export type GenerateMiniatureSceneInput = z.infer<typeof GenerateMiniatureSceneInputSchema>;

const GenerateMiniatureSceneOutputSchema = z.object({
  generatedImage: z.string().describe('The generated image as a data URI.'),
});
export type GenerateMiniatureSceneOutput = z.infer<typeof GenerateMiniatureSceneOutputSchema>;

export async function generateMiniatureScene(input: GenerateMiniatureSceneInput): Promise<GenerateMiniatureSceneOutput> {
  return generateMiniatureSceneFlow(input);
}

const generateMiniatureSceneFlow = ai.defineFlow(
  {
    name: 'generateMiniatureSceneFlow',
    inputSchema: GenerateMiniatureSceneInputSchema,
    outputSchema: GenerateMiniatureSceneOutputSchema,
  },
  async (input) => {
    console.log('generateMiniatureSceneFlow input:', {
      model: input.model,
      backdropDescription: input.backdropDescription,
      customDescription: input.customDescription,
      photoDataUriLength: input.photoDataUri.length,
    });
    const textPrompt = `You are a creative image generator. Your task is to take a photo of a person and place a miniature version of them into a whimsical mouse house backdrop.

Make the person look like they naturally fit in the scene, with realistic scale, lighting, and style that matches the backdrop.

Backdrop Description: ${input.backdropDescription}
${input.customDescription ? `User's scene description: ${input.customDescription}` : ''}

Generate the final image. Do not include any text in your response, only the image.
`;

    const modelToUse = input.model || 'googleai/gemini-1.5-flash';

    // The 'gemini-2.5-flash-image-preview' model requires both TEXT and IMAGE modalities.
    const responseModalities: ('TEXT' | 'IMAGE')[] = modelToUse === 'googleai/gemini-2.5-flash-image-preview' ? ['TEXT', 'IMAGE'] : ['IMAGE'];
    
    console.log(`Using model: ${modelToUse} with modalities: ${responseModalities.join(', ')}`);

    const {media} = await ai.generate({
      model: modelToUse,
      prompt: [
        {text: textPrompt},
        {media: {url: input.photoDataUri}},
      ],
      config: {
        responseModalities: responseModalities,
      },
    });

    if (!media?.url) {
      console.error('Image generation failed. The model did not return an image.');
      throw new Error('Image generation failed. The model did not return an image. Please try a different photo or description.');
    }
    
    console.log('Image generation successful, returning data URI.');
    return {generatedImage: media.url};
  }
);
