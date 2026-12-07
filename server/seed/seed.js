import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import Company from '../models/Company.js';
import Founder from '../models/Founder.js';
import { SEED_COMPANIES } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export async function seedCuratedDatabase() {
  let companyUpserts = 0;
  let founderUpserts = 0;

  for (const item of SEED_COMPANIES) {
    const { founders = [], ...companyFields } = item;
    const companyDoc = await Company.findOneAndUpdate(
      { slug: companyFields.slug },
      { $set: { ...companyFields, isUserAdded: false, workspaceId: null } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    companyUpserts += 1;

    for (const f of founders) {
      await Founder.findOneAndUpdate(
        { slug: f.slug },
        {
          $set: {
            ...f,
            companyId: companyDoc._id,
            lastResearchedDate: companyFields.lastResearchedDate,
            isUserAdded: false,
            workspaceId: null,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      founderUpserts += 1;
    }
  }

  return { companyUpserts, founderUpserts };
}

// Execute when run directly via `node seed/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      const result = await seedCuratedDatabase();
      console.log(
        `Seeded ${result.companyUpserts} curated Indian startups and ${result.founderUpserts} verified founders.`
      );
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}
