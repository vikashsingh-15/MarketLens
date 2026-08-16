import { Agenda } from 'agenda';
import { env } from './env.js';
import { defineMarketNewsJob } from '../jobs/marketNews.job.js';
import { defineCorporateCalendarJob } from '../jobs/corporateCalendar.job.js';
import { defineStrategyScreenJob } from '../jobs/strategyScreen.job.js';

export async function startAgenda() {
  const agenda = new Agenda({ db: { address: env.mongoUri, collection: 'agendaJobs' }, processEvery: '1 minute' });
  defineMarketNewsJob(agenda);
  defineCorporateCalendarJob(agenda);
  defineStrategyScreenJob(agenda);
  await agenda.start();
  await agenda.every('30 6 * * 1-5', 'fetch-market-news', {}, { timezone: 'Asia/Kolkata' });
  await agenda.every('35 6 * * 1-5', 'sync-corporate-calendar', {}, { timezone: 'Asia/Kolkata' });
  // Replace the former weekday schedule so existing Agenda metadata cannot retain its old next-run time.
  await agenda.cancel({ name: 'scan-strategy-screens', type: 'single' });
  await agenda.every('5 minutes', 'scan-strategy-screens', {}, { skipImmediate: true });
  if (env.rssDevInterval) await agenda.every('30 minutes', 'fetch-market-news');
  if (env.rssRunOnStartup) await agenda.now('fetch-market-news', {});
  await agenda.now('sync-corporate-calendar', {});
  await agenda.now('scan-strategy-screens', {});
  console.log(`Agenda scheduler started${env.rssRunOnStartup ? ' and queued an immediate RSS run' : ''}; queued BSE calendar and strategy syncs; strategy screens continue every 5 minutes`);
  return agenda;
}
