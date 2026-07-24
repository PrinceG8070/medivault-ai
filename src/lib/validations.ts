import { z } from 'zod';

// Zod Schema for incoming File Upload & Analyze Request
export const analyzeRequestSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  fileName: z.string().optional().default('lab_report.pdf'),
  fileType: z.string().optional().default('application/pdf'),
  fileData: z.string().min(1, 'File payload or Base64 data is required'),
});

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;

// Zod Schema for Patient Metrics Query
export const patientMetricsQuerySchema = z.object({
  patientId: z.string().min(1, 'Patient ID parameter is required'),
});

// Zod Schema for Doctor Search Query
export const doctorSearchQuerySchema = z.object({
  query: z.string().min(1, 'Search query or Patient ID is required'),
});

// Zod Schema for Strict Gemini AI Output Schema
export const structuredMetricSchema = z.object({
  name: z.string(),
  value: z.string(),
  unit: z.string(),
  status: z.enum(['NORMAL', 'ATTENTION', 'ALERT', 'HIGH', 'LOW']),
  referenceRange: z.string(),
  explanation: z.string().optional().default(''),
});

export const structuredRecommendationSchema = z.object({
  category: z.enum(['DIET', 'LIFESTYLE', 'DOCTOR_FOLLOWUP']).optional().default('LIFESTYLE'),
  title: z.string(),
  description: z.string(),
});

export const structuredGeminiOutputSchema = z.object({
  summary: z.string().min(5, 'Summary must be descriptive'),
  isMedicalReport: z.boolean().optional().default(true),
  isBlurry: z.boolean().optional().default(false),
  qualityErrorMsg: z.string().optional().default(''),
  metrics: z.array(structuredMetricSchema),
  flaggedItems: z.array(z.string()).optional().default([]),
  recommendations: z.array(z.string().or(structuredRecommendationSchema)),
});

export type StructuredGeminiOutput = z.infer<typeof structuredGeminiOutputSchema>;

