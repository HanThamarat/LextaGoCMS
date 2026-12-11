import type { Request, Response } from "express";
import type { AddLead } from "../../../application/lead/AddLead";
import type { CreateLead } from "../../../application/lead/CreateLead";
import type { DeleteLead } from "../../../application/lead/DeleteLead";
import type { ListLeads } from "../../../application/lead/ListLeads";
import type { MoveLeadStage } from "../../../application/lead/MoveLeadStage";
import type { UpdateLead } from "../../../application/lead/UpdateLead";

/** Thin HTTP adapter: parse request → call use case → shape response. Errors go to errorHandler. */
export class LeadController {
  constructor(
    private readonly createLead: CreateLead,
    private readonly listLeads: ListLeads,
    private readonly moveLeadStage: MoveLeadStage,
    private readonly addLead: AddLead,
    private readonly updateLead: UpdateLead,
    private readonly deleteLead: DeleteLead,
  ) {}

  create = async (req: Request, res: Response) => {
    const lead = await this.createLead.execute(req.body ?? {});
    res.status(201).json({ lead: { id: lead.id, created_at: lead.createdAt } });
  };

  list = async (req: Request, res: Response) => {
    res.json(await this.listLeads.execute(req.query));
  };

  add = async (req: Request, res: Response) => {
    const lead = await this.addLead.execute(req.body ?? {});
    res.status(201).json({ lead });
  };

  update = async (req: Request<{ id: string }>, res: Response) => {
    const lead = await this.updateLead.execute(req.params.id, req.body ?? {});
    res.json({ lead });
  };

  remove = async (req: Request<{ id: string }>, res: Response) => {
    await this.deleteLead.execute(req.params.id);
    res.status(204).end();
  };

  moveStage = async (req: Request<{ id: string }>, res: Response) => {
    const lead = await this.moveLeadStage.execute(req.params.id, req.body?.stage, req.body?.index);
    res.json({ lead });
  };
}
