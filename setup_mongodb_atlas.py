#!/usr/bin/env python3
"""
MongoDB Atlas Setup Script for MoodTracker App
Creates database, collection, and inserts sample mood data.
"""

import pymongo
from pymongo import MongoClient
import json
from datetime import datetime
import ssl

# MongoDB Atlas connection string
CONNECTION_STRING = "mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
DATABASE_NAME = "MoodTrackerApp"
COLLECTION_NAME = "moods"

# Sample mood data
SAMPLE_MOOD_DATA = [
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

def test_connection():
    """Test MongoDB Atlas connection"""
    print("🔍 Testing MongoDB Atlas connection...")
    
    try:
        client = MongoClient(CONNECTION_STRING, serverSelectionTimeoutMS=10000)
        # Test connection
        client.admin.command('ping')
        print("✅ Connection test successful!")
        client.close()
        return True
    except Exception as e:
        print(f"❌ Connection test failed: {str(e)}")
        return False

def setup_mongodb():
    """Main setup function"""
    try:
        print("🔗 Connecting to MongoDB Atlas...")
        print(f"📍 Target Database: {DATABASE_NAME}")
        print(f"📋 Target Collection: {COLLECTION_NAME}")
        
        # Create client
        client = MongoClient(CONNECTION_STRING)
        
        # Get database
        database = client[DATABASE_NAME]
        print(f"📊 Database '{DATABASE_NAME}' ready.")
        
        # Get collection
        collection = database[COLLECTION_NAME]
        print(f"📝 Collection '{COLLECTION_NAME}' ready.")
        
        # Check existing documents
        existing_count = collection.count_documents({})
        print(f"📈 Found {existing_count} existing documents.")
        
        if existing_count > 0:
            print("🧹 Clearing existing data for fresh setup...")
            delete_result = collection.delete_many({})
            print(f"🗑️  Deleted {delete_result.deleted_count} existing documents.")
        
        # Insert sample data
        print("📥 Inserting sample mood data...")
        print(f"📊 Preparing to insert {len(SAMPLE_MOOD_DATA)} documents...")
        
        insert_result = collection.insert_many(SAMPLE_MOOD_DATA)
        print("✨ Insert operation completed!")
        
        # Verify insertion
        final_count = collection.count_documents({})
        print(f"📊 Final document count: {final_count}")
        
        # Success message
        print(f"\n🎉 SUCCESS! Inserted {len(insert_result.inserted_ids)} mood documents into the database.")
        
        # Show statistics
        print(f"\n📈 Database Statistics:")
        print(f"   • Database: {DATABASE_NAME}")
        print(f"   • Collection: {COLLECTION_NAME}")
        print(f"   • Total Documents: {final_count}")
        print(f"   • Inserted IDs: {len(insert_result.inserted_ids)}")
        
        # Display sample data
        print(f"\n📋 Sample of inserted documents:")
        sample_docs = list(collection.find({}).limit(5))
        for i, doc in enumerate(sample_docs, 1):
            notes_preview = doc['notes'][:50] + "..." if len(doc['notes']) > 50 else doc['notes']
            print(f"   {i}. User: {doc['userId']} | Date: {doc['date']} | Mood: {doc['mood']}")
            print(f"      Notes: {notes_preview}")
        
        # Create indexes
        print(f"\n🚀 Creating database indexes...")
        collection.create_index("userId")
        collection.create_index([("date", -1)])
        collection.create_index([("userId", 1), ("date", -1)])
        collection.create_index("mood")
        print("✅ Indexes created successfully!")
        
        # Final summary
        users = collection.distinct("userId")
        mood_types = collection.distinct("mood")
        
        print(f"\n🎯 Setup Summary:")
        print(f"   • Total Users: {len(users)}")
        print(f"   • Unique Moods: {len(mood_types)}")
        print(f"   • Mood Types: {', '.join(mood_types)}")
        
        # Close connection
        client.close()
        print("🔚 MongoDB connection closed.")
        
        return True
        
    except Exception as e:
        print(f"❌ Error setting up MongoDB: {str(e)}")
        
        # Error handling
        error_msg = str(e).lower()
        if 'authentication' in error_msg:
            print("🔐 Authentication Error:")
            print("   • Check username and password")
            print("   • Verify database user permissions")
        elif 'timeout' in error_msg:
            print("⏰ Connection Timeout:")
            print("   • Check internet connectivity")
            print("   • Verify MongoDB Atlas cluster is running")
            print("   • Check IP whitelist in Atlas Network Access")
        elif 'network' in error_msg or 'dns' in error_msg:
            print("🌐 Network Error:")
            print("   • Ensure MongoDB Atlas cluster is accessible")
            print("   • Check firewall settings")
        
        return False

def print_alternative_methods():
    """Print alternative setup methods"""
    print(f"\n📝 Alternative Setup Methods:")
    print(f"\n1️⃣  MongoDB Compass (GUI):")
    print(f"   • Download from: https://www.mongodb.com/products/compass")
    print(f"   • Connection string: {CONNECTION_STRING}")
    
    print(f"\n2️⃣  MongoDB Atlas Web Interface:")
    print(f"   • Visit: https://cloud.mongodb.com")
    print(f"   • Navigate to Cluster > Collections")
    print(f"   • Create database: {DATABASE_NAME}")
    print(f"   • Create collection: {COLLECTION_NAME}")
    print(f"   • Insert documents manually")
    
    print(f"\n3️⃣  Sample Document Structure:")
    sample_doc = SAMPLE_MOOD_DATA[0]
    print(f"   {json.dumps(sample_doc, indent=4)}")
    
    print(f"\n4️⃣  Manual MongoDB Shell Commands:")
    print(f"   use {DATABASE_NAME}")
    print(f"   db.{COLLECTION_NAME}.insertMany({json.dumps(SAMPLE_MOOD_DATA[:2], indent=2)})")

def main():
    """Main execution function"""
    print("🚀 MongoDB Atlas Setup for MoodTracker App")
    print("=" * 50)
    
    # Test connection first
    connection_ok = test_connection()
    
    if connection_ok:
        # Proceed with setup
        setup_success = setup_mongodb()
        
        if setup_success:
            print("\n🌟 MongoDB Atlas setup completed successfully!")
            print("🔗 Your database is ready to use with the MoodTracker app.")
        else:
            print("\n❌ Setup failed. Please try alternative methods.")
            print_alternative_methods()
    else:
        print("\n⚠️  Connection test failed. Showing alternative setup methods:")
        print_alternative_methods()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⏹️  Setup interrupted by user.")
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
        print_alternative_methods()