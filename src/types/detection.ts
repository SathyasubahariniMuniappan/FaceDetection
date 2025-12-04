export type DetectionResult = 'mask_detected' | 'no_mask' | 'uncertain';

export type DetectionSource = 'camera' | 'upload';

export interface Detection {
  id: string;
  result: DetectionResult;
  confidence: number;
  source: DetectionSource;
  session_id?: string;
  created_at: string;
}

export interface DetectionStats {
  total: number;
  mask_detected: number;
  no_mask: number;
  uncertain: number;
  averageConfidence: number;
}

export interface FaceDetection {
  topLeft: [number, number];
  bottomRight: [number, number];
  probability: number;
  landmarks?: number[][];
}
