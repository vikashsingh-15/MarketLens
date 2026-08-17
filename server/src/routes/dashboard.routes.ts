import { Router } from 'express';
import { dashboard, hotStocks, marketMood, refreshMarketNews } from '../controllers/dashboard.controller.js';
const router = Router();
router.get('/', dashboard);
router.get('/hot-stocks', hotStocks);
router.get('/market-mood', marketMood);
router.post('/refresh', refreshMarketNews);
export default router;
