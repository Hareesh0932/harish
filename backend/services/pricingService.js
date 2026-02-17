export function calculateRecommendedRent(pricing) {
  // Input validation and null safety
  if (!pricing || typeof pricing !== 'object') {
    throw new Error('Invalid pricing data');
  }

  const currentRent = Number(pricing.current_rent) || 0;
  const occupancyRate = Number(pricing.occupancy_rate) || 0;
  const marketAvg = Number(pricing.local_market_avg) || 0;

  // Validate ranges
  const validCurrentRent = Math.max(0, currentRent);
  const validOccupancyRate = Math.max(0, Math.min(1, occupancyRate));
  const validMarketAvg = Math.max(0, marketAvg);

  if (validCurrentRent === 0) {
    return {
      recommendedRent: 0,
      adjustmentPercentage: 0
    };
  }

  let recommendedRent = validCurrentRent;
  let adjustmentPercentage = 0;

  // High occupancy (>= 95%) suggests we can increase rent
  if (validOccupancyRate >= 0.95) {
    // Increase by 2-5% if occupancy is very high
    adjustmentPercentage = 3;
    recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
  }
  // Low occupancy (< 80%) suggests we should decrease rent
  else if (validOccupancyRate < 0.80) {
    // Decrease by 3-8% if occupancy is low
    adjustmentPercentage = -5;
    recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
  }
  // Medium occupancy - check market comparison
  else {
    // Compare with market average
    const marketDiff = ((validMarketAvg - validCurrentRent) / validCurrentRent) * 100;
    
    if (marketDiff > 10) {
      // Significantly below market - recommend increase
      adjustmentPercentage = Math.min(8, marketDiff * 0.5);
      recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
    } else if (marketDiff < -10) {
      // Significantly above market - recommend decrease
      adjustmentPercentage = Math.max(-8, marketDiff * 0.5);
      recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
    } else {
      // Close to market - small adjustment based on occupancy
      if (validOccupancyRate >= 0.90) {
        adjustmentPercentage = 1;
        recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
      } else if (validOccupancyRate < 0.85) {
        adjustmentPercentage = -2;
        recommendedRent = validCurrentRent * (1 + adjustmentPercentage / 100);
      }
    }
  }

  // Round to 2 decimal places
  recommendedRent = Math.round(recommendedRent * 100) / 100;
  adjustmentPercentage = Math.round(adjustmentPercentage * 10) / 10;

  return {
    recommendedRent,
    adjustmentPercentage
  };
}

