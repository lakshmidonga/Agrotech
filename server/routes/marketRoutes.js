import express from 'express';
import MarketTrend from '../models/MarketTrend.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @desc    Get crop market price trends and recommendations
 * @route   GET /api/market/trends
 * @access  Private
 */
router.get('/trends', protect, async (req, res, next) => {
  try {
    let trends = await MarketTrend.find({});

    // If database is empty, return standard seeded mock trends so charts populate immediately
    if (trends.length === 0) {
      trends = [
        {
          cropName: 'Wheat',
          currentPrice: 2450, // Rs per quintal
          priceChangeWeek: 2.4,
          demandLevel: 'High',
          riskLevel: 'Low',
          recommendation: 'Hold',
          forecast: [2450, 2480, 2510, 2550],
          newsSummary: 'Government increases MSP for wheat. Export demands from South-East Asia remain robust due to dry weather conditions in competing nations.'
        },
        {
          cropName: 'Paddy Rice',
          currentPrice: 2200,
          priceChangeWeek: 1.8,
          demandLevel: 'High',
          riskLevel: 'Low',
          recommendation: 'Hold',
          forecast: [2200, 2210, 2240, 2260],
          newsSummary: 'Paddy harvesting begins in northern states. Quality of grains reported high. Stable monsoon rains have backed bumper crops.'
        },
        {
          cropName: 'Cotton',
          currentPrice: 7200,
          priceChangeWeek: -1.5,
          demandLevel: 'Medium',
          riskLevel: 'Medium',
          recommendation: 'Sell',
          forecast: [7200, 7150, 7100, 7050],
          newsSummary: 'Global textile demand sees slight slowdown. Influx of new harvest in local markets creates short-term supply excess, pushing rates down.'
        },
        {
          cropName: 'Mustard Seeds',
          currentPrice: 5650,
          priceChangeWeek: 4.2,
          demandLevel: 'High',
          riskLevel: 'High',
          recommendation: 'Harvest',
          forecast: [5650, 5800, 5950, 6100],
          newsSummary: 'Edible oil imports decline, raising local seed demands. Shortage of cold-storage facilities is driving prompt processing transactions.'
        },
        {
          cropName: 'Tomato',
          currentPrice: 3500,
          priceChangeWeek: -12.5,
          demandLevel: 'Low',
          riskLevel: 'High',
          recommendation: 'Sell',
          forecast: [3500, 3100, 2800, 2500],
          newsSummary: 'Peak harvesting season has flooded regional markets with tomato supplies. High perishability leads to high price dips.'
        }
      ];
    }

    res.json(trends);
  } catch (error) {
    next(error);
  }
});

export default router;
