from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Optional, Dict
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from pathlib import Path
from models import MoodEntry, MoodEntryCreate, AnalyticsSummary, VALID_MOODS

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

class MoodDatabase:
    def __init__(self):
        mongo_url = os.environ['MONGO_URL']
        self.client = AsyncIOMotorClient(mongo_url)
        self.db = self.client[os.environ['DB_NAME']]
        self.mood_entries = self.db.mood_entries

    async def create_mood_entry(self, entry_data: MoodEntryCreate) -> MoodEntry:
        """Create or update a mood entry for a specific date"""
        # Check if entry exists for this date
        existing = await self.mood_entries.find_one({"date": entry_data.date})
        
        if existing:
            # Update existing entry
            mood_entry = MoodEntry.from_create(entry_data)
            mood_entry.id = existing["id"]
            mood_entry.created_at = existing["created_at"]
            mood_entry.updated_at = datetime.utcnow()
            
            await self.mood_entries.replace_one(
                {"date": entry_data.date}, 
                mood_entry.dict()
            )
        else:
            # Create new entry
            mood_entry = MoodEntry.from_create(entry_data)
            await self.mood_entries.insert_one(mood_entry.dict())
        
        return mood_entry

    async def get_mood_entry_by_date(self, date: str) -> Optional[MoodEntry]:
        """Get mood entry for a specific date"""
        entry_doc = await self.mood_entries.find_one({"date": date})
        if entry_doc:
            return MoodEntry(**entry_doc)
        return None

    async def get_mood_entries(
        self, 
        limit: int = 100, 
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
    ) -> List[MoodEntry]:
        """Get mood entries with optional date filtering"""
        query = {}
        
        if start_date or end_date:
            date_filter = {}
            if start_date:
                date_filter["$gte"] = start_date
            if end_date:
                date_filter["$lte"] = end_date
            query["date"] = date_filter

        cursor = self.mood_entries.find(query).sort("date", -1).limit(limit)
        entries = await cursor.to_list(length=limit)
        
        return [MoodEntry(**entry) for entry in entries]

    async def delete_mood_entry(self, date: str) -> bool:
        """Delete mood entry for a specific date"""
        result = await self.mood_entries.delete_one({"date": date})
        return result.deleted_count > 0

    async def get_analytics_summary(self, days: int = 30) -> AnalyticsSummary:
        """Get analytics summary for the specified number of days"""
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Get entries in date range
        entries = await self.get_mood_entries(
            limit=days,
            start_date=start_date.strftime('%Y-%m-%d'),
            end_date=end_date.strftime('%Y-%m-%d')
        )

        if not entries:
            return AnalyticsSummary(
                average_mood=0,
                trend=0,
                total_entries=0,
                completion_rate=0,
                most_common_mood=None,
                mood_distribution={}
            )

        # Calculate analytics
        mood_values = [entry.mood_value for entry in entries]
        average_mood = sum(mood_values) / len(mood_values)

        # Calculate trend (first vs last entry)
        trend = 0
        if len(entries) > 1:
            # Sort by date for trend calculation
            sorted_entries = sorted(entries, key=lambda x: x.date)
            trend = sorted_entries[-1].mood_value - sorted_entries[0].mood_value

        # Calculate completion rate
        completion_rate = (len(entries) / days) * 100

        # Find most common mood
        mood_counts = {}
        for entry in entries:
            mood_counts[entry.mood_id] = mood_counts.get(entry.mood_id, 0) + 1
        
        most_common_mood = max(mood_counts, key=mood_counts.get) if mood_counts else None

        return AnalyticsSummary(
            average_mood=round(average_mood, 1),
            trend=round(trend, 1),
            total_entries=len(entries),
            completion_rate=round(completion_rate, 1),
            most_common_mood=most_common_mood,
            mood_distribution=mood_counts
        )

    async def close(self):
        """Close database connection"""
        self.client.close()

# Global database instance - will be initialized in server.py
mood_db = None

def initialize_database():
    """Initialize the global database instance"""
    global mood_db
    mood_db = MoodDatabase()
    return mood_db