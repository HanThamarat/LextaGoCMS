import type { User as DomainUser } from "../../../domain/user/User";

declare global {
  namespace Express {
    // req.user is the domain User (set by passport.deserializeUser)
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends DomainUser {}
  }
}

export {};
