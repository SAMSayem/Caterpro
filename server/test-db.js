import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE || "caterpro";

if (!uri) {
  console.error("MONGODB_URI is missing.");
  process.exit(1);
}

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
});

try {
  await client.connect();

  const db = client.db(databaseName);
  await db.command({ ping: 1 });

  console.log("SUCCESS: MongoDB connection established!");
  console.log("Database:", databaseName);
  console.log("Ping successful!");
} catch (error) {
  console.error("MongoDB connection failed:");
  console.error(error.name);
  console.error(error.message);
} finally {
  await client.close();
}
