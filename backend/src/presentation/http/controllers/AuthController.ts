import type { Request, Response } from "express";
import type { RequestPasswordReset } from "../../../application/auth/RequestPasswordReset";
import type { ResetPassword } from "../../../application/auth/ResetPassword";
import type { AcceptInvite, VerifyInvite } from "../../../application/team/AcceptInvite";
import { permissionsFor } from "../../../domain/user/permissions";
import { toPublicUser, type User } from "../../../domain/user/User";
import { REMEMBER_ME_MS, SESSION_COOKIE } from "../auth/session";

const session = (user: User) => ({ user: toPublicUser(user), permissions: permissionsFor(user) });

/** Sign-in itself is done by passport.authenticate("local") in authRoutes; this shapes the responses. */
export class AuthController {
  constructor(
    private readonly requestPasswordReset: RequestPasswordReset,
    private readonly resetPassword: ResetPassword,
    private readonly verifyInvite: VerifyInvite,
    private readonly acceptInvite: AcceptInvite,
  ) {}

  /** Runs after passport has verified the password and regenerated the session. */
  login = (req: Request, res: Response) => {
    if (req.body?.remember === true) req.session.cookie.maxAge = REMEMBER_ME_MS;
    res.json(session(req.user!));
  };

  me = (req: Request, res: Response) => {
    res.json(session(req.user!));
  };

  logout = async (req: Request, res: Response) => {
    await new Promise<void>((resolve, reject) => req.session.destroy((err) => (err ? reject(err) : resolve())));
    res.clearCookie(SESSION_COOKIE, { path: "/" });
    res.status(204).end();
  };

  forgotPassword = async (req: Request, res: Response) => {
    await this.requestPasswordReset.execute(req.body ?? {});
    // Same answer whether or not the email exists
    res.status(202).json({ ok: true });
  };

  reset = async (req: Request, res: Response) => {
    await this.resetPassword.execute(req.body ?? {});
    res.json({ ok: true });
  };

  invite = async (req: Request, res: Response) => {
    res.json(await this.verifyInvite.execute(req.query.token));
  };

  /** Creates the account from an invite, then signs the new member straight in. */
  accept = async (req: Request, res: Response) => {
    const user = await this.acceptInvite.execute(req.body ?? {});
    await new Promise<void>((resolve, reject) => req.login(user, (err) => (err ? reject(err) : resolve())));
    res.status(201).json(session(user));
  };
}
