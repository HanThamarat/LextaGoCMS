import session from "express-session";
import { env } from "../../../config/env";

export const SESSION_COOKIE = "lextago.sid";
/** "Keep me signed in" — otherwise the cookie dies with the browser. */
export const REMEMBER_ME_MS = 30 * 24 * 60 * 60 * 1000;

export function sessionMiddleware(store: session.Store) {
  return session({
    name: SESSION_COOKIE,
    secret: env.sessionSecret,
    store,
    resave: false,
    saveUninitialized: false, // no row until someone signs in
    rolling: true, // every request pushes the expiry forward
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: env.isProduction,
      path: "/",
    },
  });
}
