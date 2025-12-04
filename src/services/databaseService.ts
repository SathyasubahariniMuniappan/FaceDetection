import { supabase } from '../lib/supabase';
import { Detection, DetectionResult, DetectionSource, DetectionStats } from '../types/detection';

export async function saveDetection(
  result: DetectionResult,
  confidence: number,
  source: DetectionSource,
  sessionId?: string
): Promise<Detection | null> {
  const { data, error } = await supabase
    .from('detections')
    .insert({
      result,
      confidence,
      source,
      session_id: sessionId,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error saving detection:', error);
    return null;
  }

  return data;
}

export async function getRecentDetections(limit: number = 50): Promise<Detection[]> {
  const { data, error } = await supabase
    .from('detections')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching detections:', error);
    return [];
  }

  return data || [];
}

export async function getDetectionStats(): Promise<DetectionStats> {
  const { data, error } = await supabase.from('detections').select('result, confidence');

  if (error) {
    console.error('Error fetching stats:', error);
    return {
      total: 0,
      mask_detected: 0,
      no_mask: 0,
      uncertain: 0,
      averageConfidence: 0,
    };
  }

  const stats = {
    total: data.length,
    mask_detected: data.filter((d) => d.result === 'mask_detected').length,
    no_mask: data.filter((d) => d.result === 'no_mask').length,
    uncertain: data.filter((d) => d.result === 'uncertain').length,
    averageConfidence:
      data.length > 0 ? data.reduce((sum, d) => sum + d.confidence, 0) / data.length : 0,
  };

  return stats;
}

export async function clearAllDetections(): Promise<boolean> {
  const { error } = await supabase.from('detections').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  if (error) {
    console.error('Error clearing detections:', error);
    return false;
  }

  return true;
}
