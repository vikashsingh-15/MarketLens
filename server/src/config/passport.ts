import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { env } from './env.js';
import { User } from '../models/User.js';

export function configurePassport() {
  if (env.googleClientId && env.googleClientSecret) {
    passport.use(new GoogleStrategy({
      clientID: env.googleClientId,
      clientSecret: env.googleClientSecret,
      callbackURL: env.googleCallbackUrl,
    }, async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(new Error('Google account did not provide an email'));
        const user = await User.findOneAndUpdate(
          { googleId: profile.id },
          { name: profile.displayName, email, avatar: profile.photos?.[0]?.value },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
        done(null, user);
      } catch (error) { done(error as Error); }
    }));
  }

  passport.serializeUser((user, done) => done(null, user._id.toString()));
  passport.deserializeUser(async (id: string, done) => {
    try { done(null, await User.findById(id)); } catch (error) { done(error); }
  });
  return passport;
}
