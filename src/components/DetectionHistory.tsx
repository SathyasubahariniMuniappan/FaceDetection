import { useEffect, useState } from 'react';
import { History, Trash2, RefreshCw } from 'lucide-react';
import { Detection } from '../types/detection';
import { getRecentDetections, clearAllDetections } from '../services/databaseService';

export default function DetectionHistory() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDetections();
  }, []);

  const loadDetections = async () => {
    setIsLoading(true);
    const data = await getRecentDetections(100);
    setDetections(data);
    setIsLoading(false);
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to clear all detection history?')) {
      await clearAllDetections();
      await loadDetections();
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'mask_detected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'no_mask':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'uncertain':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getResultLabel = (result: string) => {
    return result.replace('_', ' ').toUpperCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <History size={28} className="text-gray-700" />
          <h2 className="text-2xl font-bold text-gray-800">Detection History</h2>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadDetections}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <button
            onClick={handleClear}
            disabled={detections.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={18} />
            Clear All
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading history...</p>
        </div>
      ) : detections.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <History size={64} className="mx-auto mb-4 text-gray-400" />
          <p className="text-lg text-gray-600">No detections yet</p>
          <p className="text-sm text-gray-400">Start detecting to see results here</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Confidence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {detections.map((detection) => (
                  <tr key={detection.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(detection.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getResultColor(detection.result)}`}>
                        {getResultLabel(detection.result)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {detection.confidence.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium uppercase">
                        {detection.source}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50 px-6 py-3 text-sm text-gray-600">
            Showing {detections.length} detection{detections.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  );
}
