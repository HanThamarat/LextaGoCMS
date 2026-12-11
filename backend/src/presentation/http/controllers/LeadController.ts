import type { Request, Response } from "express";
import type { CreateLead } from "../../../application/lead/CreateLead";
import type { ListLeads } from "../../../application/lead/ListLeads";
import type { MoveLeadStage } from "../../../application/lead/MoveLeadStage";

/** Thin HTTP adapter: parse request → call use case → shape response. Errors go to errorHandler. */
export class LeadController {
  constructor(
    private readonly createLead: CreateLead,
    private readonly listLeads: ListLeads,
    private readonly moveLeadStage: MoveLeadStage,
  ) {}

  create = async (req: Request, res: Response) => {
    const lead = await this.createLead.execute(req.body ?? {});
    res.status(201).json({ lead: { id: lead.id, created_at: lead.createdAt } });
  };

  list = async (req: Request, res: Response) => {
    const leads = await this.listLeads.execute(req.query);
    res.json({ leads });
  };

  moveStage = async (req: Request<{ id: string }>, res: Response) => {
    const lead = await this.moveLeadStage.execute(req.params.id, req.body?.stage);
    res.json({ lead });
  };
}
