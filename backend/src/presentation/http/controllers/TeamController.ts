import type { Request, Response } from "express";
import type { GetRolesMatrix } from "../../../application/team/GetRolesMatrix";
import type { InviteMember } from "../../../application/team/InviteMember";
import type { ListActivity } from "../../../application/team/ListActivity";
import type { ListMembers } from "../../../application/team/ListMembers";
import type { ListInvites, ResendInvite, RevokeInvite } from "../../../application/team/ManageInvites";
import type { RemoveMember } from "../../../application/team/RemoveMember";
import type { UpdateMember } from "../../../application/team/UpdateMember";

type IdRequest = Request<{ id: string }>;

/** Thin HTTP adapter for Admin · Team & Roles. */
export class TeamController {
  constructor(
    private readonly useCases: {
      listMembers: ListMembers;
      updateMember: UpdateMember;
      removeMember: RemoveMember;
      listInvites: ListInvites;
      invite: InviteMember;
      resendInvite: ResendInvite;
      revokeInvite: RevokeInvite;
      roles: GetRolesMatrix;
      activity: ListActivity;
    },
  ) {}

  members = async (req: Request, res: Response) => {
    res.json(await this.useCases.listMembers.execute(req.query));
  };

  updateMember = async (req: IdRequest, res: Response) => {
    res.json({ member: await this.useCases.updateMember.execute(req.user!, req.params.id, req.body ?? {}) });
  };

  removeMember = async (req: IdRequest, res: Response) => {
    await this.useCases.removeMember.execute(req.user!, req.params.id);
    res.status(204).end();
  };

  invites = async (_req: Request, res: Response) => {
    res.json({ invites: await this.useCases.listInvites.execute() });
  };

  invite = async (req: Request, res: Response) => {
    res.status(201).json({ invite: await this.useCases.invite.execute(req.user!, req.body ?? {}) });
  };

  resendInvite = async (req: IdRequest, res: Response) => {
    res.json({ invite: await this.useCases.resendInvite.execute(req.user!, req.params.id) });
  };

  revokeInvite = async (req: IdRequest, res: Response) => {
    await this.useCases.revokeInvite.execute(req.user!, req.params.id);
    res.status(204).end();
  };

  roles = (_req: Request, res: Response) => {
    res.json(this.useCases.roles.execute());
  };

  activity = async (req: Request, res: Response) => {
    res.json(await this.useCases.activity.execute(req.query));
  };
}
