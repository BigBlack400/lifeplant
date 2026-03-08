const mongoose = require('mongoose');

const connectDB = async () => {
  // If using memory store for demo, skip MongoDB connection
  if (process.env.USE_MEMORY_STORE === 'true') {
    console.log('Using in-memory data store (MongoDB connection skipped)');
    return;
  }
  
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
