import { GoogleGenAI, Type } from '@google/genai';
import { structuredGeminiOutputSchema, StructuredGeminiOutput } from './validations';

export async function analyzeMedicalDocumentWithGemini(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<StructuredGeminiOutput> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your-gemini-api-key')) {
    throw new Error('GEMINI_API_KEY is not configured or is invalid. Please set a valid key in your environment variables.');
  }

  const base64Content = fileBuffer.toString('base64');
  
  // High-fidelity instructions for schema extraction
  const systemPrompt = `You are a medical document OCR & clinical vision system. Analyze the attached document image or PDF (${fileName}).

Examine the actual image/PDF content directly:
1. Is this document a real medical lab report / blood test / diagnostic test (e.g. Complete Blood Count, Metabolic Panel, Lipid Panel, Thyroid, Liver/Kidney function)?
   - Set "isMedicalReport": true if it contains health test parameters.
   - Set "isMedicalReport": false ONLY if the image is clearly a non-medical picture (e.g. animal, car, nature photo, store receipt).

2. Is the document legible?
   - Set "isBlurry": false if test values can be read.
   - Set "isBlurry": true ONLY if the image is too blurry/dark to read test values.

Extract all test metrics and return JSON matching the specified response schema. Ensure you extract the values and reference ranges accurately. For the status field, determine if the value is NORMAL, HIGH, or LOW based on the reference range if not explicitly stated in the report.`;

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: [
        {
          inlineData: {
            mimeType: mimeType || 'application/pdf',
            data: base64Content,
          },
        },
        systemPrompt,
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: '2-sentence executive summary of key lab findings' },
            isMedicalReport: { type: Type.BOOLEAN, description: 'Whether the document is a medical report' },
            isBlurry: { type: Type.BOOLEAN, description: 'Whether the document is too blurry to read' },
            qualityErrorMsg: { type: Type.STRING, description: 'Description of validation error or empty string' },
            metrics: {
              type: Type.ARRAY,
              description: 'Extracted medical test metrics',
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: 'Name of the metric (e.g., Fasting Blood Glucose, Hemoglobin)' },
                  value: { type: Type.STRING, description: 'Observed value' },
                  unit: { type: Type.STRING, description: 'Measurement unit' },
                  status: { 
                    type: Type.STRING, 
                    description: 'Status of the metric relative to the reference range',
                    enum: ['NORMAL', 'ATTENTION', 'ALERT', 'HIGH', 'LOW'] 
                  },
                  referenceRange: { type: Type.STRING, description: 'Standard reference range' },
                  explanation: { type: Type.STRING, description: 'A short medical explanation of what this metric means' }
                },
                required: ['name', 'value', 'unit', 'status', 'referenceRange', 'explanation']
              }
            },
            flaggedItems: {
              type: Type.ARRAY,
              description: 'List of items requiring medical attention',
              items: { type: Type.STRING }
            },
            recommendations: {
              type: Type.ARRAY,
              description: 'Clinical recommendations for lifestyle/follow-up based on metrics',
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { 
                    type: Type.STRING, 
                    enum: ['DIET', 'LIFESTYLE', 'DOCTOR_FOLLOWUP'] 
                  },
                  title: { type: Type.STRING, description: 'Recommendation title' },
                  description: { type: Type.STRING, description: 'Detailed recommendation description' }
                },
                required: ['category', 'title', 'description']
              }
            }
          },
          required: [
            'summary',
            'isMedicalReport',
            'isBlurry',
            'qualityErrorMsg',
            'metrics',
            'flaggedItems',
            'recommendations'
          ]
        },
        temperature: 0.1,
      },
    });

    const rawText = response.text || '';
    if (!rawText) {
      throw new Error('Gemini model returned an empty response.');
    }

    const parsed = JSON.parse(rawText);
    
    // Validate output with Zod to ensure type-safety
    return structuredGeminiOutputSchema.parse(parsed);
  } catch (error: any) {
    console.error('[Gemini AI Processing Error]:', error);
    throw new Error(`Gemini AI analysis failed: ${error?.message || error}`);
  }
}
