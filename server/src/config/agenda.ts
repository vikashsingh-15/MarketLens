import { Agenda } from 'agenda';
import { env } from './env.js';
import { defineMarketNewsJob } from '../jobs/marketNews.job.js';

export async function startAgenda() {
  const agenda = new Agenda({ db: { address: env.mongoUri, collection: 'agendaJobs' }, processEvery: '1 minute' });
  defineMarketNewsJob(agenda);
  await agenda.start();
  await agenda.every('30 6 * * 1-5', 'fetch-market-news', {}, { timezone: 'Asia/Kolkata' });
  if (env.rssDevInterval) await agenda.every('30 minutes', 'fetch-market-news');
  if (env.rssRunOnStartup) await agenda.now('fetch-market-news', {});
  console.log(`Agenda scheduler started${env.rssRunOnStartup ? ' and queued an immediate RSS run' : ''}`);
  return agenda;
}
