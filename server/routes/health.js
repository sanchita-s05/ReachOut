import { Router } from 'express';
import { getDbStatus } from '../config/db.js';
import Company from '../models/Company.js';
import Founder from '../models/Founder.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const dbStatus = getDbStatus();
    const [companiesCount, foundersCount] = await Promise.all([
      Company.countDocuments({ isUserAdded: false }),
      Founder.countDocuments({ isUserAdded: false }),
    ]);

    res.json({
      status: 'ok',
      service: 'reachout-api',
      database: dbStatus,
      demoSafetyMode: true,
      curatedCounts: {
        companies: companiesCount,
        founders: foundersCount,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
