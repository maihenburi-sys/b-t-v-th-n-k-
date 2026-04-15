import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AIStyle {
  id: string;
  name: string;
  icon: string;
  prompt: string;
}

export const AI_STYLES: AIStyle[] = [
  { id: 'cartoon', name: 'Hoạt hình', icon: '🎨', prompt: 'vibrant 3D cartoon style, Disney/Pixar aesthetic, smooth textures' },
  { id: 'crayon', name: 'Bút sáp', icon: '🖍️', prompt: 'childish crayon drawing style, textured wax strokes, colorful and messy' },
  { id: 'watercolor', name: 'Tranh nước', icon: '💧', prompt: 'soft watercolor painting, bleeding edges, artistic and gentle' },
  { id: 'anime', name: 'Anime', icon: '✨', prompt: 'cute studio ghibli anime style, detailed backgrounds, soft lighting' },
  { id: 'clay', name: 'Đất sét', icon: '🧸', prompt: 'claymation style, stop-motion look, tactile clay textures' },
];

export async function generateMagicImage(
  base64Image: string,
  style: AIStyle,
  description: string
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: 'image/png',
            },
          },
          {
            text: `This is a simple sketch by a child. Please reimagine it as a complete, beautiful piece of art. 
            Style: ${style.prompt}. 
            Subject: ${description || 'the things in the drawing'}. 
            Keep the basic composition and elements from the sketch but make it look professional and magical in the specified style.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return null;
  }
}
