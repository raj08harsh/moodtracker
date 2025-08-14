import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Calendar, TrendingUp, Heart, FileText, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { moodAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const Layout = () => {
  const location = useLocation();
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await moodAPI.exportMoodData(30);
      toast({
        title: "Export Complete",
        description: "Your mood data has been downloaded successfully.",
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  const navItems = [
    { path: '/', icon: Heart, label: 'Track Mood' },
    { path: '/calendar', icon: Calendar, label: 'Calendar' },
    { path: '/graphs', icon: TrendingUp, label: 'Trends' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-500 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  MoodTracker
                </h1>
                <p className="text-sm text-gray-500">Track your daily emotions</p>
              </div>
            </div>
            
            <Button 
              onClick={handleExport}
              disabled={isExporting}
              variant="outline" 
              size="sm"
              className="hidden sm:flex items-center space-x-2 hover:bg-purple-50 transition-colors"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Export Data</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-4 py-2">
        <div className="max-w-sm mx-auto">
          <div className="flex justify-around">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center space-y-1 p-3 rounded-xl transition-all duration-200 ${
                  location.pathname === path
                    ? 'bg-purple-100 text-purple-600 scale-105'
                    : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Mobile Export Button */}
      <Button 
        onClick={handleExport}
        disabled={isExporting}
        className="sm:hidden fixed top-20 right-4 w-12 h-12 rounded-full bg-purple-500 hover:bg-purple-600 shadow-lg"
        size="sm"
      >
        {isExporting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <FileText className="w-5 h-5" />
        )}
      </Button>
    </div>
  );
};

export default Layout;