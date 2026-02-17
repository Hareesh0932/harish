import express from 'express';
import { dbAll } from '../database.js';
import { calculateRecommendedRent } from '../services/pricingService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const pricing = await dbAll('SELECT * FROM pricing');
    
    const pricingWithRecommendations = pricing.map(record => {
      const { recommendedRent, adjustmentPercentage } = calculateRecommendedRent(record);
      
      return {
        id: record.id,
        unit_id: record.unit_id,
        current_rent: record.current_rent,
        occupancy_rate: record.occupancy_rate,
        local_market_avg: record.local_market_avg,
        recommended_rent: recommendedRent,
        adjustment_percentage: adjustmentPercentage
      };
    });

    res.json(pricingWithRecommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
