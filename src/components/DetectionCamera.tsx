import { useEffect, useRef, useState } from 'react';
import { Camera, Square, AlertCircle } from 'lucide-react';
import { detectFaces, analyzeMaskPresence, drawDetectionBox, loadModel } from '../services/detectionService';
import { saveDetection } from '../services/databaseService';

export default function DetectionCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastDetection, setLastDetection] = useState<string>('');
  const sessionId = useRef(Date.now().toString());
  const animationFrameId = useRef<number>();

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await loadModel();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsActive(true);
        startDetection();
      }
    } catch (err) {
      setError('Failed to access camera. Please check permissions.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }

    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }

    setIsActive(false);
  };

  const startDetection = async () => {
    const detect = async () => {
      if (!videoRef.current || !canvasRef.current || !isActive) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (!ctx || video.readyState !== 4) {
        animationFrameId.current = requestAnimationFrame(detect);
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      try {
        const faces = await detectFaces(video);

        if (faces.length > 0) {
          const face = faces[0];
          const { result, confidence } = analyzeMaskPresence(face);

          drawDetectionBox(ctx, face, result, confidence);

          setLastDetection(`${result.replace('_', ' ').toUpperCase()} (${confidence.toFixed(1)}%)`);

          if (Math.random() < 0.1) {
            await saveDetection(result, confidence, 'camera', sessionId.current);
          }
        } else {
          setLastDetection('No face detected');
        }
      } catch (err) {
        console.error('Detection error:', err);
      }

      animationFrameId.current = requestAnimationFrame(detect);
    };

    detect();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Live Camera Detection</h2>
        {!isActive ? (
          <button
            onClick={startCamera}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Camera size={20} />
            {isLoading ? 'Starting...' : 'Start Camera'}
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Square size={20} />
            Stop Camera
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="relative bg-gray-900 rounded-lg overflow-hidden">
        <video ref={videoRef} className="w-full h-auto" style={{ display: isActive ? 'block' : 'none' }} />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
          style={{ display: isActive ? 'block' : 'none' }}
        />
        {!isActive && (
          <div className="flex items-center justify-center h-96 text-gray-400">
            <div className="text-center">
              <Camera size={64} className="mx-auto mb-4 opacity-50" />
              <p>Click "Start Camera" to begin detection</p>
            </div>
          </div>
        )}
      </div>

      {lastDetection && isActive && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-gray-600">Last Detection:</p>
          <p className="text-lg font-semibold text-gray-800">{lastDetection}</p>
        </div>
      )}
    </div>
  );
}
