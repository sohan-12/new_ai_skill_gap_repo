const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const db = require("./database");

// Serialize user into session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.get("SELECT * FROM users WHERE id = ?", [id]);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL ||
        "http://localhost:5000/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log("🔑 Google Auth Login Attempt:", profile.emails[0].value);

        // User authenticated successfully
        const userData = {
          id: profile.id,
          email: profile.emails[0].value,
          name: profile.displayName,
          picture: profile.photos[0]?.value,
        };

        // Save or update user in database
        try {
          const existingUser = await db.get("SELECT * FROM public.users WHERE id = $1", [
            userData.id,
          ]);

          if (existingUser) {
            console.log("📝 Updating existing user:", userData.email);
            await db.run(
              "UPDATE public.users SET last_login = CURRENT_TIMESTAMP, login_count = COALESCE(login_count, 0) + 1, name = $1, picture = $2 WHERE id = $3",
              [userData.name, userData.picture, userData.id]
            );
          } else {
            console.log("➕ Inserting new user:", userData.email);
            // Use explicit columns and $ placeholders to ensure PG compatibility
            await db.run(
              "INSERT INTO public.users (id, email, name, picture, login_count) VALUES ($1, $2, $3, $4, 1)",
              [userData.id, userData.email, userData.name, userData.picture]
            );
          }
        } catch (dbErr) {
          console.error("❌ Database tracking error:", dbErr.message);
          // Don't fail the whole login if tracking fails, but log it
        }

        return done(null, userData);
      } catch (err) {
        console.error("❌ Passport strategy error:", err);
        return done(err, null);
      }
    }
  )
);

module.exports = passport;
