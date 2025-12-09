import React, { useState } from 'react';
import { Position, ProductType, Side, OptionType } from '../types';
import { Trash2, Edit, Check } from 'lucide-react';

interface PositionListProps {
  positions: Position[];
  onRemovePosition: (id: string) => void;
  onUpdatePosition: (id: string, updates: Partial<Position>) => void;
}

export const PositionList: React.FC<PositionListProps> = ({ positions, onRemovePosition, onUpdatePosition }) => {
  const [isEditing, setIsEditing] = useState(false);
  // Store raw string values to allow typing decimals (e.g., "10.") without instant formatting issues
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const toggleEditMode = () => {
    if (isEditing) {
      // Clear temporary values when finishing edit
      setEditValues({});
    }
    setIsEditing(!isEditing);
  };

  const getDisplayValue = (id: string, field: 'price' | 'premium', originalValue: number) => {
    const key = `${id}-${field}`;
    // If we have a local edit value, use it. Otherwise use the prop value.
    return editValues[key] !== undefined ? editValues[key] : originalValue.toString();
  };

  const handleInputChange = (id: string, field: 'price' | 'premium', rawValue: string) => {
    // 1. Update local display state (keeps the string exactly as typed)
    setEditValues(prev => ({ ...prev, [`${id}-${field}`]: rawValue }));
    
    // 2. Update parent state for live calculation (if valid)
    if (rawValue === '') {
      onUpdatePosition(id, { [field]: 0 });
    } else {
      const num = parseFloat(rawValue);
      if (!isNaN(num)) {
        onUpdatePosition(id, { [field]: num });
      }
    }
  };

  if (positions.length === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 text-center text-gray-500">
        尚未建立任何部位 (No positions added)
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-bold">現有部位 ({positions.length})</h3>
        <button
          onClick={toggleEditMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-bold transition ${
            isEditing 
              ? 'bg-green-600 hover:bg-green-500 text-white' 
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
          }`}
        >
          {isEditing ? (
            <>
              <Check size={16} />
              完成 (Done)
            </>
          ) : (
            <>
              <Edit size={16} />
              編輯 (Edit)
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-gray-400 text-sm border-b border-gray-700">
              <th className="p-2">商品</th>
              <th className="p-2">買賣</th>
              <th className="p-2">類型</th>
              <th className="p-2">價格/履約價</th>
              <th className="p-2">權利金</th>
              <th className="p-2">口數</th>
              <th className="p-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((pos) => {
              return (
                <tr key={pos.id} className="text-gray-200 border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="p-2">
                    <span className="px-2 py-1 rounded bg-gray-700 text-xs font-mono">{pos.product}</span>
                  </td>
                  <td className="p-2">
                    <span className={`font-bold ${pos.side === Side.Buy ? 'text-red-400' : 'text-green-400'}`}>
                      {pos.side}
                    </span>
                  </td>
                  <td className="p-2">
                    {pos.product === ProductType.OptionTXO ? (
                      <span className={`text-xs px-2 py-0.5 rounded ${pos.optionType === OptionType.Call ? 'bg-orange-900/50 text-orange-300' : 'bg-indigo-900/50 text-indigo-300'}`}>
                        {pos.optionType}
                      </span>
                    ) : '-'}
                  </td>
                  
                  {/* Price / Strike Column */}
                  <td className="p-2 font-mono">
                    {isEditing ? (
                      <input 
                        type="number"
                        value={getDisplayValue(pos.id, 'price', pos.price)}
                        onChange={(e) => handleInputChange(pos.id, 'price', e.target.value)}
                        className="w-24 bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white focus:border-blue-500 outline-none"
                      />
                    ) : (
                      pos.price
                    )}
                  </td>

                  {/* Premium Column */}
                  <td className="p-2 font-mono">
                    {pos.product === ProductType.OptionTXO ? (
                       isEditing ? (
                        <input 
                          type="number"
                          value={getDisplayValue(pos.id, 'premium', pos.premium)}
                          onChange={(e) => handleInputChange(pos.id, 'premium', e.target.value)}
                          className="w-20 bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white focus:border-blue-500 outline-none"
                        />
                       ) : (
                         pos.premium
                       )
                    ) : (
                      '-'
                    )}
                  </td>

                  <td className="p-2 font-mono">{pos.quantity}</td>
                  
                  {/* Actions Column */}
                  <td className="p-2 text-right">
                    <button 
                      onClick={() => onRemovePosition(pos.id)}
                      className="text-gray-500 hover:text-red-500 transition p-1 hover:bg-gray-700 rounded"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};