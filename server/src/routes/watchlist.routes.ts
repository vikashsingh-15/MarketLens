import { Router } from 'express';
import { addToWatchlist, getWatchlist, removeFromWatchlist } from '../controllers/watchlist.controller.js';
const router = Router();
router.get('/', getWatchlist);
router.post('/:symbol', addToWatchlist);
router.delete('/:symbol', removeFromWatchlist);
export default router;
