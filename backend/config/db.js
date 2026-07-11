const mongoose = require('mongoose');

let gfsBucket = null;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Initialize GridFS Bucket
    gfsBucket = new mongoose.mongo.GridFSBucket(conn.connection.db, {
      bucketName: 'documents'
    });
    console.log('GridFS Bucket initialized');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const getGridFSBucket = () => {
  if (!gfsBucket) {
    throw new Error('GridFS Bucket has not been initialized yet');
  }
  return gfsBucket;
};

module.exports = { connectDB, getGridFSBucket };
