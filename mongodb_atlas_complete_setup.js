const { MongoClient } = require('mongodb');

// MongoDB Atlas connection details
const connectionString = "mongodb+srv://raj08harsh:harsh123@cluster0.ubdbeya.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const databaseName = "MoodTrackerApp";
const collectionName = "moods";

// Sample mood data with all required fields
const sampleMoodData = [
  {
    userId: "user_001",
    date: "2025-08-14",
    mood: "happy",
    notes: "Had a great day at work! Completed all my tasks and received positive feedback."
  },
  {
    userId: "user_001", 
    date: "2025-08-13",
    mood: "excited",
    notes: "Looking forward to the weekend plans with friends."
  },
  {
    userId: "user_001",
    date: "2025-08-12", 
    mood: "calm",
    notes: "Enjoyed a peaceful morning meditation and yoga session."
  },
  {
    userId: "user_002",
    date: "2025-08-14",
    mood: "anxious",
    notes: "Big presentation tomorrow, feeling nervous but prepared."
  },
  {
    userId: "user_002",
    date: "2025-08-13",
    mood: "content",
    notes: "Spent quality time with family, watched a movie together."
  },
  {
    userId: "user_002",
    date: "2025-08-12",
    mood: "energetic",
    notes: "Great workout session this morning, feeling strong!"
  },
  {
    userId: "user_003",
    date: "2025-08-14",
    mood: "tired",
    notes: "Long day at work, multiple meetings and deadlines."
  },
  {
    userId: "user_003",
    date: "2025-08-13",
    mood: "grateful",
    notes: "Thankful for good health, supportive friends and family."
  },
  {
    userId: "user_003",
    date: "2025-08-12",
    mood: "frustrated",
    notes: "Technical issues delayed my project, but learned from troubleshooting."
  },
  {
    userId: "user_001",
    date: "2025-08-11",
    mood: "joyful",
    notes: "Received wonderful news from family, celebrating small wins!"
  },
  {
    userId: "user_002",
    date: "2025-08-11",
    mood: "peaceful",
    notes: "Beautiful sunset walk in the park, feeling connected to nature."
  },
  {
    userId: "user_003",
    date: "2025-08-11",
    mood: "optimistic",
    notes: "Started reading a new book, feeling inspired and motivated."
  }
];

async function testConnection() {
  console.log("🔍 Testing MongoDB Atlas connection...");
  
  const client = new MongoClient(connectionString, {
    serverSelectionTimeoutMS: 10000, // 10 seconds timeout
  });

  try {
    await client.connect();
    console.log("✅ Connection test successful!");
    
    // Test database access
    const admin = client.db("admin");
    const result = await admin.command({ ping: 1 });
    console.log("🏓 Ping successful:", result);
    
    return true;
  } catch (error) {
    console.log("❌ Connection test failed:", error.message);
    return false;
  } finally {
    await client.close();
  }
}

async function setupMongoDB() {
  const client = new MongoClient(connectionString);

  try {
    console.log("🔗 Connecting to MongoDB Atlas...");
    console.log(`📍 Target Database: ${databaseName}`);
    console.log(`📋 Target Collection: ${collectionName}`);
    
    // Connect with timeout
    await client.connect();
    console.log("✅ Successfully connected to MongoDB Atlas!");

    // Get database reference
    const database = client.db(databaseName);
    console.log(`📊 Database '${databaseName}' ready.`);

    // Get collection reference
    const collection = database.collection(collectionName);
    console.log(`📝 Collection '${collectionName}' ready.`);

    // Check existing data
    const existingCount = await collection.countDocuments();
    console.log(`📈 Found ${existingCount} existing documents.`);
    
    if (existingCount > 0) {
      console.log("🧹 Clearing existing data for fresh setup...");
      const deleteResult = await collection.deleteMany({});
      console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing documents.`);
    }

    // Insert sample data
    console.log("📥 Inserting sample mood data...");
    console.log(`📊 Preparing to insert ${sampleMoodData.length} documents...`);
    
    const insertResult = await collection.insertMany(sampleMoodData);
    console.log(`✨ Insert operation completed!`);

    // Verify insertion
    const finalCount = await collection.countDocuments();
    console.log(`📊 Final document count: ${finalCount}`);

    // Print success message
    console.log(`\n🎉 SUCCESS! Inserted ${insertResult.insertedCount} mood documents into the database.`);

    // Show statistics
    console.log(`\n📈 Database Statistics:`);
    console.log(`   • Database: ${databaseName}`);
    console.log(`   • Collection: ${collectionName}`);
    console.log(`   • Total Documents: ${finalCount}`);
    console.log(`   • Insert IDs: ${Object.keys(insertResult.insertedIds).length}`);

    // Display sample data
    console.log(`\n📋 Sample of inserted documents:`);
    const sampleDocs = await collection.find({}).limit(5).toArray();
    sampleDocs.forEach((doc, index) => {
      console.log(`   ${index + 1}. User: ${doc.userId} | Date: ${doc.date} | Mood: ${doc.mood}`);
      console.log(`      Notes: ${doc.notes.substring(0, 50)}${doc.notes.length > 50 ? '...' : ''}`);
    });

    // Create indexes for performance
    console.log(`\n🚀 Creating database indexes...`);
    await collection.createIndex({ userId: 1 });
    await collection.createIndex({ date: -1 });
    await collection.createIndex({ userId: 1, date: -1 });
    await collection.createIndex({ mood: 1 });
    console.log("✅ Indexes created successfully!");

    // Final verification
    const users = await collection.distinct("userId");
    const dateRange = await collection.aggregate([
      { $group: { 
          _id: null, 
          minDate: { $min: "$date" }, 
          maxDate: { $max: "$date" } 
        }}
    ]).toArray();

    console.log(`\n🎯 Setup Summary:`);
    console.log(`   • Total Users: ${users.length}`);
    console.log(`   • Date Range: ${dateRange[0]?.minDate} to ${dateRange[0]?.maxDate}`);
    console.log(`   • Unique Moods: ${await collection.distinct("mood").then(moods => moods.length)}`);
    console.log(`   • Connection String: ${connectionString.replace(/\/\/.*@/, '//***:***@')}`);

    return true;

  } catch (error) {
    console.error("❌ Error setting up MongoDB:", error.message);
    
    // Detailed error handling
    if (error.message.includes('authentication') || error.message.includes('Authentication')) {
      console.error("🔐 Authentication Error:");
      console.error("   • Check username: raj08harsh");
      console.error("   • Check password: harsh123");
      console.error("   • Verify database user permissions");
    } else if (error.message.includes('timeout') || error.message.includes('TIMEOUT')) {
      console.error("⏰ Connection Timeout:");
      console.error("   • Check internet connectivity");
      console.error("   • Verify MongoDB Atlas cluster is running");
      console.error("   • Check IP whitelist in Atlas Network Access");
    } else if (error.message.includes('network') || error.message.includes('NETWORK')) {
      console.error("🌐 Network Error:");
      console.error("   • Ensure MongoDB Atlas cluster is accessible");  
      console.error("   • Check firewall settings");
      console.error("   • Verify cluster endpoint: cluster0.ubdbeya.mongodb.net");
    }
    
    return false;
  } finally {
    await client.close();
    console.log("🔚 MongoDB connection closed.");
  }
}

// Alternative setup instructions
function printAlternativeSetup() {
  console.log(`\n📝 Alternative Setup Methods:`);
  console.log(`\n1️⃣  MongoDB Compass (GUI):`);
  console.log(`   • Download: https://www.mongodb.com/products/compass`);
  console.log(`   • Connection: ${connectionString}`);
  
  console.log(`\n2️⃣  MongoDB Shell (mongosh):`);
  console.log(`   • Install: npm install -g mongosh`);
  console.log(`   • Connect: mongosh "${connectionString}"`);
  console.log(`   • Then run: use MoodTrackerApp`);
  
  console.log(`\n3️⃣  Manual Insert via Shell:`);
  console.log(`   db.moods.insertMany(${JSON.stringify(sampleMoodData.slice(0, 2), null, 2)})`);
  
  console.log(`\n4️⃣  MongoDB Atlas Web Interface:`);
  console.log(`   • Visit: https://cloud.mongodb.com`);
  console.log(`   • Navigate to your cluster > Collections`);
  console.log(`   • Create database: MoodTrackerApp`);
  console.log(`   • Create collection: moods`);
}

// Main execution
async function main() {
  console.log("🚀 MongoDB Atlas Setup for MoodTracker App");
  console.log("=" .repeat(50));
  
  // Test connection first
  const connectionOk = await testConnection();
  
  if (connectionOk) {
    // Proceed with full setup
    const setupSuccess = await setupMongoDB();
    
    if (setupSuccess) {
      console.log("\n🌟 MongoDB Atlas setup completed successfully!");
      console.log("🔗 Your database is ready to use with the MoodTracker app.");
    } else {
      console.log("\n❌ Setup failed. Please try alternative methods.");
      printAlternativeSetup();
    }
  } else {
    console.log("\n⚠️  Connection test failed. Showing alternative setup methods:");
    printAlternativeSetup();
  }
}

// Run the main function
main().catch(console.error);