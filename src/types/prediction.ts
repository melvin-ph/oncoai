export type SurroundingStatus = 'CLEAR' | 'REVIEW' | 'INDETERMINATE';
export type BoundaryType = 'REGULAR' | 'IRREGULAR' | 'INDETERMINATE';
export type IntensityType = 'NORMAL' | 'ELEVATED' | 'ABNORMAL' | 'INDETERMINATE';

export interface NodulePrediction {
  max_probability: number;
  threshold: number;
  min_area: number;
  inference_time: number;
  has_nodule: boolean;
  area_px?: number;
  dimensions_mm?: string;
  staging?: string;
  subtypes?: string;
}

export interface SurroundingRegionData {
  mask?: string;
  radius_px: number;
  status: SurroundingStatus;
  local_intensity: IntensityType | null;
  boundary: BoundaryType | null;
  confidence: number | null;
  notes?: string;
}

export interface PredictionImages {
  original: string;
  mask: string;
  overlay: string;
  surrounding_overlay?: string;
  boundary_mask?: string;
}

export interface PredictionResult {
  success: boolean;
  prediction: NodulePrediction;
  images: PredictionImages;
  nodule?: {
    mask: string;
    probability: number;
    area: number;
  };
  surrounding_region?: SurroundingRegionData;
  is_mock?: boolean;
  message?: string;
}

export interface SystemHealth {
  status: 'ONLINE' | 'STANDBY' | 'OFFLINE';
  gpu: string;
  device: string;
  model: string;
  framework: string;
  version: string;
  latency_ms?: number;
}

export interface DemoSample {
  id: string;
  name: string;
  patientId: string;
  sliceIndex: number;
  seriesId: string;
  description: string;
  thumbnail?: string;
  hasNodule: boolean;
  defaultRadius: number;
  probability: number;
  threshold: number;
  minArea: number;
  inferenceTime: number;
  noduleAreaPx: number;
  dimensionsMm: string;
  surroundingStatus: SurroundingStatus;
  boundary: BoundaryType;
  localIntensity: IntensityType;
  confidence: number;
  findings: string;
  noduleCenter: { x: number; y: number; r: number };
}
