import type { Client, ClientChanges, ClientContent } from "../../domain/client/Client";
import { CLIENT_LIMITS } from "../../domain/client/Client";
import type { ClientRepository } from "../../domain/client/ClientRepository";
import { NotFoundError, ValidationError } from "../../domain/shared/DomainError";
import type { FileStorage } from "../../domain/shared/FileStorage";
import { imageExtension } from "../shared/validate";
import { parseClientInput, type ClientInput } from "./clientInput";

const notFound = () => new NotFoundError("Client not found.", "client_not_found");

export class ListClients {
  constructor(private readonly clients: ClientRepository) {}
  execute(): Promise<Client[]> {
    return this.clients.findMany();
  }
}

/** "Add client" — added at the end of the strip. */
export class CreateClient {
  constructor(private readonly clients: ClientRepository) {}
  async execute(input: ClientInput): Promise<Client> {
    const data = parseClientInput(input) as ClientContent;
    return this.clients.create({ ...data, sortOrder: (await this.clients.maxSortOrder()) + 1 });
  }
}

/** Edit drawer and the table's Visible toggle. Partial update. */
export class UpdateClient {
  constructor(private readonly clients: ClientRepository) {}
  async execute(id: string, input: ClientInput): Promise<Client> {
    const current = await this.clients.findById(id);
    if (!current) throw notFound();
    const changes: ClientChanges = parseClientInput(input, current);
    const updated = await this.clients.update(id, changes);
    if (!updated) throw notFound();
    return updated;
  }
}

export class DeleteClient {
  constructor(
    private readonly clients: ClientRepository,
    private readonly storage: FileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const client = await this.clients.findById(id);
    if (!client || !(await this.clients.delete(id))) throw notFound();
    if (client.logoUrl) await this.storage.remove(client.logoUrl);
  }
}

/** Drag handle in the admin list. Takes every client id in the new order. */
export class ReorderClients {
  constructor(private readonly clients: ClientRepository) {}
  async execute(ids: unknown): Promise<Client[]> {
    const known = new Set((await this.clients.findMany()).map((c) => c.id));
    const valid =
      Array.isArray(ids) &&
      ids.length === known.size &&
      new Set(ids).size === ids.length &&
      ids.every((id) => typeof id === "string" && known.has(id));
    if (!valid) throw new ValidationError("Send every client id exactly once.", "order_mismatch");
    await this.clients.reorder(ids as string[]);
    return this.clients.findMany();
  }
}

/** "Replace logo" — PNG / JPG up to 2 MB. The old file is deleted. */
export class UploadClientLogo {
  constructor(
    private readonly clients: ClientRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string, file: { data: Uint8Array } | undefined): Promise<Client> {
    if (!file || file.data.length === 0) throw new ValidationError("Choose an image.", "file_required");
    if (file.data.length > CLIENT_LIMITS.logoBytes) {
      throw new ValidationError("The image is larger than 2 MB.", "file_too_large");
    }
    const ext = imageExtension(file.data);
    if (!ext) throw new ValidationError("Use a PNG or JPG image.", "invalid_file_type");

    const client = await this.clients.findById(id);
    if (!client) throw notFound();

    const url = await this.storage.save("clients", file.data, ext);
    const updated = await this.clients.update(id, { logoUrl: url });
    if (client.logoUrl) await this.storage.remove(client.logoUrl);
    return updated!;
  }
}

/** Remove the logo — the strip falls back to the client's name as text. */
export class RemoveClientLogo {
  constructor(
    private readonly clients: ClientRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string): Promise<Client> {
    const client = await this.clients.findById(id);
    if (!client) throw notFound();
    if (!client.logoUrl) return client;
    const updated = await this.clients.update(id, { logoUrl: null });
    await this.storage.remove(client.logoUrl);
    return updated!;
  }
}
