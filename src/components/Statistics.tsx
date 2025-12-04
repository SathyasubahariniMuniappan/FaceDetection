import { useEffect, useState } from 'react';
import { BarChart3, RefreshCw, TrendingUp, Users, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { DetectionStats } from '../types/detection';
import { getDetectionStats } from '../services/databaseService';

export default function Statistics() {
  const [stats, setStats] = useState<DetectionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    const data = await getDetectionStats();
    setStats(data);
    setIsLoading(false);
  };

  const getPercentage = (value: number, total: number) => {
    if (total === 0) return 0;
    return ((value / total) * 100).toFixed(1);
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading statistics...</p>
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-12 text-gray-600">Failed to load statistics</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 size={28} className="text-gray-700" />
          <h2 className="text-2xl font-bold text-gray-800">Statistics Dashboard</h2>
        </div>
        <button
          onClick={loadStats}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Users size={32} />
            <TrendingUp size={24} className="opacity-75" />
          </div>
          <div className="text-3xl font-bold mb-1">{stats.total}</div>
          <div className="text-blue-100 text-sm">Total Detections</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <CheckCircle size={32} />
            <div className="text-right">
              <div className="text-xl font-bold">{getPercentage(stats.mask_detected, stats.total)}%</div>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.mask_detected}</div>
          <div className="text-green-100 text-sm">Mask Detected</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <XCircle size={32} />
            <div className="text-right">
              <div className="text-xl font-bold">{getPercentage(stats.no_mask, stats.total)}%</div>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.no_mask}</div>
          <div className="text-red-100 text-sm">No Mask</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <AlertCircle size={32} />
            <div className="text-right">
              <div className="text-xl font-bold">{getPercentage(stats.uncertain, stats.total)}%</div>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.uncertain}</div>
          <div className="text-yellow-100 text-sm">Uncertain</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Detection Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Mask Detected</span>
                <span className="text-sm font-bold text-green-600">
                  {stats.mask_detected} ({getPercentage(stats.mask_detected, stats.total)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${getPercentage(stats.mask_detected, stats.total)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">No Mask</span>
                <span className="text-sm font-bold text-red-600">
                  {stats.no_mask} ({getPercentage(stats.no_mask, stats.total)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-red-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${getPercentage(stats.no_mask, stats.total)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Uncertain</span>
                <span className="text-sm font-bold text-yellow-600">
                  {stats.uncertain} ({getPercentage(stats.uncertain, stats.total)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-yellow-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${getPercentage(stats.uncertain, stats.total)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Average Confidence</h3>
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-6xl font-bold text-blue-600 mb-2">
                {stats.averageConfidence.toFixed(1)}%
              </div>
              <p className="text-gray-600">Overall Detection Confidence</p>
            </div>
          </div>
        </div>
      </div>

      {stats.total === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <BarChart3 size={64} className="mx-auto mb-4 text-gray-400" />
          <p className="text-lg text-gray-600">No data available</p>
          <p className="text-sm text-gray-400">Start detecting to see statistics</p>
        </div>
      )}
    </div>
  );
}
