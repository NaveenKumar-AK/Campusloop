const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas (or local MongoDB fallback)
 * Logs clear status indications for debugging connection issues.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      console.error('❌ DATABASE CONNECTION ERROR: MONGODB_URI environment variable is missing!');
      console.error('👉 Please check your server/.env file.');
      process.exit(1);
    }

    const conn = await mongoose.connect(mongoUri, {
      // Modern mongoose settings
    });

    const isAtlas = mongoUri.includes('mongodb+srv') || mongoUri.includes('mongodb.net');
    const hostType = isAtlas ? 'MongoDB Atlas Cloud' : 'Local MongoDB Instance';

    console.log(`==================================================`);
    console.log(`✅ DATABASE CONNECTED SUCCESSFULLY!`);
    console.log(`📌 Type: ${hostType}`);
    console.log(`📌 Host: ${conn.connection.host}`);
    console.log(`📌 Database Name: ${conn.connection.name}`);
    console.log(`==================================================`);

  } catch (error) {
    console.error(`==================================================`);
    console.error(`❌ MONGO DB CONNECTION FAILED!`);
    console.error(`Error details: ${error.message}`);
    
    if (error.message.includes('bad auth') || error.message.includes('Authentication failed')) {
      console.error('👉 Troubleshooting: Verify database username and password in MONGODB_URI.');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('querySrv')) {
      console.error('👉 Troubleshooting: Network DNS issue or invalid Atlas cluster URL.');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.error('👉 Troubleshooting: Database server refused connection. Ensure MongoDB service is running.');
    }
    console.error(`==================================================`);
    
    // Do not terminate process in dev mode if fallback is desired, but log error
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
