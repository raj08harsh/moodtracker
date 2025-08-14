// Mock data for mood tracker app
export const moods = [
  { id: 'ecstatic', emoji: '🤩', label: 'Ecstatic', color: '#FF6B9D', value: 10 },
  { id: 'joyful', emoji: '😊', label: 'Joyful', color: '#4ECDC4', value: 9 },
  { id: 'happy', emoji: '😄', label: 'Happy', color: '#45B7D1', value: 8 },
  { id: 'content', emoji: '😌', label: 'Content', color: '#96CEB4', value: 7 },
  { id: 'calm', emoji: '😇', label: 'Calm', color: '#FFEAA7', value: 6 },
  { id: 'neutral', emoji: '😐', label: 'Neutral', color: '#DDA0DD', value: 5 },
  { id: 'tired', emoji: '😴', label: 'Tired', color: '#74B9FF', value: 4 },
  { id: 'anxious', emoji: '😰', label: 'Anxious', color: '#FD79A8', value: 3 },
  { id: 'sad', emoji: '😢', label: 'Sad', color: '#6C5CE7', value: 2 },
  { id: 'frustrated', emoji: '😤', label: 'Frustrated', color: '#E17055', value: 1 },
  { id: 'angry', emoji: '😡', label: 'Angry', color: '#E84393', value: 0 }
];

// Generate mock data for the last 30 days
const generateMockEntries = () => {
  const entries = [];
  const today = new Date();
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Randomly skip some days to simulate real usage
    if (Math.random() > 0.3) {
      const randomMood = moods[Math.floor(Math.random() * moods.length)];
      const notes = Math.random() > 0.6 ? [
        "Had a great day at work today!",
        "Feeling stressed about the project deadline",
        "Enjoyed a nice walk in the park",
        "Family dinner was wonderful",
        "Feeling grateful for good friends",
        "Work was challenging but rewarding",
        "Had trouble sleeping last night",
        "Beautiful weather lifted my spirits"
      ][Math.floor(Math.random() * 8)] : '';
      
      entries.push({
        id: `entry-${date.toISOString().split('T')[0]}`,
        date: date.toISOString().split('T')[0],
        mood: randomMood,
        notes: notes,
        timestamp: date.toISOString()
      });
    }
  }
  
  return entries.sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const mockMoodEntries = generateMockEntries();

// Export functions for managing mood entries (will be replaced with API calls later)
export const addMoodEntry = (entry) => {
  const newEntry = {
    id: `entry-${entry.date}`,
    ...entry,
    timestamp: new Date().toISOString()
  };
  mockMoodEntries.unshift(newEntry);
  return newEntry;
};

export const getMoodEntries = () => {
  return mockMoodEntries;
};

export const getMoodEntryByDate = (date) => {
  return mockMoodEntries.find(entry => entry.date === date);
};

export const exportMoodData = () => {
  // Mock PDF export - will be replaced with actual PDF generation
  const dataStr = JSON.stringify(mockMoodEntries, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mood-tracker-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};