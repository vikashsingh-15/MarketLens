import { Router } from 'express';
import { dashboard, hotStocks, refreshMarketNews } from '../controllers/dashboard.controller.js';
const router = Router();
router.get('/', dashboard);
router.get('/hot-stocks', hotStocks);
router.post('/refresh', refreshMarketNews);
export default router;
