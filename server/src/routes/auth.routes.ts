import { Router } from 'express';
import passport from 'passport';
import { currentUser, logout, oauthFailure } from '../controllers/auth.controller.js';
import { env } from '../config/env.js';

const router = Router();
router.get('/google', (req, res, next) => {
  if (!env.googleClientId || !env.googleClientSecret) return res.status(503).json({ message: 'Google OAuth is not configured. Add credentials to server/.env.' });
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/api/auth/failure' }), (_req, res) => res.redirect(`${env.clientUrl}/dashboard`));
router.get('/failure', oauthFailure);
router.get('/me', currentUser);
router.post('/logout', logout);
export default router;
