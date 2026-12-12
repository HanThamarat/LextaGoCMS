import { api } from "../api";
import type { RootState } from "../store";
import type { CreateLeadRequest, Lead, LeadBoard, LeadInput, LeadSource, LeadStage } from "./types";

const unwrap = (res: { lead: Lead }) => res.lead;

export interface MoveLeadArgs {
  id: string;
  stage: LeadStage;
  /** Drop position inside the column; omitted = top. */
  index?: number;
}

export const leadsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Admin — leads:view. Board order; `summary` follows the same source filter. */
    listLeads: build.query<LeadBoard, { source?: LeadSource } | void>({
      query: (params) => ({ url: "/leads", params: params ?? undefined }),
      providesTags: ["Lead"],
    }),
    /** Public — "Quick brief" form. */
    createLead: build.mutation<{ lead: { id: string; created_at: string } }, CreateLeadRequest>({
      query: (body) => ({ url: "/leads", method: "POST", body }),
      invalidatesTags: ["Lead", "Dashboard"],
    }),
    /** Admin "+ Add lead". */
    addLead: build.mutation<Lead, LeadInput & { stage?: LeadStage }>({
      query: (body) => ({ url: "/leads/manual", method: "POST", body }),
      transformResponse: unwrap,
      invalidatesTags: ["Lead", "Dashboard"],
    }),
    updateLead: build.mutation<Lead, { id: string } & Partial<LeadInput>>({
      query: ({ id, ...body }) => ({ url: `/leads/${id}`, method: "PATCH", body }),
      transformResponse: unwrap,
      invalidatesTags: ["Lead", "Dashboard"],
    }),
    deleteLead: build.mutation<void, string>({
      query: (id) => ({ url: `/leads/${id}`, method: "DELETE" }),
      invalidatesTags: ["Lead", "Dashboard"],
    }),
    /** Drag a card. Optimistic in every cached board (all / per-source), rolled back on error. */
    moveLead: build.mutation<Lead, MoveLeadArgs>({
      query: ({ id, ...body }) => ({ url: `/leads/${id}/stage`, method: "PATCH", body }),
      transformResponse: unwrap,
      async onQueryStarted({ id, stage, index }, { dispatch, getState, queryFulfilled }) {
        const args = leadsApi.util.selectCachedArgsForQuery(getState() as RootState, "listLeads");
        const patches = args.map((arg) =>
          dispatch(
            leadsApi.util.updateQueryData("listLeads", arg, (draft) => {
              const moved = draft.leads.find((l) => l.id === id);
              if (!moved) return;
              const rest = draft.leads.filter((l) => l.id !== id);
              const column = rest.filter((l) => l.stage === stage);
              column.splice(Math.min(index ?? 0, column.length), 0, { ...moved, stage });
              draft.leads = [...rest.filter((l) => l.stage !== stage), ...column];
            }),
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      // Summary (pipeline value, win rate) changes with the stage → refetch
      invalidatesTags: ["Lead", "Dashboard"],
    }),
  }),
});

export const {
  useListLeadsQuery,
  useCreateLeadMutation,
  useAddLeadMutation,
  useUpdateLeadMutation,
  useDeleteLeadMutation,
  useMoveLeadMutation,
} = leadsApi;
