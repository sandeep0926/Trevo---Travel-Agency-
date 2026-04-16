import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as FacebookStrategy } from 'passport-facebook'
import { oauthCallback } from '../services/auth.service.js'

/**
 * Register Passport strategies.
 * Called once from app.js after environment variables are loaded.
 * Strategies are only registered when the required env vars are present
 * so the app can still start (and tests can run) without OAuth credentials.
 */
function configurePassport() {
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: '/api/auth/google/callback',
          scope: ['profile', 'email'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const result = await oauthCallback(profile, 'google')
            done(null, result)
          } catch (err) {
            done(err)
          }
        }
      )
    )
  }

  if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(
      new FacebookStrategy(
        {
          clientID: process.env.FACEBOOK_APP_ID,
          clientSecret: process.env.FACEBOOK_APP_SECRET,
          callbackURL: '/api/auth/facebook/callback',
          profileFields: ['id', 'emails', 'name', 'displayName'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const result = await oauthCallback(profile, 'facebook')
            done(null, result)
          } catch (err) {
            done(err)
          }
        }
      )
    )
  }
}

export { configurePassport }
export default passport
