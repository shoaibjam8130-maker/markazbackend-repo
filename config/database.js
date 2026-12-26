import mongoose from "mongoose";

const dbConnect = async () => {
  // Ensure MONGO_URI exists
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env");
    process.exit(1);
  }

  try {
    // Connect to MongoDB (no deprecated options needed)
    await mongoose.connect(process.env.MONGO_URI);

    // Older Users schemas had unique phone and employeeId indexes, but public
    // signup does not collect either field. MongoDB treats missing values as
    // null in a non-sparse unique index, which rejects later signups. Remove
    // only these obsolete single-field indexes; preserve email and all others.
    const usersCollection = mongoose.connection.collection("users");
    const [usersCollectionExists] = await mongoose.connection.db
      .listCollections({ name: "users" }, { nameOnly: true })
      .toArray();
    if (usersCollectionExists) {
      const indexes = await usersCollection.indexes();
      const obsoleteIndexes = indexes.filter(
        (index) =>
          index.unique &&
          Object.keys(index.key || {}).length === 1 &&
          ["phone", "employeeId"].some((field) => index.key[field] === 1)
      );
      for (const obsoleteIndex of obsoleteIndexes) {
        await usersCollection.dropIndex(obsoleteIndex.name);
        console.log(`Removed obsolete unique ${Object.keys(obsoleteIndex.key)[0]} index from users collection`);
      }
    }
    console.log("✅ MongoDB connected successfully");

    // Optional: log connection events
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });
    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB disconnected");
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1); // Exit the process if DB connection fails
  }
};

export default dbConnect;
