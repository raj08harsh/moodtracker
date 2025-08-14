from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime

# Import our models and database
from models import MoodEntry, MoodEntryCreate, AnalyticsSummary, ErrorResponse
from database import initialize_database

# Global database instance
mood_db = None

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="MoodTracker API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Health check endpoints (keeping existing ones)
@api_router.get("/")
async def root():
    return {"message": "MoodTracker API is running"}

# Mood Entries CRUD Endpoints

@api_router.post("/mood-entries", response_model=MoodEntry)
async def create_mood_entry(entry: MoodEntryCreate):
    """Create or update a mood entry"""
    try:
        mood_entry = await mood_db.create_mood_entry(entry)
        return mood_entry
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logging.error(f"Error creating mood entry: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@api_router.get("/mood-entries", response_model=List[MoodEntry])
async def get_mood_entries(
    limit: int = Query(100, ge=1, le=1000),
    start_date: Optional[str] = Query(None, regex=r'^\d{4}-\d{2}-\d{2}$'),
    end_date: Optional[str] = Query(None, regex=r'^\d{4}-\d{2}-\d{2}$')
):
    """Get mood entries with optional filtering"""
    try:
        entries = await mood_db.get_mood_entries(limit, start_date, end_date)
        return entries
    except Exception as e:
        logging.error(f"Error getting mood entries: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@api_router.get("/mood-entries/{date}", response_model=Optional[MoodEntry])
async def get_mood_entry_by_date(date: str):
    """Get mood entry for a specific date"""
    # Validate date format
    try:
        datetime.strptime(date, '%Y-%m-%d')
    except ValueError:
        raise HTTPException(status_code=400, detail="Date must be in YYYY-MM-DD format")
    
    try:
        entry = await mood_db.get_mood_entry_by_date(date)
        return entry
    except Exception as e:
        logging.error(f"Error getting mood entry by date: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@api_router.put("/mood-entries/{date}", response_model=MoodEntry)
async def update_mood_entry(date: str, entry: MoodEntryCreate):
    """Update mood entry for a specific date"""
    # Ensure the date in URL matches the date in body
    entry.date = date
    
    try:
        mood_entry = await mood_db.create_mood_entry(entry)
        return mood_entry
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logging.error(f"Error updating mood entry: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@api_router.delete("/mood-entries/{date}")
async def delete_mood_entry(date: str):
    """Delete mood entry for a specific date"""
    # Validate date format
    try:
        datetime.strptime(date, '%Y-%m-%d')
    except ValueError:
        raise HTTPException(status_code=400, detail="Date must be in YYYY-MM-DD format")
    
    try:
        deleted = await mood_db.delete_mood_entry(date)
        if not deleted:
            raise HTTPException(status_code=404, detail="Mood entry not found")
        return {"message": "Deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting mood entry: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

# Analytics Endpoints

@api_router.get("/analytics/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(days: int = Query(30, ge=1, le=365)):
    """Get mood analytics summary"""
    try:
        summary = await mood_db.get_analytics_summary(days)
        return summary
    except Exception as e:
        logging.error(f"Error getting analytics summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

# Export Endpoints (PDF generation will be implemented later)

@api_router.get("/export/pdf")
async def export_mood_data_pdf(days: int = Query(30, ge=1, le=365)):
    """Export mood data as PDF (placeholder for now)"""
    try:
        # For now, return JSON data
        # TODO: Implement actual PDF generation
        entries = await mood_db.get_mood_entries(limit=days)
        summary = await mood_db.get_analytics_summary(days)
        
        export_data = {
            "export_date": datetime.now().isoformat(),
            "period_days": days,
            "summary": summary.dict(),
            "entries": [entry.dict() for entry in entries]
        }
        
        # Return as JSON for now (will be replaced with PDF)
        import json
        json_str = json.dumps(export_data, indent=2, default=str)
        
        return StreamingResponse(
            iter([json_str]),
            media_type='application/json',
            headers={"Content-Disposition": f"attachment; filename=mood-export-{datetime.now().strftime('%Y-%m-%d')}.json"}
        )
    except Exception as e:
        logging.error(f"Error exporting mood data: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    global mood_db
    mood_db = initialize_database()
    logger.info("MoodTracker API starting up...")

@app.on_event("shutdown")
async def shutdown_event():
    await mood_db.close()
    client.close()
    logger.info("MoodTracker API shutting down...")