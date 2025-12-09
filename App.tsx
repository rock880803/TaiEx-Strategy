import React, { useState, useMemo, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Position } from './types';
import { PositionForm } from './components/PositionForm';
import { PositionList } from './components/PositionList';
import { PayoffChart } from './components/PayoffChart';
import { AiAnalysis } from './components/AiAnalysis';
import { SupportResistanceModal } from './components/SupportResistanceModal';
import { generateChartData, calculateStats } from './utils/calculations';
import { TrendingUp, AlertTriangle, BarChart3 } from 'lucide-react';

const App: React.FC = () => {
  // Initialize positions from localStorage
  const [positions, setPositions] = useState<Position[]>(() => {
    try {
      const saved = localStorage.getItem('positions');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse positions from local storage", e);
      return [];
    }
  });
  
  // Market Support/Resistance State (Load from localStorage)
  const [isSRModalOpen, setIsSRModalOpen] = useState(false);
  
  const [marketSupport, setMarketSupport] = useState<number | null>(() => {
    const saved = localStorage.getItem('marketSupport');
    return saved ? Number(saved) : null;
  });

  const [marketResistance, setMarketResistance] = useState<number | null>(() => {
    const saved = localStorage.getItem('marketResistance');
    return saved ? Number(saved) : null;
  });

  // Persist Positions
  useEffect(() => {
    localStorage.setItem('positions', JSON.stringify(positions));
  }, [positions]);

  // Persist Support/Resistance
  useEffect(() => {
    if (marketSupport !== null) {
      localStorage.setItem('marketSupport', marketSupport.toString());
    } else {
      localStorage.removeItem('marketSupport');
    }

    if (marketResistance !== null) {
      localStorage.setItem('marketResistance', marketResistance.toString());
    } else {
      localStorage.removeItem('marketResistance');
    }
  }, [marketSupport, marketResistance]);

  const addPosition = (pos: Omit<Position, 'id'>) => {
    const newPos = { ...pos, id: uuidv4() };
    setPositions([...positions, newPos]);
  };

  const removePosition = (id: string) => {
    setPositions(positions.filter(p => p.id !== id));
  };

  const updatePosition = (id: string, updates: Partial<Position>) => {
    setPositions(positions.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleApplySR = (support: number | null, resistance: number | null) => {
    setMarketSupport(support);
    setMarketResistance(resistance);
  };

  // Memoize calculations for performance
  const { data: chartData, domainMin, domainMax } = useMemo(() => {
    return generateChartData(positions);
  }, [positions]);

  const stats = useMemo(() => {
    return calculateStats(positions, domainMin, domainMax);
  }, [positions, domainMin, domainMax]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans pb-20">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 p-4 sticky top-0 z-10 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-900/50 shadow-lg">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
                TaiEx Strategy Master
              </h1>
              <p className="text-xs text-gray-400">台指期權損益試算</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSRModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-sm font-medium transition text-gray-300 hover:text-white"
            >
              <BarChart3 size={16} />
              <span className="hidden sm:inline">支撐壓力 (S/R)</span>
            </button>
            <div className="text-xs text-gray-500 hidden md:block">
              Powered by React & Gemini
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Inputs & List */}
        <div className="lg:col-span-4 space-y-6">
          <PositionForm onAddPosition={addPosition} />
          <PositionList 
            positions={positions} 
            onRemovePosition={removePosition} 
            onUpdatePosition={updatePosition}
          />
          
          {/* Stats Card */}
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              損益概況 (Stats)
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-gray-700 pb-2">
                <span className="text-gray-400">最大獲利 (Max Profit)</span>
                <span className="font-mono text-red-400 font-bold">{typeof stats.maxProfit === 'number' ? stats.maxProfit.toLocaleString() : stats.maxProfit}</span>
              </div>
              <div className="flex justify-between border-b border-gray-700 pb-2">
                <span className="text-gray-400">最大虧損 (Max Loss)</span>
                <span className="font-mono text-green-400 font-bold">{typeof stats.maxLoss === 'number' ? stats.maxLoss.toLocaleString() : stats.maxLoss}</span>
              </div>
              <div className="flex flex-col pt-2">
                <span className="text-gray-400 mb-1">損平點 (Break-even Points)</span>
                <div className="flex flex-wrap gap-2">
                  {stats.breakEvenPoints.length > 0 ? (
                    stats.breakEvenPoints.map((bep, idx) => (
                      <span key={idx} className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded text-sm font-mono border border-blue-800">
                        {bep.toLocaleString()}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm italic">無 (None)</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Chart & AI */}
        <div className="lg:col-span-8 space-y-6">
          <PayoffChart 
            data={chartData} 
            domainMin={domainMin} 
            domainMax={domainMax} 
            breakEvenPoints={stats.breakEvenPoints}
            marketSupport={marketSupport}
            marketResistance={marketResistance}
          />
          
          <AiAnalysis positions={positions} />

          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-400">免責聲明 (Disclaimer):</strong> 本工具僅供模擬試算參考，不代表投資建議。實際損益可能受滑價、手續費、稅金及市場波動影響。期權交易具有高風險，請審慎評估。
          </div>
        </div>
      </main>

      {/* Modals */}
      <SupportResistanceModal 
        isOpen={isSRModalOpen}
        onClose={() => setIsSRModalOpen(false)}
        currentSupport={marketSupport}
        currentResistance={marketResistance}
        onApply={handleApplySR}
      />
    </div>
  );
};

export default App;