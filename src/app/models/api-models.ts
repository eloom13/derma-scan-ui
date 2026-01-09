// Enums matching backend
export enum SampleStatus {
  Queued = 0,
  Processing = 1,
  Scored = 2,
  PendingReview = 3,
  Reviewed = 4,
  Failed = 99
}

export enum TaskType {
  SkinLesionAnalysis = 1,
  HealthCheck = 2
}

export enum Decision {
  None = 0,
  AutoAccept = 1,
  PendingReview = 2,
  Alert = 3,
  AutoReject = 4
}

export enum DiagnosisType {
  Unknown = 0,
  ActinicKeratoses = 1,   // akiec - Prekancerozno
  BasalCellCarcinoma = 2, // bcc - Karcinom
  BenignKeratosis = 3,    // bkl - Benigno
  Dermatofibroma = 4,     // df - Benigno
  Melanoma = 5,           // mel - Maligno (OPASNO!)
  MelanocyticNevi = 6,    // nv - Mladeži (Benigno)
  VascularLesion = 7      // vasc - Benigno
}

// Diagnosis labels mapping - for display
export const DiagnosisLabels: { [key: string]: { name: string; description: string; severity: 'benign' | 'precancer' | 'malignant' } } = {
  'akiec': { name: 'Aktinska Keratoza', description: 'Prekancerozna lezija', severity: 'precancer' },
  'bcc': { name: 'Bazalni Karcinom', description: 'Karcinom bazalnih ćelija', severity: 'malignant' },
  'bkl': { name: 'Benigna Keratoza', description: 'Dobroćudna keratoza', severity: 'benign' },
  'df': { name: 'Dermatofibrom', description: 'Dobroćudni fibrozni tumor', severity: 'benign' },
  'mel': { name: 'Melanom', description: 'Maligni tumor kože - OPASNO!', severity: 'malignant' },
  'nv': { name: 'Melanocitni Nevus', description: 'Obični madež (benigno)', severity: 'benign' },
  'vasc': { name: 'Vaskularna Lezija', description: 'Vaskularna promjena', severity: 'benign' }
};

// Interfaces matching backend DTOs
export interface Prediction {
  predictedLabel: string;
  score: string; // Backend vraća kao formatiran string npr. "73.5%"
  decision: string;
}

export interface ImageSample {
  id: string;
  status: SampleStatus;
  label?: string;
  imagePath: string;
  predictions?: Prediction[];
}

export interface PendingReviewSample {
  id: string;
  imagePath: string;
  suggestedLabel: string;
  confidence: string;
}

export interface ReviewRequest {
  sampleId: string;
  diagnosis: string; // String kod iz Enuma: "mel", "nv", "bcc"...
}

export interface UploadResponse {
  message: string;
  sampleId: string;
}

export interface UploadStats {
  todayUploads: number;
  pendingReview: number;
  reviewed: number;
}
