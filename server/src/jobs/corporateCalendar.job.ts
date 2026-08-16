import type { Agenda } from 'agenda';
import { syncBseCalendar } from '../services/calendar/bseCalendar.service.js';

export function defineCorporateCalendarJob(agenda: Agenda) {
  agenda.define('sync-corporate-calendar', async () => { await syncBseCalendar(); });
}
