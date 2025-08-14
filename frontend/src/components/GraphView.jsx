import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, Minus, Calendar, Loader2 } from 'lucide-react';
import { moods, moodAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const GraphView = () => {
  const [timeRange, setTimeRange] = useState('30'); // 7, 30, 90 days
  const [moodEntries, setMoodEntries] = useState([]);
  const [analyticsSummary, setAnalyticsSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, [timeRange]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [entries, analytics] = await Promise.all([
        moodAPI.getMoodEntries({ limit: parseInt(timeRange) }),
        moodAPI.getAnalyticsSummary(parseInt(timeRange))
      ]);
      setMoodEntries(entries);
      setAnalyticsSummary(analytics);
    } catch (error) {
      console.error('Error loading graph data:', error);
      toast({
        title: "Error loading trends data",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const { filteredEntries, chartData, insights } = useMemo(() => {
    if (!analyticsSummary || !moodEntries.length) {
      return {
        filteredEntries: [],
        chartData: [],
        insights: {
          averageMood: 0,
          trend: 0,
          totalEntries: 0,
          mostCommonMood: null,
          completionRate: 0
        }
      };
    }

    const days = parseInt(timeRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const filtered = moodEntries.filter(entry => 
      new Date(entry.date) >= cutoffDate
    ).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Create chart data with all days in range
    const chart = [];
    const current = new Date(cutoffDate);
    const today = new Date();
    
    while (current <= today) {
      const dateString = current.toISOString().split('T')[0];
      const entry = filtered.find(e => e.date === dateString);
      
      chart.push({
        date: dateString,
        value: entry ? entry.mood_value : null,
        mood: entry ? {
          id: entry.mood_id,
          emoji: entry.mood_emoji,
          label: entry.mood_label,
          color: entry.mood_color,
          value: entry.mood_value
        } : null,
        hasEntry: !!entry
      });
      
      current.setDate(current.getDate() + 1);
    }

    // Use analytics summary data
    const mostCommonMood = analyticsSummary.most_common_mood 
      ? moods.find(m => m.id === analyticsSummary.most_common_mood)
      : null;

    return {
      filteredEntries: filtered,
      chartData: chart,
      insights: {
        averageMood: analyticsSummary.average_mood,
        trend: analyticsSummary.trend,
        totalEntries: analyticsSummary.total_entries,
        mostCommonMood: mostCommonMood,
        completionRate: analyticsSummary.completion_rate
      }
    };
  }, [moodEntries, analyticsSummary, timeRange]);

  const maxValue = 10;
  const chartHeight = 200;

  const getTrendIcon = (trend) => {
    if (trend > 0.5) return { icon: TrendingUp, color: 'text-green-500', text: 'Improving' };
    if (trend < -0.5) return { icon: TrendingDown, color: 'text-red-500', text: 'Declining' };
    return { icon: Minus, color: 'text-gray-500', text: 'Stable' };
  };

  const trendInfo = getTrendIcon(insights.trend);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
          <span className="text-gray-600">Loading trends...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-6 h-6 text-purple-500" />
              <div>
                <CardTitle className="text-2xl text-gray-800">Mood Trends</CardTitle>
                <p className="text-gray-600">Visualize your emotional patterns over time</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {['7', '30', '90'].map(days => (
                <Button
                  key={days}
                  variant={timeRange === days ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTimeRange(days)}
                  className={timeRange === days 
                    ? "bg-purple-500 hover:bg-purple-600" 
                    : "hover:bg-purple-50"
                  }
                >
                  {days}d
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Insights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md bg-white/70 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">
                {insights.averageMood.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Average Mood</div>
              <div className="text-xs text-gray-500 mt-1">
                {moods.find(m => m.value === Math.round(insights.averageMood))?.label || 'Mixed'}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-white/70 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-center">
              <div className={`flex items-center justify-center space-x-1 ${trendInfo.color}`}>
                <trendInfo.icon className="w-5 h-5" />
                <span className="text-lg font-bold">{trendInfo.text}</span>
              </div>
              <div className="text-sm text-gray-600">Trend</div>
              <div className="text-xs text-gray-500 mt-1">
                {insights.trend > 0 ? '+' : ''}{insights.trend.toFixed(1)} points
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-white/70 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">
                {insights.totalEntries}
              </div>
              <div className="text-sm text-gray-600">Entries</div>
              <div className="text-xs text-gray-500 mt-1">
                {insights.completionRate.toFixed(0)}% completion
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-white/70 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-center">
              {insights.mostCommonMood && (
                <>
                  <div className="text-2xl mb-1">{insights.mostCommonMood.emoji}</div>
                  <div className="text-sm font-semibold text-gray-800">
                    {insights.mostCommonMood.label}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Most common</div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Line Chart */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Mood Timeline</CardTitle>
          <p className="text-gray-600">Your emotional journey over the selected period</p>
        </CardHeader>
        <CardContent>
          <div className="relative" style={{ height: chartHeight + 60 }}>
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-12 flex flex-col justify-between text-xs text-gray-500">
              {moods.slice().reverse().map((mood, index) => (
                <div key={mood.id} className="flex items-center space-x-2">
                  <span>{mood.value}</span>
                  <span>{mood.emoji}</span>
                </div>
              ))}
            </div>

            {/* Chart area */}
            <div className="ml-16 mr-4 relative" style={{ height: chartHeight }}>
              {/* Grid lines */}
              {[0, 2, 4, 6, 8, 10].map(value => (
                <div
                  key={value}
                  className="absolute left-0 right-0 border-t border-gray-200"
                  style={{ top: `${(maxValue - value) * (chartHeight / maxValue)}px` }}
                />
              ))}

              {/* Data points and line */}
              <svg className="absolute inset-0 w-full h-full">
                {/* Line path */}
                {chartData.length > 1 && (
                  <path
                    d={chartData
                      .filter(d => d.hasEntry)
                      .map((point, index) => {
                        const x = (chartData.indexOf(point) / (chartData.length - 1)) * 100;
                        const y = ((maxValue - point.value) / maxValue) * 100;
                        return `${index === 0 ? 'M' : 'L'} ${x}% ${y}%`;
                      })
                      .join(' ')}
                    stroke="url(#gradient)"
                    strokeWidth="3"
                    fill="none"
                    className="drop-shadow-sm"
                  />
                )}

                {/* Gradient definition */}
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>
                </defs>

                {/* Data points */}
                {chartData.map((point, index) => {
                  if (!point.hasEntry) return null;
                  const x = (index / (chartData.length - 1)) * 100;
                  const y = ((maxValue - point.value) / maxValue) * 100;
                  
                  return (
                    <g key={index}>
                      <circle
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="6"
                        fill="white"
                        stroke={point.mood.color}
                        strokeWidth="3"
                        className="drop-shadow-sm cursor-pointer hover:r-8 transition-all"
                      />
                      <text
                        x={`${x}%`}
                        y={`${y}%`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="12"
                        className="pointer-events-none"
                      >
                        {point.mood.emoji}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* X-axis (dates) */}
            <div className="ml-16 mr-4 mt-4 flex justify-between text-xs text-gray-500">
              <span>
                {new Date(chartData[0]?.date).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </span>
              <span>
                {new Date(chartData[chartData.length - 1]?.date).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mood Distribution */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Mood Distribution</CardTitle>
          <p className="text-gray-600">How often you experience each emotion</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {moods.map(mood => {
              const count = filteredEntries.filter(entry => entry.mood?.id === mood.id).length;
              const percentage = insights.totalEntries > 0 ? (count / insights.totalEntries) * 100 : 0;
              
              return (
                <div key={mood.id} className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 w-24">
                    <span className="text-lg">{mood.emoji}</span>
                    <span className="text-sm font-medium text-gray-700">{mood.label}</span>
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-3 relative overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: mood.color,
                      }}
                    />
                  </div>
                  <div className="w-16 text-right">
                    <Badge variant="secondary" className="text-xs">
                      {count} ({percentage.toFixed(0)}%)
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GraphView;