import { Position, ProductType, Side, OptionType, MULTIPLIERS, ChartDataPoint, StrategyStats } from '../types';

export const calculateProfit = (position: Position, currentIndex: number): number => {
  const multiplier = MULTIPLIERS[position.product];
  let pnl = 0;

  if (position.product === ProductType.OptionTXO) {
    // Option Logic
    const strike = position.price;
    const cost = position.premium * multiplier;
    let intrinsicValue = 0;

    if (position.optionType === OptionType.Call) {
      intrinsicValue = Math.max(0, currentIndex - strike) * multiplier;
    } else {
      intrinsicValue = Math.max(0, strike - currentIndex) * multiplier;
    }

    if (position.side === Side.Buy) {
      // Long Option: Value - Cost
      pnl = (intrinsicValue - cost) * position.quantity;
    } else {
      // Short Option: Cost - Value
      pnl = (cost - intrinsicValue) * position.quantity;
    }
  } else {
    // Futures Logic
    const entry = position.price;
    const diff = currentIndex - entry;
    
    if (position.side === Side.Buy) {
      pnl = diff * multiplier * position.quantity;
    } else {
      pnl = -diff * multiplier * position.quantity;
    }
  }

  return pnl;
};

export const generateChartData = (positions: Position[], rangePercent = 0.15): { data: ChartDataPoint[], domainMin: number, domainMax: number } => {
  if (positions.length === 0) return { data: [], domainMin: 0, domainMax: 0 };

  // Find center of gravity (avg price)
  const strikes = positions.map(p => p.price);
  const minStrike = Math.min(...strikes);
  const maxStrike = Math.max(...strikes);
  const center = (minStrike + maxStrike) / 2;

  // Determine range
  let lowerBound = Math.floor(minStrike * (1 - rangePercent));
  let upperBound = Math.ceil(maxStrike * (1 + rangePercent));
  
  // Ensure reasonably wide range if strikes are close
  if (upperBound - lowerBound < 1000) {
      lowerBound = center - 500;
      upperBound = center + 500;
  }
  
  // Round to nearest 50
  lowerBound = Math.floor(lowerBound / 50) * 50;
  upperBound = Math.ceil(upperBound / 50) * 50;

  const data: ChartDataPoint[] = [];
  const steps = 100;
  const stepSize = (upperBound - lowerBound) / steps;

  for (let i = 0; i <= steps; i++) {
    const indexPrice = Math.round(lowerBound + (i * stepSize));
    let totalProfit = 0;
    positions.forEach(pos => {
      totalProfit += calculateProfit(pos, indexPrice);
    });
    data.push({ indexPrice, profit: totalProfit });
  }

  return { data, domainMin: lowerBound, domainMax: upperBound };
};

export const calculateStats = (positions: Position[], domainMin: number, domainMax: number): StrategyStats => {
  if (positions.length === 0) return { maxProfit: 0, maxLoss: 0, breakEvenPoints: [] };

  let maxP = -Infinity;
  let minP = Infinity;
  const bep: number[] = [];

  // We scan with higher resolution for stats
  const step = 10; // 10 points resolution
  let prevProfit: number | null = null;

  // Extend scanning range slightly beyond visual domain to catch trends
  const scanMin = domainMin - 1000;
  const scanMax = domainMax + 1000;

  for (let price = scanMin; price <= scanMax; price += step) {
    let profit = 0;
    positions.forEach(p => profit += calculateProfit(p, price));

    if (profit > maxP) maxP = profit;
    if (profit < minP) minP = profit;

    // Check zero crossing
    if (prevProfit !== null) {
      if ((prevProfit < 0 && profit >= 0) || (prevProfit > 0 && profit <= 0)) {
        // Interpolate for more precision
        // y = mx + c
        // 0 = mx + c -> x = -c/m
        const m = (profit - prevProfit) / step;
        if (m !== 0) {
           const exactPrice = (price - step) - (prevProfit / m);
           bep.push(Math.round(exactPrice));
        }
      }
    }
    prevProfit = profit;
  }

  // Detect unlimited
  // Check slope at edges
  const slopeLeft = calculateTotalProfit(positions, scanMin + 1) - calculateTotalProfit(positions, scanMin);
  const slopeRight = calculateTotalProfit(positions, scanMax) - calculateTotalProfit(positions, scanMax - 1);

  let displayMaxProfit: number | string = maxP;
  let displayMaxLoss: number | string = minP;

  if (slopeRight > 0 || slopeLeft < 0) displayMaxProfit = '無限 (Unlimited)';
  if (slopeRight < 0 || slopeLeft > 0) displayMaxLoss = '無限 (Unlimited)';

  return {
    maxProfit: displayMaxProfit,
    maxLoss: displayMaxLoss,
    breakEvenPoints: [...new Set(bep)].sort((a,b) => a-b) // Unique and sorted
  };
};

const calculateTotalProfit = (positions: Position[], price: number): number => {
    return positions.reduce((acc, pos) => acc + calculateProfit(pos, price), 0);
};