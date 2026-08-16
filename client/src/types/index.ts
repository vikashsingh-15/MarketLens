export type RecommendationValue = 'BUY' | 'HOLD' | 'SELL';
export interface User { id: string; name: string; email: string; avatar?: string }
export interface Stock { _id: string; symbol: string; companyName: string; exchange: string; aliases?: string[] }
export interface Broker { _id: string; name: string }
export interface Publisher { _id: string; name: string; website?: string }
export interface Article { _id: string; title: string; url: string; description?: string; publishedAt: string; processed: boolean; publisher?: Publisher }
export interface Recommendation { _id: string; stock: Stock; broker: Broker; article?: Article; articles?: Article[]; recommendation: RecommendationValue; targetPrice?: number; previousTargetPrice?: number; recommendationDate: string; confidence: number }
export interface Analytics { stock: Stock; uniqueBrokerCount: number; buyCount: number; holdCount: number; sellCount: number; totalRecommendations: number; buyPercentage: number; holdPercentage: number; sellPercentage: number; averageTarget: number | null; medianTarget: number | null; consensus: RecommendationValue }
export interface DashboardData { summary: { recommendationsToday: number; stocksCovered: number; buyRecommendations: number; sellRecommendations: number }; hotStocks: Analytics[]; strongBuys: Analytics[]; latest: Recommendation[] }
