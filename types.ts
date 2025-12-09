export enum ProductType {
  BigTX = 'TX',   // 大台 (200/pt)
  SmallMTX = 'MTX', // 小台 (50/pt)
  MicroTMF = 'TMF', // 微台 (10/pt)
  OptionTXO = 'TXO' // 選擇權 (50/pt)
}

export enum Side {
  Buy = 'BUY',
  Sell = 'SELL'
}

export enum OptionType {
  Call = 'CALL',
  Put = 'PUT',
  None = 'NONE' // For Futures
}

export interface Position {
  id: string;
  product: ProductType;
  side: Side;
  optionType: OptionType; // Only for Options
  price: number; // Entry price for Futures, Strike price for Options
  premium: number; // Only for Options
  quantity: number;
}

export interface ChartDataPoint {
  indexPrice: number;
  profit: number;
}

export interface StrategyStats {
  maxProfit: number | string; // number or 'Unlimited'
  maxLoss: number | string;   // number or 'Unlimited'
  breakEvenPoints: number[];
}

export const MULTIPLIERS: Record<ProductType, number> = {
  [ProductType.BigTX]: 200,
  [ProductType.SmallMTX]: 50,
  [ProductType.MicroTMF]: 10,
  [ProductType.OptionTXO]: 50,
};