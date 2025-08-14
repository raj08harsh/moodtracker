# MoodTracker Backend Integration Contracts

## API Contracts

### Base URL
- Frontend will use: `${REACT_APP_BACKEND_URL}/api`
- All backend routes will be prefixed with `/api`

### 1. Mood Entries CRUD

#### GET /api/mood-entries
- **Purpose**: Retrieve all mood entries for a user
- **Query Params**: 
  - `limit` (optional): Number of entries to return (default: 100)
  - `start_date` (optional): Filter from date (YYYY-MM-DD)
  - `end_date` (optional): Filter to date (YYYY-MM-DD)
- **Response**: `List[MoodEntry]`

#### POST /api/mood-entries
- **Purpose**: Create a new mood entry
- **Body**: `MoodEntryCreate`
- **Response**: `MoodEntry`

#### PUT /api/mood-entries/{date}
- **Purpose**: Update mood entry for specific date
- **Body**: `MoodEntryCreate`
- **Response**: `MoodEntry`

#### GET /api/mood-entries/{date}
- **Purpose**: Get mood entry for specific date
- **Response**: `MoodEntry | null`

#### DELETE /api/mood-entries/{date}
- **Purpose**: Delete mood entry for specific date
- **Response**: `{"message": "Deleted successfully"}`

### 2. Analytics Endpoints

#### GET /api/analytics/summary
- **Purpose**: Get mood analytics summary
- **Query Params**: `days` (optional): Number of days to analyze (default: 30)
- **Response**: `AnalyticsSummary`

#### GET /api/export/pdf
- **Purpose**: Generate and download PDF report
- **Query Params**: `days` (optional): Number of days to include (default: 30)
- **Response**: PDF file download

## Data Models

### MoodEntry
```python
{
    "id": str,
    "date": str,  # YYYY-MM-DD format
    "mood_id": str,  # ecstatic, joyful, happy, etc.
    "mood_value": int,  # 0-10 scale
    "notes": str,  # optional
    "created_at": datetime,
    "updated_at": datetime
}
```

### MoodEntryCreate
```python
{
    "date": str,  # YYYY-MM-DD format
    "mood_id": str,  # ecstatic, joyful, happy, etc.
    "notes": str  # optional
}
```

### AnalyticsSummary
```python
{
    "average_mood": float,
    "trend": float,  # positive/negative change
    "total_entries": int,
    "completion_rate": float,  # percentage
    "most_common_mood": str,
    "mood_distribution": Dict[str, int]
}
```

## Mock Data to Replace

### Current Mock Functions in `mock.js`:
- `mockMoodEntries` - Replace with API calls to GET /api/mood-entries
- `addMoodEntry()` - Replace with POST/PUT /api/mood-entries
- `getMoodEntries()` - Replace with GET /api/mood-entries
- `getMoodEntryByDate()` - Replace with GET /api/mood-entries/{date}
- `exportMoodData()` - Replace with GET /api/export/pdf

### Mood Reference Data:
- Keep `moods` array in frontend as reference data (no API needed)
- Backend will validate mood_id against this list

## Backend Implementation Plan

### 1. Database Models
- Create `MoodEntry` model with MongoDB schema
- Add validation for mood_id and date formats
- Ensure unique constraint on date (one entry per day)

### 2. API Endpoints
- Implement all CRUD operations
- Add proper error handling and validation
- Include analytics calculations
- Implement PDF generation for export

### 3. Data Migration
- No migration needed (new app)
- Seed with some sample data for testing

## Frontend Integration Changes

### Files to Update:
1. **MoodEntry.jsx**:
   - Replace `addMoodEntry()` with API call
   - Replace `getMoodEntryByDate()` with API call
   - Add proper error handling with toast notifications

2. **CalendarView.jsx**:
   - Replace `getMoodEntries()` with API call
   - Update to handle loading states

3. **GraphView.jsx**:
   - Replace `getMoodEntries()` with API call
   - Add analytics API call for summary data
   - Update to handle loading states

4. **Layout.jsx**:
   - Replace `exportMoodData()` with API call to PDF endpoint

### New API Service File:
- Create `src/services/api.js` for centralized API calls
- Handle authentication (if needed later)
- Centralized error handling

## Error Handling Strategy
- Backend: Return appropriate HTTP status codes with error messages
- Frontend: Show user-friendly error messages via toast notifications
- Handle network errors gracefully with retry options

## Testing Strategy
- Backend: Test CRUD operations with sample data
- Frontend: Verify all mock data is replaced and functionality works
- Integration: Test full user flow from mood entry to analytics

## Future Enhancements (Not in MVP)
- User authentication and multi-user support
- Data backup/restore
- Advanced analytics and insights
- Mood pattern recognition
- Reminder notifications