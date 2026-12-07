import app from '../server/app.js';
import { connectDB } from '../server/config/db.js';
import Company from '../server/models/Company.js';
import { seedCuratedDatabase } from '../server/seed/seed.js';

let seededOnce = false;

export default async function handler(req, res) {
  try {
    await connectDB();
    if (!seededOnce) {
      const count = await Company.countDocuments({ isUserAdded: false });
      if (count === 0) {
        await seedCuratedDatabase();
      }
      seededOnce = true;
    }
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Handler Error]', err);
    return res.status(500).json({
      error: err?.message || 'Server initialization failed.',
    });
  }
}
