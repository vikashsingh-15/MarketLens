import Cerebras from '@cerebras/cerebras_cloud_sdk';
import { z } from 'zod';
import { env } from '../../config/env.js';

const ratingSchema = z.enum(['BUY', 'HOLD', 'SELL']);
const extractionSchema = z.object({
  containsRecommendation: z.boolean().optional(),
  company: z.string().nullish(),
  ticker: z.string().nullish(),
  broker: z.string().nullish(),
  recommendation: ratingSchema.nullish(),
  rating: ratingSchema.nullish(),
  targetPrice: z.number().nonnegative().nullish(),
  previousTargetPrice: z.number().nonnegative().nullish(),
  confidence: z.number().min(0).max(1).nullish(),
}).transform(({ rating, ...extraction }) => {
  const recommendation = extraction.recommendation ?? rating ?? null;
  return {
    ...extraction,
    containsRecommendation: extraction.containsRecommendation
      ?? Boolean(extraction.broker && recommendation && (extraction.ticker || extraction.company)),
    recommendation,
    confidence: extraction.confidence ?? 0.5,
  };
});
export type RecommendationExtraction = z.infer<typeof extractionSchema>;

const SYSTEM_PROMPT = `You extract stock analyst recommendations from financial news, primarily Indian market news.
Return valid JSON only, with no markdown.
Return exactly these JSON keys: containsRecommendation, company, ticker, broker, recommendation, targetPrice, previousTargetPrice, confidence.
The recommendation value must be BUY, HOLD, SELL, or null. Use recommendation as the key name, never rating.
Use null for unknown optional values and a confidence number from 0 to 1.
The publisher reporting the article is NOT necessarily the broker. Do not invent missing information.
Set containsRecommendation=true only when an institutional broker or research firm is explicitly named together with a stock rating. Individual expert commentary, technical trading ideas, and generic stocks-to-watch articles are not broker recommendations.
Normalize equivalent positive ratings to BUY, neutral ratings to HOLD, and negative ratings to SELL.
When no explicit broker recommendation exists, return {"containsRecommendation":false,"company":null,"ticker":null,"broker":null,"recommendation":null,"targetPrice":null,"previousTargetPrice":null,"confidence":0}.`;

class CerebrasService {
  private client: Cerebras | null = null;

  private getClient() {
    if (!env.cerebrasApiKey) throw new Error('CEREBRAS_API_KEY is not configured');
    this.client ??= new Cerebras({ apiKey: env.cerebrasApiKey });
    return this.client;
  }

  async extract(text: string): Promise<RecommendationExtraction> {
    const completion = await this.getClient().chat.completions.create({
      model: env.cerebrasModel,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text.slice(0, 14000) },
      ],
      temperature: 0,
      response_format: { type: 'json_object' },
    });
    const content = (completion as { choices?: Array<{ message?: { content?: string | null } }> }).choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') throw new Error('Cerebras returned an empty response');
    const parsed = extractionSchema.parse(JSON.parse(content));
    if (parsed.containsRecommendation && (!parsed.broker || !parsed.recommendation || (!parsed.ticker && !parsed.company))) {
      console.warn('Cerebras omitted required recommendation fields; skipping it safely.', {
        hasCompany: Boolean(parsed.company),
        hasTicker: Boolean(parsed.ticker),
        hasBroker: Boolean(parsed.broker),
        hasRecommendation: Boolean(parsed.recommendation),
      });
      return { containsRecommendation: false, recommendation: null, confidence: parsed.confidence };
    }
    return parsed;
  }
}

export const cerebrasService = new CerebrasService();
