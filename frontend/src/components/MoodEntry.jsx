import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Calendar, Clock, Save, Loader2 } from 'lucide-react';
import { moods, moodAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const MoodEntry = () => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [notes, setNotes] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [existingEntry, setExistingEntry] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMoodEntry();
  }, [currentDate]);

  const loadMoodEntry = async () => {
    setIsLoading(true);
    try {
      const entry = await moodAPI.getMoodEntryByDate(currentDate);
      if (entry) {
        setExistingEntry(entry);
        // Find the mood object from our moods array
        const mood = moods.find(m => m.id === entry.mood_id);
        setSelectedMood(mood);
        setNotes(entry.notes || '');
      } else {
        setExistingEntry(null);
        setSelectedMood(null);
        setNotes('');
      }
    } catch (error) {
      console.error('Error loading mood entry:', error);
      // Don't show error toast for 404 (no entry found) - it's expected
      if (!error.message.includes('404')) {
        toast({
          title: "Error loading data",
          description: error.message,
          variant: "destructive"
        });
      }
      // Reset state on error
      setExistingEntry(null);
      setSelectedMood(null);
      setNotes('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedMood) {
      toast({
        title: "Please select a mood",
        description: "Choose how you're feeling today before saving.",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);

    try {
      const entryData = {
        date: currentDate,
        mood_id: selectedMood.id,
        notes: notes.trim()
      };

      const savedEntry = await moodAPI.saveMoodEntry(entryData);
      
      toast({
        title: "Mood saved!",
        description: `Your ${selectedMood.label} mood has been recorded for ${new Date(currentDate).toLocaleDateString()}.`,
      });

      setExistingEntry(savedEntry);
    } catch (error) {
      console.error('Error saving mood entry:', error);
      toast({
        title: "Error saving mood",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateString === today.toISOString().split('T')[0]) return 'Today';
    if (dateString === yesterday.toISOString().split('T')[0]) return 'Yesterday';
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24">
      {/* Date Selection */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-purple-500" />
              <CardTitle className="text-lg text-gray-800">
                {formatDate(currentDate)}
              </CardTitle>
            </div>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          {existingEntry && (
            <div className="flex items-center space-x-2 mt-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">
                Last updated: {new Date(existingEntry.updated_at).toLocaleTimeString()}
              </span>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Mood Selection */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">How are you feeling?</CardTitle>
          <p className="text-gray-600">Select the mood that best describes your current state</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {moods.map((mood) => (
              <button
                key={mood.id}
                onClick={() => setSelectedMood(mood)}
                className={`p-4 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  selectedMood?.id === mood.id
                    ? 'border-purple-400 bg-purple-50 shadow-lg scale-105'
                    : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-25'
                }`}
              >
                <div className="text-center space-y-2">
                  <div className="text-3xl">{mood.emoji}</div>
                  <div className="text-sm font-medium text-gray-700">{mood.label}</div>
                  {selectedMood?.id === mood.id && (
                    <Badge 
                      variant="secondary" 
                      className="bg-purple-100 text-purple-700 text-xs"
                    >
                      Selected
                    </Badge>
                  )}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">Add a note (optional)</CardTitle>
          <p className="text-gray-600">What happened today? Any thoughts you'd like to remember?</p>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe your day, what influenced your mood, or any thoughts you want to capture..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[120px] bg-white/80 border-gray-200 focus:border-purple-400 focus:ring-purple-400"
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-500">
              {notes.length}/500 characters
            </span>
            <Button
              onClick={handleSave}
              disabled={!selectedMood || isSaving}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-xl transition-all duration-300 disabled:opacity-50"
            >
              {isSaving ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="w-4 h-4" />
                  <span>{existingEntry ? 'Update' : 'Save'} Mood</span>
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MoodEntry;