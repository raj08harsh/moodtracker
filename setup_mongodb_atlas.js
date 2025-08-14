const { MongoClient } = require('mongodb');

// MongoDB Atlas connection string
const uri = "mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Database and collection names
const databaseName = "MoodTrackerApp";
const collectionName = "moods";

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
  // MongoDB client options for Atlas connection
  const client = new MongoClient(uri, {
    ssl: true,
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
    tls: true,
    tlsAllowInvalidCertificates: false,
    tlsAllowInvalidHostnames: false
  });

  try {
    console.log("🔗 Connecting to MongoDB Atlas...");
    
    // Connect to MongoDB Atlas
    await client.connect();
    console.log("✅ Successfully connected to MongoDB Atlas!");

    // Get reference to database (creates it if it doesn't exist)
    const database = client.db(databaseName);
    console.log(`📊 Database '${databaseName}' is ready.`);

    // Get reference to collection (creates it if it doesn't exist)
    const collection = database.collection(collectionName);
    console.log(`📝 Collection '${collectionName}' is ready.`);

    // Check if collection already has data
    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Collection already contains ${existingCount} documents.`);
      console.log("🧹 Clearing existing data for fresh start...");
      await collection.deleteMany({});
    }

    // Insert sample mood data
    console.log("📥 Inserting sample mood data...");
    const result = await collection.insertMany(sampleMoodData);
    
    // Print success message with count
    console.log(`🎉 SUCCESS! Inserted ${result.insertedCount} mood documents into the database.`);
    
    // Display some statistics
    const stats = await database.stats();
    console.log(`\n📈 Database Statistics:`);
    console.log(`   - Database Name: ${stats.db}`);
    console.log(`   - Collections: ${stats.collections}`);
    console.log(`   - Documents: ${stats.objects}`);
    console.log(`   - Data Size: ${(stats.dataSize / 1024).toFixed(2)} KB`);

    // Show sample of inserted data
    console.log(`\n📋 Sample of inserted data:`);
    const sampleDocs = await collection.find({}).limit(3).toArray();
    sampleDocs.forEach((doc, index) => {
      console.log(`   ${index + 1}. User: ${doc.userId}, Date: ${doc.date}, Mood: ${doc.mood}`);
    });

    // Create useful indexes for better performance
    console.log(`\n📊 Creating database indexes for better performance...`);
    await collection.createIndex({ userId: 1 });
    await collection.createIndex({ date: -1 });
    await collection.createIndex({ userId: 1, date: -1 });
    console.log("✅ Indexes created successfully!");

    console.log(`\n🎯 Setup Complete! Your MongoDB Atlas database is ready to use.`);
    console.log(`   - Database: ${databaseName}`);
    console.log(`   - Collection: ${collectionName}`);
    console.log(`   - Total Documents: ${result.insertedCount}`);
    console.log(`   - Connection String: ${uri.replace(/\/\/.*@/, '//***:***@')}`); // Hide credentials in log

  } catch (error) {
    console.error("❌ Error setting up MongoDB:", error.message);
    
    if (error.message.includes('authentication failed')) {
      console.error("🔐 Authentication failed. Please check your MongoDB Atlas credentials.");
    } else if (error.message.includes('network')) {
      console.error("🌐 Network error. Please check your internet connection and MongoDB Atlas network access.");
    }
    
    process.exit(1);
  } finally {
    // Close the connection
    await client.close();
    console.log("🔚 MongoDB connection closed.");
  }
}

// Run the setup function
console.log("🚀 Starting MongoDB Atlas setup for MoodTracker App...\n");
setupMongoDB().catch(console.error);