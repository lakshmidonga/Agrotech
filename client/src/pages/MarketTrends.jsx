import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { motion, AnimatePresence } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle,
  Coins,
  Activity,
  ArrowRightLeft,
  ChevronRight,
  Newspaper,
  ShieldAlert
} from 'lucide-react';

const MarketTrends = () => {
  const [trends, setTrends] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchMarketTrends();
  }, []);

  const fetchMarketTrends = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const { data } = await api.get('/api/market/trends');
      setTrends(data);
      if (data.length > 0) {
        setSelectedCrop(data[0]); // default select first
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load market pricing trends.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendationBadge = (rec) => {
    switch (rec.toLowerCase()) {
      case 'sell': return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400 border border-red-200 dark:border-red-900/40';
      case 'harvest': return 'bg-amber-100 text-amber-700 dark:bg-amber-955/20 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40';
      case 'hold': return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400 border border-green-200 dark:border-green-900/40';
      default: return 'bg-gray-100 text-gray-700 dark:bg-earth-900 dark:text-gray-400 border border-gray-200 dark:border-earth-800';
    }
  };

  const getRiskBadge = (risk) => {
    switch (risk.toLowerCase()) {
      case 'high': return 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border border-red-200/50 dark:border-red-900/30';
      case 'medium': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/30';
      default: return 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border border-green-200/50 dark:border-green-900/30';
    }
  };

  // Prepare Chart.js forecast line data
  const lineChartData = selectedCrop ? {
    labels: ['Current Week', 'Week +1', 'Week +2', 'Week +3'],
    datasets: [{
      label: `${selectedCrop.cropName} Price Forecast (₹ / Quintal)`,
      data: selectedCrop.forecast || [selectedCrop.currentPrice],
      fill: true,
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      borderColor: '#22c55e',
      borderWidth: 2,
      pointBackgroundColor: '#166534',
      tension: 0.35
    }]
  } : null;

  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col gap-8 max-w-7xl mx-auto w-full transition-colors duration-300">
      
      {/* Title */}
      <div className="border-b border-gray-200 dark:border-earth-800 pb-5">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          Market Trend Analysis
        </h1>
        <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
          Review live wholesale market rates, regional agricultural news, pricing projections, and harvesting advisors.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-farm-600 dark:text-farm-400 font-semibold gap-3 text-sm">
          <div className="h-10 w-10 border-4 border-solid border-farm-200 border-t-farm-600 rounded-full animate-spin"></div>
          <span>Loading crop pricing models...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left: Crop Selector Grid */}
          <div className="glass p-6 rounded-3xl border border-white/20 flex flex-col gap-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-gray-800 dark:text-white border-b border-gray-100 dark:border-earth-800 pb-3 mb-1">
              Select Crop Market
            </h3>

            <div className="flex flex-col gap-2.5">
              {trends.map((item) => {
                const isSelected = selectedCrop?.cropName === item.cropName;
                const isPositive = item.priceChangeWeek >= 0;
                return (
                  <button
                    key={item.cropName}
                    onClick={() => setSelectedCrop(item)}
                    className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all ${
                      isSelected
                        ? 'bg-farm-100 border-farm-400 shadow-sm dark:bg-farm-950/60 dark:border-farm-800'
                        : 'bg-white border-gray-200 dark:bg-earth-900 dark:border-earth-800 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <span className="font-extrabold text-sm text-gray-800 dark:text-white block">
                        {item.cropName}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        ₹ {item.currentPrice} / quintal
                      </span>
                    </div>

                    <div className="flex items-center gap-1 font-bold text-xs">
                      {isPositive ? (
                        <span className="text-green-600 dark:text-green-400 flex items-center">
                          <TrendingUp className="h-3.5 w-3.5 mr-0.5" />
                          +{item.priceChangeWeek}%
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center">
                          <TrendingDown className="h-3.5 w-3.5 mr-0.5" />
                          {item.priceChangeWeek}%
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Crop Forecast line & Stats summaries */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <AnimatePresence mode="wait">
              {selectedCrop && (
                <motion.div
                  key={selectedCrop.cropName}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-6"
                >
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    
                    {/* Rate */}
                    <div className="glass p-4 rounded-2xl border border-white/20">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Current Rate</span>
                      <span className="text-lg font-black text-gray-800 dark:text-white mt-1 block">
                        ₹ {selectedCrop.currentPrice}
                      </span>
                      <span className="text-[9px] text-gray-400 dark:text-gray-500 font-semibold block mt-0.5">Per Quintal (100 kg)</span>
                    </div>

                    {/* Recommendation */}
                    <div className="glass p-4 rounded-2xl border border-white/20">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Advisor Recommendation</span>
                      <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-lg mt-2 ${getRecommendationBadge(selectedCrop.recommendation)}`}>
                        {selectedCrop.recommendation}
                      </span>
                    </div>

                    {/* Demand Level */}
                    <div className="glass p-4 rounded-2xl border border-white/20">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Market Demand</span>
                      <span className="text-sm font-extrabold text-gray-800 dark:text-white mt-2.5 block flex items-center gap-1">
                        <Activity className="h-4 w-4 text-farm-600" />
                        {selectedCrop.demandLevel} Demand
                      </span>
                    </div>

                    {/* Risk Rating */}
                    <div className="glass p-4 rounded-2xl border border-white/20">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Price Risk Level</span>
                      <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-lg mt-2 ${getRiskBadge(selectedCrop.riskLevel)}`}>
                        {selectedCrop.riskLevel} Risk
                      </span>
                    </div>

                  </div>

                  {/* Pricing Projections Chart Card */}
                  <div className="glass p-6 rounded-3xl border border-white/20">
                    <h3 className="font-extrabold text-sm uppercase tracking-wider text-gray-800 dark:text-white mb-5 flex items-center gap-2 border-b border-gray-100 dark:border-earth-800 pb-3">
                      <TrendingUp className="h-4.5 w-4.5 text-farm-600" />
                      4-Week Price Forecast Curve
                    </h3>

                    <div className="h-64 flex items-center justify-center">
                      {lineChartData && (
                        <Line 
                          data={lineChartData}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                              y: { grid: { color: 'rgba(156, 163, 175, 0.1)' } },
                              x: { grid: { display: false } }
                            }
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* News Summaries card */}
                  <div className="glass p-6 rounded-3xl border border-white/20">
                    <h3 className="font-extrabold text-sm uppercase tracking-wider text-gray-800 dark:text-white mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-earth-800 pb-3">
                      <Newspaper className="h-4.5 w-4.5 text-farm-600" />
                      Regional Crop Advisory & News
                    </h3>

                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                      {selectedCrop.newsSummary}
                    </p>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      )}

    </div>
  );
};

export default MarketTrends;
