import { api } from "../api";
import type { RootState } from "../store";
import type {
  TaskStatus,
  WorkPerson,
  WorkProject,
  WorkProjectInput,
  WorkProjectSummary,
  WorkTask,
  WorkTaskInput,
} from "./types";

export interface TaskQuery {
  projectId?: string;
  /** Calendar window, inclusive days. */
  from?: string;
  to?: string;
  mine?: boolean;
}

export interface MoveTaskArgs {
  id: string;
  status: TaskStatus;
  /** Drop position inside the column; omitted = top. */
  index?: number;
}

const WORK_TAGS = ["WorkProject", "WorkTask"] as const;

export const workApi = api.injectEndpoints({
  endpoints: (build) => ({
    listWorkProjects: build.query<WorkProjectSummary[], void>({
      query: () => "/work/projects",
      transformResponse: (res: { projects: WorkProjectSummary[] }) => res.projects,
      providesTags: ["WorkProject"],
    }),
    getWorkProject: build.query<WorkProject, string>({
      query: (id) => `/work/projects/${id}`,
      transformResponse: (res: { project: WorkProject }) => res.project,
      providesTags: ["WorkProject"],
    }),
    createWorkProject: build.mutation<WorkProject, WorkProjectInput>({
      query: (body) => ({ url: "/work/projects", method: "POST", body }),
      transformResponse: (res: { project: WorkProject }) => res.project,
      invalidatesTags: ["WorkProject"],
    }),
    updateWorkProject: build.mutation<WorkProject, { id: string } & Partial<WorkProjectInput>>({
      query: ({ id, ...body }) => ({ url: `/work/projects/${id}`, method: "PATCH", body }),
      transformResponse: (res: { project: WorkProject }) => res.project,
      invalidatesTags: ["WorkProject"],
    }),
    deleteWorkProject: build.mutation<void, string>({
      query: (id) => ({ url: `/work/projects/${id}`, method: "DELETE" }),
      invalidatesTags: [...WORK_TAGS],
    }),
    listWorkPeople: build.query<WorkPerson[], void>({
      query: () => "/work/people",
      transformResponse: (res: { people: WorkPerson[] }) => res.people,
    }),
    listWorkTasks: build.query<WorkTask[], TaskQuery>({
      query: ({ mine, ...params }) => ({ url: "/work/tasks", params: { ...params, ...(mine ? { mine: "1" } : {}) } }),
      transformResponse: (res: { tasks: WorkTask[] }) => res.tasks,
      providesTags: ["WorkTask"],
    }),
    createWorkTask: build.mutation<WorkTask, { projectId: string; status?: TaskStatus; dueDate?: string | null } & Partial<WorkTaskInput>>({
      query: ({ projectId, ...body }) => ({ url: `/work/projects/${projectId}/tasks`, method: "POST", body }),
      transformResponse: (res: { task: WorkTask }) => res.task,
      invalidatesTags: [...WORK_TAGS],
    }),
    updateWorkTask: build.mutation<WorkTask, { id: string } & Partial<WorkTaskInput>>({
      query: ({ id, ...body }) => ({ url: `/work/tasks/${id}`, method: "PATCH", body }),
      transformResponse: (res: { task: WorkTask }) => res.task,
      // Calendar drags change the date → patch every cached list right away, roll back on error
      async onQueryStarted({ id, ...patch }, { dispatch, getState, queryFulfilled }) {
        const args = workApi.util.selectCachedArgsForQuery(getState() as RootState, "listWorkTasks");
        const patches = args.map((arg) =>
          dispatch(
            workApi.util.updateQueryData("listWorkTasks", arg, (draft) => {
              const task = draft.find((x) => x.id === id);
              if (task) Object.assign(task, patch);
            }),
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: [...WORK_TAGS],
    }),
    deleteWorkTask: build.mutation<void, string>({
      query: (id) => ({ url: `/work/tasks/${id}`, method: "DELETE" }),
      invalidatesTags: [...WORK_TAGS],
    }),
    /** Drag a card. Optimistic in every cached list, rolled back on error. */
    moveWorkTask: build.mutation<WorkTask, MoveTaskArgs>({
      query: ({ id, ...body }) => ({ url: `/work/tasks/${id}/move`, method: "PATCH", body }),
      transformResponse: (res: { task: WorkTask }) => res.task,
      async onQueryStarted({ id, status, index }, { dispatch, getState, queryFulfilled }) {
        const args = workApi.util.selectCachedArgsForQuery(getState() as RootState, "listWorkTasks");
        const patches = args.map((arg) =>
          dispatch(
            workApi.util.updateQueryData("listWorkTasks", arg, (draft) => {
              const moved = draft.find((t) => t.id === id);
              if (!moved) return;
              const rest = draft.filter((t) => t.id !== id);
              const column = rest.filter((t) => t.projectId === moved.projectId && t.status === status);
              const target = column[Math.min(index ?? 0, column.length)];
              const at = target ? rest.indexOf(target) : rest.length;
              rest.splice(at, 0, { ...moved, status });
              draft.splice(0, draft.length, ...rest);
            }),
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: [...WORK_TAGS],
    }),
  }),
});

export const {
  useListWorkProjectsQuery,
  useGetWorkProjectQuery,
  useCreateWorkProjectMutation,
  useUpdateWorkProjectMutation,
  useDeleteWorkProjectMutation,
  useListWorkPeopleQuery,
  useListWorkTasksQuery,
  useCreateWorkTaskMutation,
  useUpdateWorkTaskMutation,
  useDeleteWorkTaskMutation,
  useMoveWorkTaskMutation,
} = workApi;
