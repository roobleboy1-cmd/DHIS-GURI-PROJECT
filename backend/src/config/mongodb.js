import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Safely skips connection if MONGODB_URI is not yet configured so existing
 * PostgreSQL endpoints can continue operating during the migration phase.
 */
export const connectMongoDB = async () => {
  if (!env.MONGODB_URI || env.MONGODB_URI.includes('<db_password>') || env.MONGODB_URI.includes('<password>')) {
    console.warn('[MongoDB Atlas] MONGODB_URI is not configured with a real password in backend/.env. Skipping MongoDB connection.');
    return null;
  }

  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.MONGODB_URI, {
      dbName: 'buildexa',
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = true;
    console.log(`[MongoDB Atlas] Connected to database: ${conn.connection.name}`);
    return conn.connection;
  } catch (err) {
    isConnected = false;
    console.error('[MongoDB Atlas] Connection error:', err.message);
    throw err;
  }
};

/**
 * Report MongoDB Atlas connection health for /api/health.
 */
export const checkMongoHealth = async () => {
  if (!env.MONGODB_URI || env.MONGODB_URI.includes('<db_password>') || env.MONGODB_URI.includes('<password>')) {
    return {
      configured: false,
      connected: false,
      status: env.MONGODB_URI ? 'awaiting_credentials' : 'not_configured',
    };
  }

  const readyState = mongoose.connection.readyState;
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  if (readyState === 1) {
    try {
      await mongoose.connection.db.admin().ping();
      return {
        configured: true,
        connected: true,
        status: 'connected',
        database: mongoose.connection.name,
      };
    } catch (err) {
      return {
        configured: true,
        connected: false,
        status: 'error',
        error: err.message,
      };
    }
  }

  return {
    configured: true,
    connected: false,
    status: stateMap[readyState] || 'disconnected',
  };
};

export default {
  connectMongoDB,
  checkMongoHealth,
};
