import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ChevronLeft, ChevronRight, Calendar, Loader2 } from 'lucide-react';
import { moods, moodAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const CalendarView = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [moodEntries, setMoodEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMoodEntries();
  }, [currentDate]);

  const loadMoodEntries = async () => {
    setIsLoading(true);
    try {
      // Get entries for a wider range to show data from other months
      const entries = await moodAPI.getMoodEntries({ limit: 365 });
      setMoodEntries(entries);
    } catch (error) {
      console.error('Error loading mood entries:', error);
      toast({
        title: "Error loading calendar data",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const { calendarDays, monthName, year } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    // Generate 6 weeks of days
    for (let week = 0; week < 6; week++) {
      for (let day = 0; day < 7; day++) {
        days.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
    }

    return {
      calendarDays: days,
      monthName: firstDay.toLocaleDateString('en-US', { month: 'long' }),
      year: year
    };
  }, [currentDate]);

  const getMoodForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return moodEntries.find(entry => entry.date === dateString);
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const isCurrentMonth = (date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getAverageMood = () => {
    const entriesThisMonth = moodEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate.getMonth() === currentDate.getMonth() && 
             entryDate.getFullYear() === currentDate.getFullYear();
    });

    if (entriesThisMonth.length === 0) return null;

    const total = entriesThisMonth.reduce((sum, entry) => sum + entry.mood_value, 0);
    const average = total / entriesThisMonth.length;
    
    return moods.find(mood => mood.value === Math.round(average)) || moods[Math.floor(average)];
  };

  const averageMood = getAverageMood();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
          <span className="text-gray-600">Loading calendar...</span>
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
              <Calendar className="w-6 h-6 text-purple-500" />
              <div>
                <CardTitle className="text-2xl text-gray-800">
                  {monthName} {year}
                </CardTitle>
                {averageMood && (
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-sm text-gray-600">Average mood:</span>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                      {averageMood.emoji} {averageMood.label}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth(-1)}
                className="w-8 h-8 p-0 hover:bg-purple-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
                className="px-3 hover:bg-purple-50"
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth(1)}
                className="w-8 h-8 p-0 hover:bg-purple-50"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Grid */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardContent className="p-4">
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date, index) => {
              const moodEntry = getMoodForDate(date);
              const isCurrentMonthDay = isCurrentMonth(date);
              const isTodayDate = isToday(date);
              
              return (
                <div
                  key={index}
                  className={`
                    relative aspect-square flex flex-col items-center justify-center rounded-xl transition-all duration-200 cursor-pointer
                    ${isCurrentMonthDay 
                      ? 'text-gray-800 hover:bg-purple-50' 
                      : 'text-gray-300'
                    }
                    ${isTodayDate 
                      ? 'bg-gradient-to-br from-purple-400 to-pink-400 text-white shadow-lg scale-105' 
                      : 'bg-gray-50 hover:bg-white hover:shadow-md'
                    }
                    ${moodEntry && !isTodayDate 
                      ? 'border-2 border-purple-200' 
                      : ''
                    }
                  `}
                >
                  <span className={`text-sm font-medium ${isTodayDate ? 'text-white' : ''}`}>
                    {date.getDate()}
                  </span>
                  
                  {moodEntry && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className={`
                        text-2xl transform transition-transform hover:scale-110
                        ${isTodayDate ? 'filter brightness-125' : ''}
                      `}>
                        {moodEntry.mood_emoji}
                      </div>
                    </div>
                  )}

                  {isTodayDate && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Legend</h4>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-br from-purple-400 to-pink-400 rounded"></div>
                <span className="text-gray-600">Today</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gray-50 border-2 border-purple-200 rounded"></div>
                <span className="text-gray-600">Mood recorded</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gray-100 rounded"></div>
                <span className="text-gray-600">No mood data</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CalendarView;