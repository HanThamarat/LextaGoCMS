import type { DataSource } from "typeorm";
import { AuthenticateUser } from "./application/auth/AuthenticateUser";
import { GetCurrentUser } from "./application/auth/GetCurrentUser";
import { RequestPasswordReset } from "./application/auth/RequestPasswordReset";
import { ResetPassword } from "./application/auth/ResetPassword";
import { GetDashboard } from "./application/dashboard/GetDashboard";
import {
  CreateClient,
  DeleteClient,
  ListClients,
  RemoveClientLogo,
  ReorderClients,
  UpdateClient,
  UploadClientLogo,
} from "./application/client/ClientUseCases";
import { PostProjects } from "./application/post/postProject";
import { CreatePost } from "./application/post/CreatePost";
import { DeletePost } from "./application/post/DeletePost";
import { GetPost } from "./application/post/GetPost";
import { ListPosts } from "./application/post/ListPosts";
import { UpdatePost } from "./application/post/UpdatePost";
import { RemovePostCover, UploadPostCover, UploadPostImage } from "./application/post/UploadPostImages";
import { CreateProject } from "./application/project/CreateProject";
import { DeleteProject } from "./application/project/DeleteProject";
import { GetProject } from "./application/project/GetProject";
import { ListProjects } from "./application/project/ListProjects";
import { ReorderProjects } from "./application/project/ReorderProjects";
import { UpdateProject } from "./application/project/UpdateProject";
import { RemoveProjectCover, UploadProjectCover } from "./application/project/UploadProjectCover";
import { Notifier } from "./application/notification/Notifier";
import { GetNotificationSettings, UpdateNotificationSettings } from "./application/notification/NotificationSettingsUseCases";
import { ConsoleMailer } from "./infrastructure/mail/ConsoleMailer";
import { NodemailerMailer } from "./infrastructure/mail/NodemailerMailer";
import { TypeOrmNotificationSettingsRepository } from "./infrastructure/repositories/TypeOrmNotificationSettingsRepository";
import { SettingsController } from "./presentation/http/controllers/SettingsController";
import { AddLead } from "./application/lead/AddLead";
import { CreateLead } from "./application/lead/CreateLead";
import { DeleteLead } from "./application/lead/DeleteLead";
import { ListLeads } from "./application/lead/ListLeads";
import { MoveLeadStage } from "./application/lead/MoveLeadStage";
import { UpdateLead } from "./application/lead/UpdateLead";
import { AcceptInvite, VerifyInvite } from "./application/team/AcceptInvite";
import { GetRolesMatrix } from "./application/team/GetRolesMatrix";
import { InviteMember } from "./application/team/InviteMember";
import { ListActivity } from "./application/team/ListActivity";
import { ListMembers } from "./application/team/ListMembers";
import { ListInvites, ResendInvite, RevokeInvite } from "./application/team/ManageInvites";
import { RemoveMember } from "./application/team/RemoveMember";
import { UpdateMember } from "./application/team/UpdateMember";
import { CreateUser } from "./application/user/CreateUser";
import { SeedInitialUser } from "./application/user/SeedInitialUser";
import { env } from "./config/env";
import { ConsoleInviteLinkSender } from "./infrastructure/auth/ConsoleInviteLinkSender";
import { ConsoleResetLinkSender } from "./infrastructure/auth/ConsoleResetLinkSender";
import { CryptoTokenService } from "./infrastructure/auth/CryptoTokenService";
import { PgSessionRevoker } from "./infrastructure/auth/PgSessionRevoker";
import { ScryptPasswordHasher } from "./infrastructure/auth/ScryptPasswordHasher";
import { createSessionStore } from "./infrastructure/auth/sessionStore";
import { TypeOrmClientRepository } from "./infrastructure/repositories/TypeOrmClientRepository";
import { TypeOrmPostRepository } from "./infrastructure/repositories/TypeOrmPostRepository";
import { TypeOrmProjectRepository } from "./infrastructure/repositories/TypeOrmProjectRepository";
import { LocalFileStorage } from "./infrastructure/storage/LocalFileStorage";
import { R2FileStorage } from "./infrastructure/storage/R2FileStorage";
import { TypeOrmLeadRepository } from "./infrastructure/repositories/TypeOrmLeadRepository";
import { TypeOrmInviteRepository } from "./infrastructure/repositories/TypeOrmInviteRepository";
import { TypeOrmTeamActivityRepository } from "./infrastructure/repositories/TypeOrmTeamActivityRepository";
import { TypeOrmPasswordResetRepository } from "./infrastructure/repositories/TypeOrmPasswordResetRepository";
import { TypeOrmUserRepository } from "./infrastructure/repositories/TypeOrmUserRepository";
import {
  CreateWorkProject,
  CreateWorkTask,
  DeleteWorkProject,
  DeleteWorkTask,
  GetWorkProject,
  ListAssignees,
  ListWorkProjects,
  ListWorkTasks,
  MoveWorkTask,
  UpdateWorkProject,
  UpdateWorkTask,
} from "./application/work/WorkUseCases";
import { TypeOrmWorkRepository } from "./infrastructure/repositories/TypeOrmWorkRepository";
import { WorkController } from "./presentation/http/controllers/WorkController";
import { createPassport } from "./presentation/http/auth/passport";
import { AuthController } from "./presentation/http/controllers/AuthController";
import { DashboardController } from "./presentation/http/controllers/DashboardController";
import { ClientController } from "./presentation/http/controllers/ClientController";
import { PostController } from "./presentation/http/controllers/PostController";
import { ProjectController } from "./presentation/http/controllers/ProjectController";
import { TeamController } from "./presentation/http/controllers/TeamController";
import { LeadController } from "./presentation/http/controllers/LeadController";

/** Composition root — the only place that knows concrete implementations. */
export function buildContainer(dataSource: DataSource) {
  const leadRepository = new TypeOrmLeadRepository(dataSource);
  const projectRepository = new TypeOrmProjectRepository(dataSource);
  const postRepository = new TypeOrmPostRepository(dataSource);
  const postProjects = new PostProjects(projectRepository);
  const clientRepository = new TypeOrmClientRepository(dataSource);
  const storage = env.r2 ? new R2FileStorage(env.r2) : new LocalFileStorage(env.uploadDir);
  const userRepository = new TypeOrmUserRepository(dataSource);
  const passwordResetRepository = new TypeOrmPasswordResetRepository(dataSource);
  const inviteRepository = new TypeOrmInviteRepository(dataSource);
  const activityRepository = new TypeOrmTeamActivityRepository(dataSource);
  const workRepository = new TypeOrmWorkRepository(dataSource);
  const notificationSettings = new TypeOrmNotificationSettingsRepository(dataSource);
  const mailer = env.smtp ? new NodemailerMailer(env.smtp) : new ConsoleMailer();
  const notifier = new Notifier(mailer, notificationSettings, env.appUrl);
  const hasher = new ScryptPasswordHasher();
  const tokens = new CryptoTokenService();
  const sessions = new PgSessionRevoker(dataSource);
  const inviteSender = new ConsoleInviteLinkSender(env.appUrl);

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
      sessions,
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
        new CreateLead(leadRepository, notifier),
        new ListLeads(leadRepository),
        new MoveLeadStage(leadRepository),
        new AddLead(leadRepository),
        new UpdateLead(leadRepository),
        new DeleteLead(leadRepository),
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
      post: new PostController({
        list: new ListPosts(postRepository, postProjects),
        get: new GetPost(postRepository, postProjects),
        create: new CreatePost(postRepository, postProjects),
        update: new UpdatePost(postRepository, postProjects),
        remove: new DeletePost(postRepository, storage),
        uploadImage: new UploadPostImage(storage),
        uploadCover: new UploadPostCover(postRepository, storage, postProjects),
        removeCover: new RemovePostCover(postRepository, storage, postProjects),
      }),
      client: new ClientController({
        list: new ListClients(clientRepository),
        create: new CreateClient(clientRepository),
        update: new UpdateClient(clientRepository),
        remove: new DeleteClient(clientRepository, storage),
        reorder: new ReorderClients(clientRepository),
        uploadLogo: new UploadClientLogo(clientRepository, storage),
        removeLogo: new RemoveClientLogo(clientRepository, storage),
      }),
      work: new WorkController({
        listProjects: new ListWorkProjects(workRepository),
        getProject: new GetWorkProject(workRepository),
        createProject: new CreateWorkProject(workRepository, userRepository),
        updateProject: new UpdateWorkProject(workRepository, userRepository),
        deleteProject: new DeleteWorkProject(workRepository),
        assignees: new ListAssignees(userRepository),
        listTasks: new ListWorkTasks(workRepository),
        createTask: new CreateWorkTask(workRepository, userRepository, notifier),
        updateTask: new UpdateWorkTask(workRepository, userRepository, notifier),
        moveTask: new MoveWorkTask(workRepository),
        deleteTask: new DeleteWorkTask(workRepository),
      }),
      settings: new SettingsController({
        getNotifications: new GetNotificationSettings(notificationSettings),
        updateNotifications: new UpdateNotificationSettings(notificationSettings),
      }),
      dashboard: new DashboardController(new GetDashboard(leadRepository)),
      auth: new AuthController(
        useCases.requestPasswordReset,
        useCases.resetPassword,
        new VerifyInvite(inviteRepository, tokens),
        new AcceptInvite(userRepository, inviteRepository, activityRepository, tokens, createUser),
      ),
      team: new TeamController({
        listMembers: new ListMembers(userRepository, inviteRepository),
        updateMember: new UpdateMember(userRepository, inviteRepository, activityRepository, sessions),
        removeMember: new RemoveMember(userRepository, activityRepository, sessions),
        listInvites: new ListInvites(inviteRepository),
        invite: new InviteMember(userRepository, inviteRepository, activityRepository, tokens, inviteSender),
        resendInvite: new ResendInvite(inviteRepository, activityRepository, tokens, inviteSender),
        revokeInvite: new RevokeInvite(inviteRepository, activityRepository),
        roles: new GetRolesMatrix(),
        activity: new ListActivity(activityRepository),
      }),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
