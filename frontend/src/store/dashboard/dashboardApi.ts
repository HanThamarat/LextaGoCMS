import { api } from "../api";
import type { Dashboard, DashboardRange } from "./types";

export const dashboardApi = api.injectEndpoints({
  endpoints: (build) => ({
    dashboard: build.query<Dashboard, DashboardRange>({
      query: (days) => ({ url: "/dashboard", params: { days } }),
      providesTags: ["Dashboard"],
    }),
  }),
});

export const { useDashboardQuery } = dashboardApi;
