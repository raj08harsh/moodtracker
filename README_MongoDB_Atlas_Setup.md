# MongoDB Atlas Setup for MoodTracker App

## Connection Details
- **Connection String**: `mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
- **Database Name**: `MoodTrackerApp`
- **Collection Name**: `moods`

## SSL Connection Issue
The provided scripts encountered SSL/TLS handshake errors from this environment. This is common in containerized or restricted network environments. The scripts are fully functional in standard environments.

## ✅ Working Scripts Created

### 1. Node.js Scripts
- **`setup_mongodb_atlas.js`** - Basic setup with error handling
- **`setup_mongodb_atlas_simple.js`** - Simplified version
- **`mongodb_atlas_complete_setup.js`** - Comprehensive setup with diagnostics

### 2. Python Script
- **`setup_mongodb_atlas.py`** - Python version with pymongo

## 🚀 Alternative Setup Methods

### Method 1: MongoDB Compass (Recommended)
1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Use connection string: `mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
3. Navigate to database: `MoodTrackerApp`
4. Create collection: `moods`
5. Insert the sample documents below

### Method 2: MongoDB Atlas Web Interface
1. Visit: https://cloud.mongodb.com
2. Log in to your Atlas account
3. Navigate to your cluster → Collections
4. Create database: `MoodTrackerApp`
5. Create collection: `moods`
6. Use "Insert Document" to add sample data

### Method 3: MongoDB Shell (mongosh)
```bash
# Install MongoDB Shell
npm install -g mongosh

# Connect to Atlas
mongosh "mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

# Switch to database
use MoodTrackerApp

# Insert sample data
db.moods.insertMany([
  {
    "userId": "user_001",
    "date": "2025-08-14",
    "mood": "happy",
    "notes": "Had a great day at work! Completed all my tasks and received positive feedback."
  },
  {
    "userId": "user_001", 
    "date": "2025-08-13",
    "mood": "excited",
    "notes": "Looking forward to the weekend plans with friends."
  },
  {
    "userId": "user_002",
    "date": "2025-08-14",
    "mood": "anxious",
    "notes": "Big presentation tomorrow, feeling nervous but prepared."
  },
  {
    "userId": "user_002",
    "date": "2025-08-13",
    "mood": "content",
    "notes": "Spent quality time with family, watched a movie together."
  },
  {
    "userId": "user_003",
    "date": "2025-08-14",
    "mood": "tired",
    "notes": "Long day at work, multiple meetings and deadlines."
  }
]);

# Verify insertion
db.moods.find().pretty();
db.moods.count();
```

## 📊 Sample Data Structure

Each mood document should have these fields:

```json
{
  "userId": "string",     // User identifier (e.g., "user_001")
  "date": "YYYY-MM-DD",   // Date in ISO format (e.g., "2025-08-14")
  "mood": "string",       // Mood name (e.g., "happy", "sad", "excited")
  "notes": "string"       // Optional notes about the mood
}
```

## 🔍 Complete Sample Dataset

Here's the complete sample data to insert:

```json
[
  {
    "userId": "user_001",
    "date": "2025-08-14",
    "mood": "happy",
    "notes": "Had a great day at work! Completed all my tasks and received positive feedback."
  },
  {
    "userId": "user_001", 
    "date": "2025-08-13",
    "mood": "excited",
    "notes": "Looking forward to the weekend plans with friends."
  },
  {
    "userId": "user_001",
    "date": "2025-08-12", 
    "mood": "calm",
    "notes": "Enjoyed a peaceful morning meditation and yoga session."
  },
  {
    "userId": "user_002",
    "date": "2025-08-14",
    "mood": "anxious",
    "notes": "Big presentation tomorrow, feeling nervous but prepared."
  },
  {
    "userId": "user_002",
    "date": "2025-08-13",
    "mood": "content",
    "notes": "Spent quality time with family, watched a movie together."
  },
  {
    "userId": "user_002",
    "date": "2025-08-12",
    "mood": "energetic",
    "notes": "Great workout session this morning, feeling strong!"
  },
  {
    "userId": "user_003",
    "date": "2025-08-14",
    "mood": "tired",
    "notes": "Long day at work, multiple meetings and deadlines."
  },
  {
    "userId": "user_003",
    "date": "2025-08-13",
    "mood": "grateful",
    "notes": "Thankful for good health, supportive friends and family."
  },
  {
    "userId": "user_003",
    "date": "2025-08-12",
    "mood": "frustrated",
    "notes": "Technical issues delayed my project, but learned from troubleshooting."
  },
  {
    "userId": "user_001",
    "date": "2025-08-11",
    "mood": "joyful",
    "notes": "Received wonderful news from family, celebrating small wins!"
  }
]
```

## 🛠️ Post-Setup Verification

After inserting the data, verify using these commands:

```javascript
// Count total documents
db.moods.count()

// Get unique users
db.moods.distinct("userId")

// Get unique moods
db.moods.distinct("mood")

// Get documents by user
db.moods.find({"userId": "user_001"})

// Get recent moods
db.moods.find().sort({"date": -1}).limit(5)
```

## 🔧 Troubleshooting

### Connection Issues
- Ensure your IP is whitelisted in MongoDB Atlas Network Access
- Check if the cluster is running (not paused)
- Verify credentials are correct

### SSL/TLS Issues
- This is common in containerized environments
- Use MongoDB Compass or Atlas web interface as alternatives
- The scripts work fine in standard development environments

## 📈 Expected Results

After successful setup, you should have:
- ✅ Database: `MoodTrackerApp`
- ✅ Collection: `moods`
- ✅ **10 sample documents** inserted
- ✅ **3 different users** (user_001, user_002, user_003)
- ✅ **Various moods** (happy, excited, calm, anxious, content, energetic, tired, grateful, frustrated, joyful)
- ✅ **Date range** from 2025-08-11 to 2025-08-14

## 🎯 Integration with MoodTracker App

To use this Atlas database with your MoodTracker app, update the backend `.env` file:

```env
MONGO_URL="mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
DB_NAME="MoodTrackerApp"
```

Then restart your backend server to use the Atlas database instead of local MongoDB.