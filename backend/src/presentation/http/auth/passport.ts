import { Authenticator } from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import type { AuthenticateUser } from "../../../application/auth/AuthenticateUser";
import type { GetCurrentUser } from "../../../application/auth/GetCurrentUser";

/**
 * Own Authenticator instance (not the global singleton) so the container controls its dependencies.
 * Strategy errors (wrong password, locked…) are passed to next() → errorHandler, like every other domain error.
 */
export function createPassport(authenticateUser: AuthenticateUser, getCurrentUser: GetCurrentUser) {
  const passport = new Authenticator();

  passport.use(
    "local",
    new LocalStrategy({ usernameField: "email", passwordField: "password", session: true }, (email, password, done) => {
      authenticateUser.execute({ email, password }).then((user) => done(null, user), done);
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser((id: string, done) => {
    getCurrentUser.execute(id).then((user) => done(null, user ?? false), done);
  });

  return passport;
}

export type AppPassport = ReturnType<typeof createPassport>;
