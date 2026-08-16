import { Router } from 'express';
import { getStock, listStocks, searchStocks, stockRecommendations } from '../controllers/stock.controller.js';
const router = Router();
router.get('/', listStocks);
router.get('/search', searchStocks);
router.get('/:symbol', getStock);
router.get('/:symbol/recommendations', stockRecommendations);
export default router;
