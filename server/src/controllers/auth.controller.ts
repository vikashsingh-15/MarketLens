import type { Request, Response } from 'express';
import { env } from '../config/env.js';

export const currentUser = (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ user: null });
  const { _id, name, email, avatar } = req.user;
  res.json({ user: { id: _id, name, email, avatar } });
};

export const logout = (req: Request, res: Response) => {
  req.logout((error) => {
    if (error) return res.status(500).json({ message: 'Could not log out' });
    req.session.destroy(() => {
      res.clearCookie('marketlens.sid');
      res.json({ message: 'Logged out' });
    });
  });
};

export const oauthFailure = (_req: Request, res: Response) => res.redirect(`${env.clientUrl}/login?error=oauth`);
