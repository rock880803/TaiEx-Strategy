import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Position, MULTIPLIERS } from '../types';
import { Bot, Loader2, AlertCircle } from 'lucide-react';

interface AiAnalysisProps {
  positions: Position[];
}

export const AiAnalysis: React.FC<AiAnalysisProps> = ({ positions }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!process.env.API_KEY) {
      setError("API Key not found. Please set REACT_APP_GEMINI_API_KEY in your environment.");
      return;
    }
    if (positions.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const positionDesc = positions.map(p => {
        const typeStr = p.product;
        const sideStr = p.side;
        const multiplier = MULTIPLIERS[p.product];
        let detail = '';
        if (p.product === 'TXO') {
          detail = `${p.optionType} Strike: ${p.price}, Premium: ${p.premium}`;
        } else {
          detail = `Price: ${p.price}`;
        }
        return `- ${sideStr} ${typeStr} (x${p.quantity}), ${detail}, Multiplier: ${multiplier}`;
      }).join('\n');

      const prompt = `
        You are an expert Options and Futures strategist for the Taiwan market (TAIEX).
        Analyze the following portfolio of positions:
        
        ${positionDesc}

        Please provide a concise response in Traditional Chinese (Taiwanese usage) including:
        1. **Strategy Name**: Identify the strategy (e.g., Long Straddle, Iron Condor, Bull Call Spread, Naked Put, etc.).
        2. **View**: What is the market outlook for this strategy? (Bullish, Bearish, Neutral, Volatile).
        3. **Risk/Reward Profile**: Briefly explain the max profit and max loss conditions conceptually.
        4. **Key Advice**: One sentence of advice or caution (e.g., "Watch out for theta decay" or "Unlimited downside risk").
        
        Keep it professional and helpful for a trader.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setAnalysis(response.text || '無法產生分析 (No analysis generated).');
      
    } catch (err) {
      console.error(err);
      setError("分析時發生錯誤，請稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Bot className="text-purple-400" />
          AI 策略分析 (Gemini Analysis)
        </h3>
        <button
          onClick={handleAnalyze}
          disabled={loading || positions.length === 0}
          className={`px-4 py-2 rounded font-bold transition flex items-center gap-2
            ${loading || positions.length === 0 
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
              : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
        >
          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : '開始分析'}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-900/30 border border-red-800 text-red-300 rounded mb-4 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {analysis && (
        <div className="bg-gray-900/50 p-4 rounded text-gray-300 leading-relaxed whitespace-pre-line border border-gray-700">
          {analysis}
        </div>
      )}
      
      {!analysis && !loading && !error && (
        <p className="text-gray-500 text-sm">
          點擊上方按鈕，讓 Gemini AI 幫您識別策略並分析風險。
        </p>
      )}
    </div>
  );
};