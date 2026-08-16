import { Router } from 'express';
import { getStockStrategyScreens, listStrategyScreens, refreshStrategyScreens } from '../controllers/strategyScreen.controller.js';

const router = Router();
router.get('/', listStrategyScreens);
router.post('/refresh', refreshStrategyScreens);
router.get('/stock/:symbol', getStockStrategyScreens);
export default router;
