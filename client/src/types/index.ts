export type RecommendationValue = 'BUY' | 'HOLD' | 'SELL';
export interface User { id: string; name: string; email: string; avatar?: string }
export interface CalendarEventHint { _id: string; date: string; eventTypes: CorporateEventType[]; purpose: string; status: 'SCHEDULED' | 'REVISED' }
export interface Stock { _id: string; symbol: string; companyName: string; exchange: string; aliases?: string[]; calendarEvents?: CalendarEventHint[] }
export interface Broker { _id: string; name: string }
export interface Publisher { _id: string; name: string; website?: string }
export interface Article { _id: string; title: string; url: string; description?: string; publishedAt: string; processed: boolean; publisher?: Publisher }
export interface Recommendation { _id: string; stock: Stock; broker: Broker; article?: Article; articles?: Article[]; recommendation: RecommendationValue; targetPrice?: number; previousTargetPrice?: number; recommendationDate: string; confidence: number }
export interface Analytics { stock: Stock; uniqueBrokerCount: number; buyCount: number; holdCount: number; sellCount: number; totalRecommendations: number; buyPercentage: number; holdPercentage: number; sellPercentage: number; averageTarget: number | null; medianTarget: number | null; consensus: RecommendationValue }
export interface DashboardData { summary: { recommendationsToday: number; stocksCovered: number; buyRecommendations: number; sellRecommendations: number }; hotStocks: Analytics[]; strongBuys: Analytics[]; latest: Recommendation[] }
export type CorporateEventType = 'EARNINGS' | 'DIVIDEND' | 'MERGER' | 'BUYBACK' | 'BONUS' | 'SPLIT' | 'FUND_RAISE' | 'AGM' | 'BOARD_MEETING';
export interface CorporateEvent { _id: string; stock?: Stock; source: 'BSE'; bseCode: string; securityName: string; eventType: CorporateEventType; eventTypes?: CorporateEventType[]; purpose: string; eventDate: string; status: 'SCHEDULED' | 'REVISED'; sourceUrl: string }
export interface CalendarFocus { date: string; events: CorporateEvent[]; total: number }
