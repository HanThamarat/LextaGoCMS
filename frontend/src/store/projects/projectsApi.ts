import { api } from "../api";
import type { Project, ProjectInput } from "./types";

type ProjectResponse = { project: Project };
const unwrap = (res: ProjectResponse) => res.project;

export const projectsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Every project in admin order — tabs filter client-side. */
    listProjects: build.query<Project[], void>({
      query: () => "/projects",
      transformResponse: (res: { projects: Project[] }) => res.projects,
      providesTags: ["Project"],
    }),
    createProject: build.mutation<Project, ProjectInput>({
      query: (body) => ({ url: "/projects", method: "POST", body }),
      transformResponse: unwrap,
      invalidatesTags: ["Project"],
    }),
    updateProject: build.mutation<Project, { id: string } & Partial<ProjectInput>>({
      query: ({ id, ...body }) => ({ url: `/projects/${id}`, method: "PATCH", body }),
      transformResponse: unwrap,
      // Optimistic for the table's Featured toggle; the edit drawer gets the same instant feedback
      async onQueryStarted({ id, ...changes }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          projectsApi.util.updateQueryData("listProjects", undefined, (draft) => {
            const p = draft.find((x) => x.id === id);
            if (p && "featured" in changes && changes.featured !== undefined) p.featured = changes.featured;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Project"],
    }),
    deleteProject: build.mutation<void, string>({
      query: (id) => ({ url: `/projects/${id}`, method: "DELETE" }),
      invalidatesTags: ["Project"],
    }),
    reorderProjects: build.mutation<Project[], string[]>({
      query: (ids) => ({ url: "/projects/order", method: "PUT", body: { ids } }),
      transformResponse: (res: { projects: Project[] }) => res.projects,
      async onQueryStarted(ids, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          projectsApi.util.updateQueryData("listProjects", undefined, (draft) => {
            const byId = new Map(draft.map((p) => [p.id, p]));
            return ids.map((id) => byId.get(id)).filter((p): p is Project => Boolean(p));
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(projectsApi.util.upsertQueryData("listProjects", undefined, data));
        } catch {
          patch.undo();
        }
      },
    }),
    /** multipart, field `file` — PNG/JPG ≤ 5 MB. */
    uploadProjectCover: build.mutation<Project, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `/projects/${id}/cover`, method: "POST", body };
      },
      transformResponse: unwrap,
      invalidatesTags: ["Project"],
    }),
    removeProjectCover: build.mutation<Project, string>({
      query: (id) => ({ url: `/projects/${id}/cover`, method: "DELETE" }),
      transformResponse: unwrap,
      invalidatesTags: ["Project"],
    }),
  }),
});

export const {
  useListProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useReorderProjectsMutation,
  useUploadProjectCoverMutation,
  useRemoveProjectCoverMutation,
} = projectsApi;
