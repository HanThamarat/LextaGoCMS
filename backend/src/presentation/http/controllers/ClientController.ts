import type { Request, Response } from "express";
import type {
  CreateClient,
  DeleteClient,
  ListClients,
  RemoveClientLogo,
  ReorderClients,
  UpdateClient,
  UploadClientLogo,
} from "../../../application/client/ClientUseCases";

type IdRequest = Request<{ id: string }>;

/** Thin HTTP adapter for Admin · Clients ("Trusted by teams at"). */
export class ClientController {
  constructor(
    private readonly useCases: {
      list: ListClients;
      create: CreateClient;
      update: UpdateClient;
      remove: DeleteClient;
      reorder: ReorderClients;
      uploadLogo: UploadClientLogo;
      removeLogo: RemoveClientLogo;
    },
  ) {}

  list = async (_req: Request, res: Response) => {
    res.json({ clients: await this.useCases.list.execute() });
  };

  create = async (req: Request, res: Response) => {
    res.status(201).json({ client: await this.useCases.create.execute(req.body ?? {}) });
  };

  update = async (req: IdRequest, res: Response) => {
    res.json({ client: await this.useCases.update.execute(req.params.id, req.body ?? {}) });
  };

  remove = async (req: IdRequest, res: Response) => {
    await this.useCases.remove.execute(req.params.id);
    res.status(204).end();
  };

  reorder = async (req: Request, res: Response) => {
    res.json({ clients: await this.useCases.reorder.execute(req.body?.ids) });
  };

  uploadLogo = async (req: IdRequest, res: Response) => {
    const file = req.file ? { data: req.file.buffer } : undefined;
    res.json({ client: await this.useCases.uploadLogo.execute(req.params.id, file) });
  };

  removeLogo = async (req: IdRequest, res: Response) => {
    res.json({ client: await this.useCases.removeLogo.execute(req.params.id) });
  };
}
