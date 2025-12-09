import React, { useState, useEffect } from 'react';
import { X, ExternalLink, BarChart3, RefreshCcw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell
} from 'recharts';

interface SupportResistanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSupport: number | null;
  currentResistance: number | null;
  onApply: (support: number | null, resistance: number | null) => void;
}

export const SupportResistanceModal: React.FC<SupportResistanceModalProps> = ({
  isOpen,
  onClose,
  currentSupport,
  currentResistance,
  onApply
}) => {
  const [support, setSupport] = useState<string>('22000');
  const [resistance, setResistance] = useState<string>('23000');
  const [mockData, setMockData] = useState<any[]>([]);

  // Sync with props when opening
  useEffect(() => {
    if (isOpen) {
      if (currentSupport) setSupport(currentSupport.toString());
      if (currentResistance) setResistance(currentResistance.toString());
    }
  }, [isOpen, currentSupport, currentResistance]);

  // Generate mock OI data based on inputs for visualization
  useEffect(() => {
    const s = parseInt(support) || 22000;
    const r = parseInt(resistance) || 23000;
    const center = Math.round((s + r) / 2 / 100) * 100;
    const range = Math.max(r - s, 2000);
    const minStrike = Math.floor((center - range * 0.8) / 100) * 100;
    const maxStrike = Math.ceil((center + range * 0.8) / 100) * 100;

    const data = [];
    for (let strike = minStrike; strike <= maxStrike; strike += 100) {
      // Gaussian distribution simulation for OI
      const distS = Math.abs(strike - s);
      const distR = Math.abs(strike - r);
      
      // Put OI peaks at Support
      const putOI = Math.max(1000, Math.floor(50000 * Math.exp(-(distS * distS) / (2 * 100000))) + Math.random() * 2000);
      
      // Call OI peaks at Resistance
      const callOI = Math.max(1000, Math.floor(50000 * Math.exp(-(distR * distR) / (2 * 100000))) + Math.random() * 2000);

      data.push({
        strike,
        putOI: putOI, // Support strength
        callOI: callOI // Resistance strength
      });
    }
    setMockData(data);
  }, [support, resistance]);

  const handleApply = () => {
    const s = support ? parseInt(support) : null;
    const r = resistance ? parseInt(resistance) : null;
    onApply(s, r);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-850">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="text-blue-400" />
            支撐壓力看板 (Support & Resistance)
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Info & External Link */}
          <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="text-sm text-blue-200">
              <p className="mb-1">⚠️ 受瀏覽器安全性限制，無法自動抓取即時數據。</p>
              <p>請參考玩股網數據，並手動輸入下方關鍵點位，系統將為您生成可視化圖表並同步至損益圖。</p>
            </div>
            <a 
              href="https://www.wantgoo.com/option/support-resistance" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold transition whitespace-nowrap"
            >
              <ExternalLink size={16} />
              前往玩股網查看
            </a>
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
              <label className="block text-red-400 font-bold mb-2">主要支撐 (Major Support / Put Max OI)</label>
              <input 
                type="number" 
                value={support} 
                onChange={(e) => setSupport(e.target.value)}
                step="100"
                className="w-full bg-gray-800 border border-gray-600 rounded p-2 text-white focus:border-red-500 outline-none text-lg font-mono"
              />
              <p className="text-xs text-gray-500 mt-2">通常為 Put OI 最大量的履約價</p>
            </div>

            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
              <label className="block text-green-400 font-bold mb-2">主要壓力 (Major Resistance / Call OI Max)</label>
              <input 
                type="number" 
                value={resistance} 
                onChange={(e) => setResistance(e.target.value)}
                step="100"
                className="w-full bg-gray-800 border border-gray-600 rounded p-2 text-white focus:border-green-500 outline-none text-lg font-mono"
              />
              <p className="text-xs text-gray-500 mt-2">通常為 Call OI 最大量的履約價</p>
            </div>
          </div>

          {/* Visualization Chart */}
          <div className="h-80 bg-gray-900/50 rounded-xl border border-gray-700 p-4">
            <h3 className="text-gray-300 text-sm font-bold mb-4 flex items-center gap-2">
              <RefreshCcw size={14} />
              未平倉量模擬分布圖 (Simulated OI Distribution)
            </h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mockData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="strike" 
                  stroke="#9ca3af" 
                  tick={{fontSize: 12}}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{fill: '#374151', opacity: 0.4}}
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#4b5563', color: '#f3f4f6' }}
                />
                <Legend />
                <Bar dataKey="putOI" name="支撐 (Put OI)" fill="#ef4444" stackId="a" fillOpacity={0.7} />
                <Bar dataKey="callOI" name="壓力 (Call OI)" fill="#22c55e" stackId="a" fillOpacity={0.7} />
                
                {/* Reference Lines for selected inputs */}
                <ReferenceLine x={parseInt(support)} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Support', fill: '#ef4444', fontSize: 12 }} />
                <ReferenceLine x={parseInt(resistance)} stroke="#22c55e" strokeDasharray="3 3" label={{ position: 'top', value: 'Resistance', fill: '#22c55e', fontSize: 12 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-850 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded text-gray-300 hover:bg-gray-700 transition"
          >
            取消
          </button>
          <button 
            onClick={handleApply}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded font-bold transition"
          >
            套用至主圖表
          </button>
        </div>
      </div>
    </div>
  );
};
