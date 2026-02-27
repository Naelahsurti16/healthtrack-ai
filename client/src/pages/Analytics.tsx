import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import api from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface Summary {
  totalSteps: number;
  totalDistance: number;
  totalCaloriesBurned: number;
  totalCaloriesConsumed: number;
  totalWater: number;
  avgSleep: number;
  avgHeartRate: number;
  avgStress: number;
  totalWorkouts: number;
  totalMeditation: number;
  dataPoints: number;
}

interface Insight {
  type: string;
  category: string;
  message: string;
  recommendation: string;
}

const Analytics: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [trendData, setTrendData] = useState<any>(null);
  const [selectedMetric, setSelectedMetric] = useState('steps');
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [period, selectedMetric]);

  const fetchAnalytics = async () => {
    try {
      const [summaryRes, insightsRes, trendsRes] = await Promise.all([
        api.get(`/analytics/summary?period=${period}`),
        api.get('/analytics/insights'),
        api.get(`/analytics/trends?metric=${selectedMetric}&days=${period === 'daily' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : 365}`),
      ]);
      setSummary(summaryRes.data);
      setInsights(insightsRes.data);
      
      const trends = trendsRes.data;
      
      // Check if we have data
      if (!trends || trends.length === 0) {
        console.log('No trends data available');
        setTrendData(null);
      } else {
        // Format labels based on period
        let labels: string[];
        if (period === 'daily') {
          // For daily, show time if multiple entries per day, otherwise just date
          labels = trends.map((t: any) => {
            const date = new Date(t.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          });
        } else if (period === 'week') {
          labels = trends.map((t: any) => {
            const date = new Date(t.date);
            return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          });
        } else {
          labels = trends.map((t: any) => {
            const date = new Date(t.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          });
        }
        
        setTrendData({
          labels: labels,
          datasets: [
            {
              label: selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1),
              data: trends.map((t: any) => t.value),
              borderColor: 'rgb(14, 165, 233)',
              backgroundColor: 'rgba(14, 165, 233, 0.1)',
              tension: 0.4,
              fill: true,
            },
          ],
        });
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const metrics = [
    { value: 'steps', label: 'Steps', icon: '👣' },
    { value: 'heartRate', label: 'Heart Rate', icon: '❤️' },
    { value: 'sleep', label: 'Sleep', icon: '😴' },
    { value: 'calories', label: 'Calories', icon: '🔥' },
    { value: 'water', label: 'Water', icon: '💧' },
    { value: 'stress', label: 'Stress', icon: '😓' },
  ];

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-1">Track your health trends and insights</p>
      </div>

      {/* Period Selector */}
      <div className="mb-6 flex space-x-4">
        <button
          onClick={() => setPeriod('daily')}
          className={`px-4 py-2 rounded-md border transition-colors ${
            period === 'daily' 
              ? 'bg-primary-600 text-white border-primary-600' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
          }`}
        >
          Daily
        </button>
        <button
          onClick={() => setPeriod('week')}
          className={`px-4 py-2 rounded-md border transition-colors ${
            period === 'week' 
              ? 'bg-primary-600 text-white border-primary-600' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
          }`}
        >
          Weekly
        </button>
        <button
          onClick={() => setPeriod('month')}
          className={`px-4 py-2 rounded-md border transition-colors ${
            period === 'month' 
              ? 'bg-primary-600 text-white border-primary-600' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
          }`}
        >
          Monthly
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Steps</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{summary.totalSteps.toLocaleString()}</p>
              </div>
              <div className="text-4xl">👣</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Distance</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{summary.totalDistance.toFixed(1)} km</p>
              </div>
              <div className="text-4xl">🚶</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{summary.totalCaloriesBurned.toLocaleString()}</p>
              </div>
              <div className="text-4xl">🔥</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Sleep</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{summary.avgSleep.toFixed(1)}h</p>
              </div>
              <div className="text-4xl">😴</div>
            </div>
          </div>
        </div>
      )}

      {/* Trend Chart */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Trend Analysis</h2>
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
          >
            {metrics.map((metric) => (
              <option key={metric.value} value={metric.value}>
                {metric.icon} {metric.label}
              </option>
            ))}
          </select>
        </div>
        {trendData && trendData.labels && trendData.labels.length > 0 ? (
          <div className="h-64">
            <Line data={trendData} options={{ maintainAspectRatio: false }} />
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <p className="text-lg mb-2">No data available for this period</p>
              <p className="text-sm">Start tracking your health data to see trends here!</p>
            </div>
          </div>
        )}
      </div>

      {/* Insights */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Personalized Insights</h2>
        {insights.length > 0 ? (
          <div className="space-y-4">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg ${
                  insight.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                  insight.type === 'success' ? 'bg-green-50 border border-green-200' :
                  'bg-blue-50 border border-blue-200'
                }`}
              >
                <div className="flex">
                  <div className="flex-shrink-0">
                    {insight.type === 'warning' ? '⚠️' :
                     insight.type === 'success' ? '✅' : 'ℹ️'}
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium">{insight.message}</h3>
                    <p className="text-sm mt-1 text-gray-600">{insight.recommendation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No insights available. Keep tracking your health data!</p>
        )}
      </div>
    </div>
  );
};

export default Analytics;
