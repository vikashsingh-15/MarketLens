import type { Agenda } from 'agenda';
import { runStrategyScreenScan } from '../services/strategy/strategyScreen.service.js';

export function defineStrategyScreenJob(agenda: Agenda) {
  agenda.define('scan-strategy-screens', async () => {
    const summary = await runStrategyScreenScan({ limit: 40 });
    console.log('Strategy screen summary:', summary);
  });
}
