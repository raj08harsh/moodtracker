const { MongoClient } = require('mongodb');

// MongoDB Atlas connection string
const uri = "mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/MoodTrackerApp?retryWrites=true&w=majority";

// Sample mood data
const sampleMoodData = [
  {
    userId: "user123",
    date: "2025-08-14",
    mood: "happy",
    notes: "Had a great day at work! Completed all my tasks."
  },
  {
    userId: "user123", 
    date: "2025-08-13",
    mood: "excited",
    notes: "Looking forward to the weekend plans."
  },
  {
    userId: "user123",
    date: "2025-08-12", 
    mood: "calm",
    notes: "Enjoyed a peaceful morning meditation."
  },
  {
    userId: "user456",
    date: "2025-08-14",
    mood: "anxious",
    notes: "Big presentation tomorrow, feeling nervous."
  },
  {
    userId: "user456",
    date: "2025-08-13",
    mood: "content",
    notes: "Spent quality time with family."
  },
  {
    userId: "user789",
    date: "2025-08-14",
    mood: "energetic", 
    notes: "Great workout session this morning!"
  },
  {
    userId: "user789",
    date: "2025-08-13",
    mood: "tired",
    notes: "Long day at work, need rest."
  },
  {
    userId: "user789",
    date: "2025-08-12",
    mood: "grateful",
    notes: "Thankful for good friends and health."
  },
  {
    userId: "user123",
    date: "2025-08-11",
    mood: "frustrated",
    notes: "Technical issues delayed my project."
  },
  {
    userId: "user456",
    date: "2025-08-11", 
    mood: "joyful",
    notes: "Received good news from family!"
  }
];

async function setupMongoDB() {
  let client;

  try {
    console.log("🔗 Connecting to MongoDB Atlas...");
    
    // Create client with minimal options
    client = new MongoClient(uri);
    
    // Connect to MongoDB Atlas
    await client.connect();
    console.log("✅ Successfully connected to MongoDB Atlas!");

    // Get reference to database
    const database = client.db("MoodTrackerApp");
    console.log("📊 Database 'MoodTrackerApp' is ready.");

    // Get reference to collection
    const collection = database.collection("moods");
    console.log("📝 Collection 'moods' is ready.");

    // Clear existing data if any
    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Found ${existingCount} existing documents. Clearing for fresh start...`);
      await collection.deleteMany({});
    }

    // Insert sample mood data
    console.log("📥 Inserting sample mood data...");
    const result = await collection.insertMany(sampleMoodData);
    
    // Success message
    console.log(`\n🎉 SUCCESS! Inserted ${result.insertedCount} mood documents into the database.`);
    
    // Show sample data
    console.log("\n📋 Sample of inserted data:");
    const samples = await collection.find({}).limit(3).toArray();
    samples.forEach((doc, index) => {
      console.log(`   ${index + 1}. User: ${doc.userId}, Date: ${doc.date}, Mood: ${doc.mood}`);
    });

    console.log(`\n🎯 Setup completed successfully!`);
    console.log(`   - Database: MoodTrackerApp`);
    console.log(`   - Collection: moods`);
    console.log(`   - Documents inserted: ${result.insertedCount}`);

  } catch (error) {
    console.error("❌ Error setting up MongoDB:", error.message);
    
    if (error.message.includes('authentication')) {
      console.error("🔐 Please verify your MongoDB Atlas credentials are correct.");
    } else if (error.message.includes('network') || error.message.includes('timeout')) {
      console.error("🌐 Network connectivity issue. Please check:");
      console.error("   - Internet connection");
      console.error("   - MongoDB Atlas IP whitelist settings");
      console.error("   - Firewall configuration");
    } else if (error.message.includes('SSL') || error.message.includes('TLS')) {
      console.error("🔒 SSL/TLS connection issue. This might be due to:");
      console.error("   - Environment SSL configuration");
      console.error("   - MongoDB Atlas cluster settings");
    }
    
    return false;
  } finally {
    if (client) {
      await client.close();
      console.log("🔚 MongoDB connection closed.");
    }
  }
  
  return true;
}

// Alternative: Create a curl command for manual testing
function printCurlAlternative() {
  console.log("\n🔄 Alternative: You can also test the connection using MongoDB Compass:");
  console.log("   1. Download MongoDB Compass: https://www.mongodb.com/products/compass");
  console.log("   2. Use this connection string:");
  console.log(`   mongodb+srv://raj08harsh:***@cluster0.ubdbeya.mongodb.net/MoodTrackerApp`);
  console.log("\n💡 Or use the MongoDB shell (mongosh):");
  console.log(`   mongosh "${uri}"`);
}

// Run the setup
console.log("🚀 Starting MongoDB Atlas setup for MoodTracker App...\n");
setupMongoDB().then((success) => {
  if (!success) {
    printCurlAlternative();
  }
}).catch(console.error);