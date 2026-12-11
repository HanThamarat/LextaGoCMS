import { api } from "../api";
import type { CreateLeadRequest, Lead, LeadSource, LeadStage } from "./types";

export const leadsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Admin — leads:view. */
    listLeads: build.query<Lead[], { source?: LeadSource; stage?: LeadStage } | void>({
      query: (params) => ({ url: "/leads", params: params ?? undefined }),
      transformResponse: (res: { leads: Lead[] }) => res.leads,
      providesTags: ["Lead"],
    }),
    /** Public — "Quick brief" form. */
    createLead: build.mutation<{ lead: { id: string; created_at: string } }, CreateLeadRequest>({
      query: (body) => ({ url: "/leads", method: "POST", body }),
      invalidatesTags: ["Lead", "Dashboard"],
    }),
  }),
});

export const { useListLeadsQuery, useCreateLeadMutation } = leadsApi;
