import type { DataSource } from "typeorm";
import { AuthenticateUser } from "./application/auth/AuthenticateUser";
import { GetCurrentUser } from "./application/auth/GetCurrentUser";
import { RequestPasswordReset } from "./application/auth/RequestPasswordReset";
import { ResetPassword } from "./application/auth/ResetPassword";
import { GetDashboard } from "./application/dashboard/GetDashboard";
import { CreateProject } from "./application/project/CreateProject";
import { DeleteProject } from "./application/project/DeleteProject";
import { GetProject } from "./application/project/GetProject";
import { ListProjects } from "./application/project/ListProjects";
import { ReorderProjects } from "./application/project/ReorderProjects";
import { UpdateProject } from "./application/project/UpdateProject";
import { RemoveProjectCover, UploadProjectCover } from "./application/project/UploadProjectCover";
import { CreateLead } from "./application/lead/CreateLead";
import { ListLeads } from "./application/lead/ListLeads";
import { MoveLeadStage } from "./application/lead/MoveLeadStage";
import { CreateUser } from "./application/user/CreateUser";
import { SeedInitialUser } from "./application/user/SeedInitialUser";
import { env } from "./config/env";
import { ConsoleResetLinkSender } from "./infrastructure/auth/ConsoleResetLinkSender";
import { CryptoTokenService } from "./infrastructure/auth/CryptoTokenService";
import { PgSessionRevoker } from "./infrastructure/auth/PgSessionRevoker";
import { ScryptPasswordHasher } from "./infrastructure/auth/ScryptPasswordHasher";
import { createSessionStore } from "./infrastructure/auth/sessionStore";
import { TypeOrmProjectRepository } from "./infrastructure/repositories/TypeOrmProjectRepository";
import { LocalFileStorage } from "./infrastructure/storage/LocalFileStorage";
import { R2FileStorage } from "./infrastructure/storage/R2FileStorage";
import { TypeOrmLeadRepository } from "./infrastructure/repositories/TypeOrmLeadRepository";
import { TypeOrmPasswordResetRepository } from "./infrastructure/repositories/TypeOrmPasswordResetRepository";
import { TypeOrmUserRepository } from "./infrastructure/repositories/TypeOrmUserRepository";
import { createPassport } from "./presentation/http/auth/passport";
import { AuthController } from "./presentation/http/controllers/AuthController";
import { DashboardController } from "./presentation/http/controllers/DashboardController";
import { ProjectController } from "./presentation/http/controllers/ProjectController";
import { LeadController } from "./presentation/http/controllers/LeadController";

/** Composition root — the only place that knows concrete implementations. */
export function buildContainer(dataSource: DataSource) {
  const leadRepository = new TypeOrmLeadRepository(dataSource);
  const projectRepository = new TypeOrmProjectRepository(dataSource);
  const storage = env.r2 ? new R2FileStorage(env.r2) : new LocalFileStorage(env.uploadDir);
  const userRepository = new TypeOrmUserRepository(dataSource);
  const passwordResetRepository = new TypeOrmPasswordResetRepository(dataSource);
  const hasher = new ScryptPasswordHasher();
  const tokens = new CryptoTokenService();

  const createUser = new CreateUser(userRepository, hasher);
  const useCases = {
    authenticateUser: new AuthenticateUser(userRepository, hasher),
    getCurrentUser: new GetCurrentUser(userRepository),
    requestPasswordReset: new RequestPasswordReset(
      userRepository,
      passwordResetRepository,
      tokens,
      new ConsoleResetLinkSender(env.appUrl),
    ),
    resetPassword: new ResetPassword(
      userRepository,
      passwordResetRepository,
      tokens,
      hasher,
      new PgSessionRevoker(dataSource),
    ),
    createUser,
    seedInitialUser: new SeedInitialUser(userRepository, createUser),
  };

  return {
    dataSource,
    useCases,
    sessionStore: createSessionStore(env.databaseUrl),
    passport: createPassport(useCases.authenticateUser, useCases.getCurrentUser),
    controllers: {
      lead: new LeadController(
        new CreateLead(leadRepository),
        new ListLeads(leadRepository),
        new MoveLeadStage(leadRepository),
      ),
      project: new ProjectController({
        list: new ListProjects(projectRepository),
        get: new GetProject(projectRepository),
        create: new CreateProject(projectRepository),
        update: new UpdateProject(projectRepository),
        remove: new DeleteProject(projectRepository, storage),
        reorder: new ReorderProjects(projectRepository),
        uploadCover: new UploadProjectCover(projectRepository, storage),
        removeCover: new RemoveProjectCover(projectRepository, storage),
      }),
      dashboard: new DashboardController(new GetDashboard(leadRepository)),
      auth: new AuthController(useCases.requestPasswordReset, useCases.resetPassword),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
