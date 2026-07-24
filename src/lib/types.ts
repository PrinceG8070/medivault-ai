export type UserRole = 'PATIENT' | 'DOCTOR';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  patientId?: string;
  avatarUrl?: string;
  phone?: string;
  age?: string | number;
  gender?: string;
  bloodGroup?: string;
  allergies?: string;
  conditions?: string;
  emergencyContact?: string;
  baselineGlucoseTarget?: string;
  baselineBPTarget?: string;
}

export type IndicatorStatus = 'NORMAL' | 'WARNING' | 'ALERT';

export interface TestParameter {
  id: string;
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: IndicatorStatus;
  explanation: string;
}

export interface Recommendation {
  category: 'DIET' | 'LIFESTYLE' | 'DOCTOR_FOLLOWUP';
  title: string;
  description: string;
}

export interface AiAnalysisResult {
  reportId: string;
  reportTitle: string;
  reportDate: string;
  patientName?: string;
  labName?: string;
  reportCategory: string;
  summary: string;
  isMedicalReport?: boolean;
  isBlurry?: boolean;
  qualityErrorMsg?: string;
  normalParameters: TestParameter[];
  flaggedParameters: TestParameter[];
  recommendations: Recommendation[];
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  dateUploaded: string;
  labName: string;
  fileUrl?: string;
  fileName: string;
  fileType: string;
  analysis: AiAnalysisResult;
}

export interface VitalsTrend {
  date: string;
  bloodPressureSys: number;
  bloodPressureDia: number;
  glucose: number;
  hemoglobin: number;
  cholesterol: number;
}

