from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict
from datetime import datetime
import uuid

# Mood reference data (matches frontend)
VALID_MOODS = {
    'ecstatic': {'value': 10, 'emoji': '🤩', 'label': 'Ecstatic', 'color': '#FF6B9D'},
    'joyful': {'value': 9, 'emoji': '😊', 'label': 'Joyful', 'color': '#4ECDC4'},
    'happy': {'value': 8, 'emoji': '😄', 'label': 'Happy', 'color': '#45B7D1'},
    'content': {'value': 7, 'emoji': '😌', 'label': 'Content', 'color': '#96CEB4'},
    'calm': {'value': 6, 'emoji': '😇', 'label': 'Calm', 'color': '#FFEAA7'},
    'neutral': {'value': 5, 'emoji': '😐', 'label': 'Neutral', 'color': '#DDA0DD'},
    'tired': {'value': 4, 'emoji': '😴', 'label': 'Tired', 'color': '#74B9FF'},
    'anxious': {'value': 3, 'emoji': '😰', 'label': 'Anxious', 'color': '#FD79A8'},
    'sad': {'value': 2, 'emoji': '😢', 'label': 'Sad', 'color': '#6C5CE7'},
    'frustrated': {'value': 1, 'emoji': '😤', 'label': 'Frustrated', 'color': '#E17055'},
    'angry': {'value': 0, 'emoji': '😡', 'label': 'Angry', 'color': '#E84393'}
}

class MoodEntryCreate(BaseModel):
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    mood_id: str = Field(..., description="Mood identifier")
    notes: Optional[str] = Field("", description="Optional notes")

    @validator('date')
    def validate_date(cls, v):
        try:
            datetime.strptime(v, '%Y-%m-%d')
            return v
        except ValueError:
            raise ValueError('Date must be in YYYY-MM-DD format')

    @validator('mood_id')
    def validate_mood_id(cls, v):
        if v not in VALID_MOODS:
            raise ValueError(f'Invalid mood_id. Must be one of: {list(VALID_MOODS.keys())}')
        return v

    @validator('notes')
    def validate_notes(cls, v):
        if v and len(v) > 500:
            raise ValueError('Notes cannot exceed 500 characters')
        return v or ""

class MoodEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    mood_id: str
    mood_value: int
    mood_emoji: str
    mood_label: str
    mood_color: str
    notes: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @classmethod
    def from_create(cls, create_data: MoodEntryCreate):
        mood_info = VALID_MOODS[create_data.mood_id]
        return cls(
            date=create_data.date,
            mood_id=create_data.mood_id,
            mood_value=mood_info['value'],
            mood_emoji=mood_info['emoji'],
            mood_label=mood_info['label'],
            mood_color=mood_info['color'],
            notes=create_data.notes
        )

class AnalyticsSummary(BaseModel):
    average_mood: float
    trend: float
    total_entries: int
    completion_rate: float
    most_common_mood: Optional[str]
    mood_distribution: Dict[str, int]

class ErrorResponse(BaseModel):
    error: str
    message: str