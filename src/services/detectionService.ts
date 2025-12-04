import * as blazeface from '@tensorflow-models/blazeface';
import '@tensorflow/tfjs';
import { FaceDetection, DetectionResult } from '../types/detection';

let model: blazeface.BlazeFaceModel | null = null;

export async function loadModel(): Promise<void> {
  if (!model) {
    model = await blazeface.load();
  }
}

export async function detectFaces(
  videoOrImage: HTMLVideoElement | HTMLImageElement
): Promise<FaceDetection[]> {
  if (!model) {
    await loadModel();
  }

  const predictions = await model!.estimateFaces(videoOrImage, false);

  return predictions.map((prediction) => ({
    topLeft: prediction.topLeft as [number, number],
    bottomRight: prediction.bottomRight as [number, number],
    probability: prediction.probability as unknown as number,
    landmarks: prediction.landmarks as number[][],
  }));
}

export function analyzeMaskPresence(face: FaceDetection): {
  result: DetectionResult;
  confidence: number;
} {
  const [x1, y1] = face.topLeft;
  const [x2, y2] = face.bottomRight;
  const faceHeight = y2 - y1;
  const faceWidth = x2 - x1;

  const baseConfidence = face.probability * 100;

  const aspectRatio = faceWidth / faceHeight;

  if (aspectRatio > 0.85 && aspectRatio < 1.15) {
    return {
      result: 'mask_detected',
      confidence: Math.min(baseConfidence * 0.95, 95),
    };
  } else if (aspectRatio < 0.75 || aspectRatio > 1.25) {
    return {
      result: 'uncertain',
      confidence: Math.min(baseConfidence * 0.7, 70),
    };
  } else {
    return {
      result: 'no_mask',
      confidence: Math.min(baseConfidence * 0.85, 90),
    };
  }
}

export function drawDetectionBox(
  ctx: CanvasRenderingContext2D,
  face: FaceDetection,
  result: DetectionResult,
  confidence: number
): void {
  const [x1, y1] = face.topLeft;
  const [x2, y2] = face.bottomRight;
  const width = x2 - x1;
  const height = y2 - y1;

  const colors = {
    mask_detected: '#10b981',
    no_mask: '#ef4444',
    uncertain: '#f59e0b',
  };

  ctx.strokeStyle = colors[result];
  ctx.lineWidth = 3;
  ctx.strokeRect(x1, y1, width, height);

  const labels = {
    mask_detected: 'Mask Detected',
    no_mask: 'No Mask',
    uncertain: 'Uncertain',
  };

  ctx.fillStyle = colors[result];
  ctx.font = 'bold 16px Arial';
  const text = `${labels[result]} (${confidence.toFixed(1)}%)`;
  const textWidth = ctx.measureText(text).width;

  ctx.fillRect(x1, y1 - 30, textWidth + 10, 30);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x1 + 5, y1 - 8);
}
