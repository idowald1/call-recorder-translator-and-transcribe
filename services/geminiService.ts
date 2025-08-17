
import { GoogleGenAI, Type, GenerateContentResponse, GenerateContentParameters } from "@google/genai";
import { CallInsights, LanguageSegment } from "../types";

let ai: GoogleGenAI | null = null;

export const initializeAi = (apiKey: string) => {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  } else {
    ai = null;
  }
};

export const isAiAvailable = () => !!ai;

const INSIGHTS_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A concise summary of the entire voice memo, capturing the main points and purpose."
        },
        actionItems: {
            type: Type.ARRAY,
            description: "A list of specific, actionable tasks or follow-ups mentioned in the memo.",
            items: {
                type: Type.OBJECT,
                properties: {
                    text: {
                        type: Type.STRING,
                        description: "The specific action item text."
                    }
                }
            }
        }
    }
};

export const getInsights = async (transcript: string): Promise<CallInsights | { error: string }> => {
  if (!isAiAvailable()) return { error: "API Key not configured. Please set it in Settings." };
  try {
    const prompt = `Analyze the following voice memo transcript and provide a concise summary and a list of any action items.
        \n\nTranscript:\n${transcript}`;

    const response = await ai!.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: INSIGHTS_SCHEMA,
        },
    });
    
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    return parsedJson as CallInsights;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error generating insights with Gemini API:", error);
    return { error: `An error occurred while generating insights: ${errorMessage}`};
  }
};

export const generateTitle = async (transcript: string): Promise<string> => {
    if (!isAiAvailable()) return "Untitled (API Key Needed)";
    try {
        const prompt = `Based on the following transcript, create a short, descriptive title (4-6 words max).
        \n\nTranscript:\n${transcript}\n\nTitle:`;

        const response: GenerateContentResponse = await ai!.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        return response.text.replace(/["']/g, "").trim() || "Untitled Recording";

    } catch (error) {
        console.error("Error generating title with Gemini API:", error);
        return "Untitled Recording";
    }
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<string> => {
  if (!isAiAvailable()) return "Transcription requires an API Key. Please set it in Settings.";
  try {
    const audioPart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Audio,
      },
    };
    const textPart = {
      text: "Transcribe this audio recording accurately."
    };

    const response = await ai!.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [audioPart, textPart] },
    });
    
    return response.text;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error transcribing audio with Gemini API:", error);
    return `Error during transcription: ${errorMessage}`;
  }
};

export const translateText = async (transcript: string, targetLanguage: string): Promise<string> => {
  if (!isAiAvailable()) return "Translation requires an API Key. Please set it in Settings.";
  try {
    const prompt = `Translate the following text into ${targetLanguage}. Do not add any extra commentary, explanations, or introductory phrases. Provide only the translated text itself.\n\nText:\n${transcript}`;

    const response = await ai!.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error translating text with Gemini API:", error);
    return `Error during translation: ${errorMessage}`;
  }
};


const LANGUAGE_ANALYSIS_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        segments: {
            type: Type.ARRAY,
            description: "An array of text segments, each with its identified language.",
            items: {
                type: Type.OBJECT,
                properties: {
                    text: {
                        type: Type.STRING,
                        description: "A segment of the transcript, preserving original punctuation and line breaks."
                    },
                    language: {
                        type: Type.STRING,
                        description: "The identified language of this text segment (e.g., 'English', 'Spanish')."
                    }
                },
                required: ['text', 'language']
            }
        }
    },
    required: ['segments']
};

export const analyzeTranscriptForLanguages = async (transcript: string): Promise<{ segments: LanguageSegment[] } | { error: string }> => {
  if (!isAiAvailable()) return { error: "Language analysis requires an API Key. Please set it in Settings." };
  try {
    const prompt = `Analyze the following transcript. Segment it into parts based on the language being spoken. Identify the language for each segment. Maintain the original text, including punctuation and line breaks, for each segment.
        \n\nTranscript:\n${transcript}`;

    const response = await ai!.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: LANGUAGE_ANALYSIS_SCHEMA,
        },
    });
    
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    if (!parsedJson.segments) {
        // Fallback for unexpected structure
        return { segments: [{ text: transcript, language: 'Unknown' }] };
    }

    return parsedJson as { segments: LanguageSegment[] };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error analyzing transcript languages with Gemini API:", error);
    return { error: `An error occurred during language analysis: ${errorMessage}`};
  }
};