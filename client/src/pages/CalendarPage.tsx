import { CalendarDays, Filter, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CorporateEventList, eventTypeLabels } from '../components/CorporateEventList';
import { DateRangeFilter, dateRangeParams, presetDateRange, type DateRangeValue } from '../components/DateRangeFilter';
import { EmptyState, Loading } from '../components/Loading';
import { api, getApiErrorMessage } from '../services/api';
import type { CorporateEvent, CorporateEventType } from '../types';
import { formatDate } from '../utils/format';

const eventTypes = Object.keys(eventTypeLabels) as CorporateEventType[];
type CalendarSyncSummary = { eventsReceived: number; eventsUpserted: number; stocksMatched: number; revisedEvents: number; errors: number };

export function CalendarPage() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<CorporateEvent[] | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeValue>(() => {
    const from = searchParams.get('from') || '';
    const to = searchParams.get('to') || '';
    return from || to ? { preset: 'CUSTOM', from, to } : presetDateRange('MONTH', 'future');
  });
  const [eventType, setEventType] = useState('');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<CalendarSyncSummary | null>(null);
  const [error, setError] = useState('');

  const loadEvents = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/calendar', { params: { ...dateRangeParams(dateRange), ...(eventType ? { type: eventType } : {}), ...(search ? { search } : {}), limit: 5000 } });
      setEvents(data);
    } catch (requestError) { setError(getApiErrorMessage(requestError, 'Could not load the corporate calendar.')); setEvents([]); }
  }, [dateRange, eventType, search]);

  useEffect(() => { const timer = window.setTimeout(() => void loadEvents(), 180); return () => window.clearTimeout(timer); }, [loadEvents]);

  const syncCalendar = async () => {
    setSyncing(true); setError(''); setSyncResult(null);
    try { const { data } = await api.post('/calendar/refresh'); setSyncResult(data.summary); await loadEvents(); }
    catch (requestError) { setError(getApiErrorMessage(requestError, 'BSE calendar sync failed.')); }
    finally { setSyncing(false); }
  };

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, CorporateEvent[]>();
    for (const event of events || []) {
      const key = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(event.eventDate));
      groups.set(key, [...(groups.get(key) || []), event]);
    }
    return [...groups.entries()];
  }, [events]);

  if (events === null) return <Loading/>;
  return <>
    <div className="page-heading"><div><p className="eyebrow">BSE corporate events</p><h1>Corporate Calendar</h1><p>Board meetings, earnings, dividends, mergers, capital actions, and other important company events.</p></div><button className="sync-button" onClick={syncCalendar} disabled={syncing}><RefreshCw size={16} className={syncing ? 'spin' : ''}/>{syncing ? 'Syncing BSE…' : 'Sync BSE calendar'}</button></div>
    <DateRangeFilter value={dateRange} onChange={setDateRange} allowFuture direction="future"/>
    <div className="calendar-filter-bar"><span><Filter size={16}/>Event filters</span><select value={eventType} onChange={(event) => setEventType(event.target.value)}><option value="">All event types</option>{eventTypes.map((type) => <option key={type} value={type}>{eventTypeLabels[type]}</option>)}</select><label><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Company, BSE code or purpose"/></label></div>
    {syncResult && <div className="sync-status success">BSE sync complete: {syncResult.eventsReceived} records received, {syncResult.eventsUpserted} stored, {syncResult.stocksMatched} linked to MarketLens stocks, {syncResult.revisedEvents} revised, {syncResult.errors} errors.</div>}
    {error && <div className="sync-status error">{error}</div>}
    <section className="panel calendar-panel"><div className="panel-heading"><div><h2>Event Agenda</h2><p>{events.length} events across {groupedEvents.length} dates</p></div><a href="https://www.bseindia.com/corporates/board_meeting.aspx" target="_blank" rel="noreferrer">Official BSE source ↗</a></div>
      {groupedEvents.length ? <div className="calendar-agenda">{groupedEvents.map(([date, items]) => <section className="agenda-day" key={date}><header><span><CalendarDays size={16}/></span><div><strong>{formatDate(`${date}T00:00:00+05:30`)}</strong><small>{items.length} event{items.length === 1 ? '' : 's'}</small></div></header><CorporateEventList events={items}/></section>)}</div> : <EmptyState>No BSE events match this date range and filter.</EmptyState>}
    </section>
  </>;
}
