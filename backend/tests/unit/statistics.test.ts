import {
  bollingerBands,
  calculatePercentile,
  calculateTrend,
  correlation,
  exponentialMovingAverage,
  linearRegression,
  mean,
  median,
  movingAverage,
  percentileChange,
  predictFuture,
  removeOutliers,
  rentalYield,
  standardDeviation,
} from '../../src/shared/utils/statistics';

describe('summary statistics', () => {
  it('returns zero for empty input', () => {
    expect(mean([])).toBe(0);
    expect(median([])).toBe(0);
    expect(standardDeviation([])).toBe(0);
  });

  it('computes mean and median for odd and even samples', () => {
    expect(mean([2, 4, 6])).toBe(4);
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it('uses the sample standard deviation', () => {
    expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
    expect(standardDeviation([5])).toBe(0);
  });

  it('computes percentage change and rental yield safely', () => {
    expect(percentileChange(110, 100)).toBeCloseTo(10);
    expect(percentileChange(5, 0)).toBe(0);
    expect(rentalYield(120_000, 3_000_000)).toBeCloseTo(4);
    expect(rentalYield(120_000, 0)).toBe(0);
  });
});

describe('linear regression and trend', () => {
  it('fits a perfect line', () => {
    const points = [1, 2, 3, 4].map((x) => ({ x, y: 2 * x + 1 }));
    const { slope, intercept, r2 } = linearRegression(points);
    expect(slope).toBeCloseTo(2);
    expect(intercept).toBeCloseTo(1);
    expect(r2).toBeCloseTo(1);
  });

  it('handles fewer than two points', () => {
    expect(linearRegression([])).toEqual({ slope: 0, intercept: 0, r2: 0 });
    expect(linearRegression([{ x: 0, y: 7 }])).toEqual({ slope: 0, intercept: 7, r2: 0 });
  });

  it('classifies a rising series as bullish and a flat one as stable', () => {
    const rising = calculateTrend([100, 105, 110, 115]);
    expect(rising.direction).toBe('bullish');
    expect(rising.strength).toBeGreaterThan(0);

    const flat = calculateTrend([100, 100, 100, 100]);
    expect(flat.direction).toBe('stable');
    expect(flat.strength).toBe(0);
  });

  it('predicts a linear continuation and never goes negative', () => {
    const forecast = predictFuture([10, 20, 30], 2, 'linear');
    expect(forecast[0]).toBeCloseTo(40);
    expect(forecast[1]).toBeCloseTo(50);

    const falling = predictFuture([30, 20, 10], 10, 'linear');
    expect(falling.every((value) => value >= 0)).toBe(true);
  });
});

describe('moving averages and bands', () => {
  it('computes a simple moving average from the end of the window', () => {
    expect(movingAverage([1, 2, 3, 4, 5], 3)).toEqual([2, 3, 4]);
    expect(movingAverage([1, 2], 5)).toEqual([1, 2]);
  });

  it('computes an exponential moving average', () => {
    const ema = exponentialMovingAverage([10, 20], 0.5);
    expect(ema[0]).toBe(10);
    expect(ema[1]).toBeCloseTo(15);
  });

  it('keeps Bollinger band arrays aligned with their windows', () => {
    const { upper, middle, lower } = bollingerBands([1, 2, 3, 4, 5], 3, 2);
    expect(middle).toEqual([2, 3, 4]);
    expect(upper).toHaveLength(3);
    expect(lower).toHaveLength(3);
    expect(upper[0]).toBeGreaterThan(middle[0]!);
    expect(lower[0]).toBeLessThan(middle[0]!);
  });
});

describe('outliers, percentiles and correlation', () => {
  it('removes extreme values only for samples of four or more', () => {
    expect(removeOutliers([1, 2, 3])).toEqual([1, 2, 3]);
    expect(removeOutliers([1, 2, 3, 4, 5, 1000])).toEqual([1, 2, 3, 4, 5]);
  });

  it('computes nearest-rank percentiles', () => {
    expect(calculatePercentile([15, 10, 20, 5], 50)).toBe(10);
    expect(calculatePercentile([], 50)).toBe(0);
  });

  it('returns 1 for perfectly correlated series and 0 on mismatched lengths', () => {
    expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(correlation([1, 2, 3], [1, 2])).toBe(0);
  });
});
