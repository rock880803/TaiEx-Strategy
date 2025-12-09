import React, { useState } from 'react';
import { Position, ProductType, Side, OptionType } from '../types';
import { PlusCircle } from 'lucide-react';

interface PositionFormProps {
  onAddPosition: (position: Omit<Position, 'id'>) => void;
}

export const PositionForm: React.FC<PositionFormProps> = ({ onAddPosition }) => {
  const [product, setProduct] = useState<ProductType>(ProductType.BigTX);
  const [side, setSide] = useState<Side>(Side.Buy);
  const [optionType, setOptionType] = useState<OptionType>(OptionType.None);
  const [price, setPrice] = useState<string>('22000');
  const [premium, setPremium] = useState<string>('100');
  const [quantity, setQuantity] = useState<string>('1');

  // Adjust option type when product changes
  const handleProductChange = (val: ProductType) => {
    setProduct(val);
    if (val === ProductType.OptionTXO) {
      setOptionType(OptionType.Call);
    } else {
      setOptionType(OptionType.None);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPosition({
      product,
      side,
      optionType,
      price: Number(price),
      premium: Number(premium),
      quantity: Number(quantity)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-blue-400" />
        新增部位 (Add Position)
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Product Type */}
        <div className="flex flex-col">
          <label className="text-gray-400 text-sm mb-1">商品 (Product)</label>
          <select 
            value={product} 
            onChange={(e) => handleProductChange(e.target.value as ProductType)}
            className="bg-gray-700 text-white rounded p-2 border border-gray-600 focus:border-blue-500 outline-none"
          >
            <option value={ProductType.BigTX}>大台指 (TX) - $200</option>
            <option value={ProductType.SmallMTX}>小台指 (MTX) - $50</option>
            <option value={ProductType.MicroTMF}>微台指 (TMF) - $10</option>
            <option value={ProductType.OptionTXO}>選擇權 (Option) - $50</option>
          </select>
        </div>

        {/* Side */}
        <div className="flex flex-col">
          <label className="text-gray-400 text-sm mb-1">買賣 (Side)</label>
          <div className="flex bg-gray-700 rounded p-1">
            <button
              type="button"
              onClick={() => setSide(Side.Buy)}
              className={`flex-1 py-1 rounded text-sm font-bold transition ${side === Side.Buy ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => setSide(Side.Sell)}
              className={`flex-1 py-1 rounded text-sm font-bold transition ${side === Side.Sell ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              SELL
            </button>
          </div>
        </div>

        {/* Option Type */}
        <div className="flex flex-col">
           <label className="text-gray-400 text-sm mb-1">類型 (Type)</label>
           <select 
            value={optionType} 
            onChange={(e) => setOptionType(e.target.value as OptionType)}
            disabled={product !== ProductType.OptionTXO}
            className={`bg-gray-700 text-white rounded p-2 border border-gray-600 focus:border-blue-500 outline-none ${product !== ProductType.OptionTXO ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <option value={OptionType.None}>期貨 (Future)</option>
            <option value={OptionType.Call}>CALL</option>
            <option value={OptionType.Put}>PUT</option>
          </select>
        </div>

        {/* Price / Strike */}
        <div className="flex flex-col">
          <label className="text-gray-400 text-sm mb-1">
            {product === ProductType.OptionTXO ? '履約價 (Strike)' : '成交價 (Price)'}
          </label>
          <input 
            type="number" 
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="bg-gray-700 text-white rounded p-2 border border-gray-600 focus:border-blue-500 outline-none"
            placeholder="e.g. 22000"
          />
        </div>

        {/* Premium (Option Only) */}
        <div className="flex flex-col">
          <label className="text-gray-400 text-sm mb-1">權利金</label>
          <input 
            type="number" 
            value={premium}
            onChange={(e) => setPremium(e.target.value)}
            disabled={product !== ProductType.OptionTXO}
            className={`bg-gray-700 text-white rounded p-2 border border-gray-600 focus:border-blue-500 outline-none ${product !== ProductType.OptionTXO ? 'opacity-30' : ''}`}
            placeholder="e.g. 150"
          />
        </div>

         {/* Quantity */}
         <div className="flex flex-col">
          <label className="text-gray-400 text-sm mb-1">口數 (Qty)</label>
          <input 
            type="number" 
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="bg-gray-700 text-white rounded p-2 border border-gray-600 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      <button type="submit" className="mt-6 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition duration-200">
        加入部位
      </button>
    </form>
  );
};