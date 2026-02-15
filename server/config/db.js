const mongoose = require('mongoose');
const { backendLogger } = require('./logger');

const connectDB = async () => {
    const context = 'db.connectDB';
    // Use a local fallback if MONGO_URI is not set
    const DATABASE_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/code-showcase';

    try {
        const conn = await mongoose.connect(DATABASE_URI);
        backendLogger.info(`MongoDB Connected: ${conn.connection.host}`, { context });
    } catch (error) {
        backendLogger.error(`Error connecting to MongoDB: ${error.message}`, { context, details: { stack: error.stack } });
        process.exit(1);
    }
};

module.exports = connectDB;
