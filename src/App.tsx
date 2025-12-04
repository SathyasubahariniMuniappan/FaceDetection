import { useState } from 'react';
import { Camera, Upload, History, BarChart3, Shield } from 'lucide-react';
import DetectionCamera from './components/DetectionCamera';
import DetectionUpload from './components/DetectionUpload';
import DetectionHistory from './components/DetectionHistory';
import Statistics from './components/Statistics';

type Tab = 'camera' | 'upload' | 'history' | 'stats';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('camera');

  const tabs = [
    { id: 'camera' as Tab, name: 'Live Camera', icon: Camera },
    { id: 'upload' as Tab, name: 'Upload Image', icon: Upload },
    { id: 'history' as Tab, name: 'History', icon: History },
    { id: 'stats' as Tab, name: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-lg">
              <Shield size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Face Mask Detection</h1>
              <p className="text-gray-600 text-sm">Real-time AI-powered mask detection system</p>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={20} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {activeTab === 'camera' && <DetectionCamera />}
          {activeTab === 'upload' && <DetectionUpload />}
          {activeTab === 'history' && <DetectionHistory />}
          {activeTab === 'stats' && <Statistics />}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Powered by TensorFlow.js & Supabase | Built with React & Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
