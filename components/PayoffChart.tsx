import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Area,
  Label
} from 'recharts';
import { ChartDataPoint } from '../types';

interface PayoffChartProps {
  data: ChartDataPoint[];
  domainMin: number;
  domainMax: number;
  breakEvenPoints: number[];
  marketSupport?: number | null;
  marketResistance?: number | null;
}

export const PayoffChart: React.FC<PayoffChartProps> = ({ 
  data, 
  domainMin, 
  domainMax, 
  breakEvenPoints,
  marketSupport,
  marketResistance
}) => {
  const [activeX, setActiveX] = useState<number | null>(null);

  // Defensive check: Handle cases where data is undefined or empty early
  if (!data || data.length === 0) {
    return <div className="h-96 w-full bg-gray-800/50 rounded-xl flex items-center justify-center text-gray-500">等待資料 (Awaiting Data)</div>;
  }

  const gradientOffset = () => {
    const dataMax = Math.max(...data.map((i) => i.profit));
    const dataMin = Math.min(...data.map((i) => i.profit));
  
    if (dataMax <= 0) {
      return 0;
    }
    if (dataMin >= 0) {
      return 1;
    }
  
    return dataMax / (dataMax - dataMin);
  };
  
  const off = gradientOffset();

  // Calculate proximity threshold (e.g., 5% of total range)
  const range = domainMax - domainMin;
  const hoverThreshold = range * 0.05;

  return (
    <div className="w-full h-[500px] bg-gray-800 p-4 rounded-xl border border-gray-700">
       <h3 className="text-white font-bold mb-2">損益圖 (Payoff Diagram)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 30, right: 30, left: 20, bottom: 20 }}
          onMouseMove={(e: any) => {
            if (e && e.activeLabel) {
              setActiveX(Number(e.activeLabel));
            }
          }}
          onMouseLeave={() => setActiveX(null)}
        >
          <defs>
            <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
              {/* Taiwan: Red is Profit, Green is Loss */}
              <stop offset={off} stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset={off} stopColor="#22c55e" stopOpacity={0.3} />
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          
          <XAxis 
            dataKey="indexPrice" 
            type="number" 
            domain={[domainMin, domainMax]} 
            tickCount={8}
            stroke="#9ca3af"
            label={{ value: '台指點位 (Index Price)', position: 'insideBottomRight', offset: -10, fill: '#9ca3af' }}
          />
          
          <YAxis 
            stroke="#9ca3af"
            label={{ value: '損益 (P/L)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
          />
          
          <Area 
            type="monotone" 
            dataKey="profit" 
            stroke="#000" 
            strokeWidth={0}
            fill="url(#splitColor)" 
          />
          <Line 
            type="monotone" 
            dataKey="profit" 
            stroke="#f3f4f6" 
            strokeWidth={2} 
            dot={false} 
            activeDot={{ r: 6 }} 
          />

          {/* Zero Line */}
          <ReferenceLine y={0} stroke="#9ca3af" strokeWidth={1} />
          
          {/* Market Support Line (User Input) */}
          {marketSupport && (
            <ReferenceLine x={marketSupport} stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5">
              <Label 
                value="支撐" 
                position="insideTopLeft" 
                fill="#ef4444" 
                fontSize={12} 
                offset={10} 
                angle={-90}
              />
            </ReferenceLine>
          )}

          {/* Market Resistance Line (User Input) */}
          {marketResistance && (
            <ReferenceLine x={marketResistance} stroke="#22c55e" strokeWidth={2} strokeDasharray="5 5">
               <Label 
                value="壓力" 
                position="insideTopRight" 
                fill="#22c55e" 
                fontSize={12} 
                offset={10} 
                angle={-90}
              />
            </ReferenceLine>
          )}

          {/* Break-even Points */}
          {breakEvenPoints && breakEvenPoints.map((bep, idx) => (
            <ReferenceLine
              key={`bep-${idx}`}
              x={bep}
              stroke="#fbbf24" // amber-400
              strokeDasharray="4 4"
            >
              <Label
                content={(props) => {
                  // Only render if hovered near this BEP
                  const isHovered = activeX !== null && Math.abs(activeX - bep) < hoverThreshold;
                  
                  if (!isHovered) return null;

                  const { viewBox } = props;
                  const { x } = viewBox as any;
                  // Custom "Dialog Box" style label
                  return (
                    <g>
                      <rect x={x - 45} y={5} width="90" height="24" rx="4" fill="#374151" stroke="#fbbf24" strokeWidth="1" />
                      <text x={x} y={21} textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="bold">
                        損平: {bep}
                      </text>
                    </g>
                  );
                }}
              />
            </ReferenceLine>
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
