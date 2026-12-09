const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn("MONGO_URI is not configured. API data routes will return a setup message.");
    return false;
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  return true;
};

module.exports = connectDB;
