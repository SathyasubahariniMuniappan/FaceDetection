import { useRef, useState } from 'react';
import { Upload, X, AlertCircle } from 'lucide-react';
import { detectFaces, analyzeMaskPresence, drawDetectionBox, loadModel } from '../services/detectionService';
import { saveDetection } from '../services/databaseService';

export default function DetectionUpload() {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ text: string; confidence: number; color: string } | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      setImage(imageUrl);
      setResult(null);
      await processImage(imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (imageUrl: string) => {
    setIsProcessing(true);

    try {
      await loadModel();

      await new Promise((resolve) => {
        if (imageRef.current) {
          imageRef.current.onload = resolve;
        }
      });

      if (!imageRef.current || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = imageRef.current.naturalWidth;
      canvas.height = imageRef.current.naturalHeight;

      ctx.drawImage(imageRef.current, 0, 0);

      const faces = await detectFaces(imageRef.current);

      if (faces.length > 0) {
        const face = faces[0];
        const { result: detectionResult, confidence } = analyzeMaskPresence(face);

        drawDetectionBox(ctx, face, detectionResult, confidence);

        const colors = {
          mask_detected: '#10b981',
          no_mask: '#ef4444',
          uncertain: '#f59e0b',
        };

        const labels = {
          mask_detected: 'Mask Detected',
          no_mask: 'No Mask Detected',
          uncertain: 'Uncertain',
        };

        setResult({
          text: labels[detectionResult],
          confidence,
          color: colors[detectionResult],
        });

        await saveDetection(detectionResult, confidence, 'upload');
      } else {
        setResult({
          text: 'No Face Detected',
          confidence: 0,
          color: '#6b7280',
        });
      }
    } catch (err) {
      console.error('Processing error:', err);
      setResult({
        text: 'Error processing image',
        confidence: 0,
        color: '#ef4444',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const clearImage = () => {
    setImage(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Upload Image Detection</h2>
        {image && (
          <button
            onClick={clearImage}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <X size={20} />
            Clear
          </button>
        )}
      </div>

      {!image ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Upload size={64} className="mx-auto mb-4 text-gray-400" />
            <p className="text-lg text-gray-600 mb-2">Click to upload an image</p>
            <p className="text-sm text-gray-400">Supports: JPG, PNG, GIF</p>
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative bg-gray-900 rounded-lg overflow-hidden">
            <img ref={imageRef} src={image} alt="Upload" className="w-full h-auto opacity-0 absolute" />
            <canvas ref={canvasRef} className="w-full h-auto" />
            {isProcessing && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-lg">Processing...</div>
              </div>
            )}
          </div>

          {result && (
            <div
              className="p-6 rounded-lg border-2"
              style={{
                backgroundColor: `${result.color}10`,
                borderColor: result.color,
              }}
            >
              <div className="flex items-center gap-3">
                <AlertCircle size={24} style={{ color: result.color }} />
                <div>
                  <p className="text-sm text-gray-600">Detection Result:</p>
                  <p className="text-xl font-bold" style={{ color: result.color }}>
                    {result.text}
                    {result.confidence > 0 && ` (${result.confidence.toFixed(1)}%)`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
