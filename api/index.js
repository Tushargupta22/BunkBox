import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';
import { bootstrapOwner } from '../backend/src/utils/bootstrapOwner.js';
import Food from '../backend/src/models/Food.js';
import { seedDatabase } from '../backend/src/scripts/seed.js';

let isConnected = false;

export default async function handler(req, res) {
  try {
    if (!isConnected) {
      await connectDB();
      await bootstrapOwner();
      const foodCount = await Food.countDocuments();
      if (foodCount === 0) {
        await seedDatabase();
      }
      isConnected = true;
    }
    return app(req, res);
  } catch (error) {
    console.error('[Vercel API Handler] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error'
    });
  }
}
