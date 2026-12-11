import type { Request, Response } from "express";
import type { GetDashboard } from "../../../application/dashboard/GetDashboard";

export class DashboardController {
  constructor(private readonly getDashboard: GetDashboard) {}

  get = async (req: Request, res: Response) => {
    res.json(await this.getDashboard.execute(req.user!.role, req.query));
  };
}
