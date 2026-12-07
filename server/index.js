import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import Company from './models/Company.js';
import { seedCuratedDatabase } from './seed/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await connectDB();
    const count = await Company.countDocuments({ isUserAdded: false });
    if (count === 0) {
      const res = await seedCuratedDatabase();
      console.log(
        `Initial seed completed: ${res.companyUpserts} companies, ${res.founderUpserts} founders.`
      );
    }
    app.listen(PORT, () => {
      console.log(`Reachout API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Reachout API:', err.message);
    process.exit(1);
  }
}

startServer();
