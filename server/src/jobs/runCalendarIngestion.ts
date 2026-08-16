import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { syncBseCalendar } from '../services/calendar/bseCalendar.service.js';

async function run() {
  await connectDatabase();
  console.log('Starting BSE corporate calendar ingestion...');
  const summary = await syncBseCalendar();
  console.log('BSE corporate calendar ingestion completed:', summary);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error('BSE corporate calendar ingestion failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});
