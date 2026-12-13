import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * The one RTK Query API. Every backend call goes through here — feature files add endpoints with
 * `api.injectEndpoints` (see store/auth/authApi.ts, store/leads/leadsApi.ts). No `fetch` in components.
 * Same-origin `/api` is rewritten to the backend in next.config.ts; `include` sends the session cookie.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api", credentials: "include" }),
  tagTypes: ["Session", "Lead", "Project", "Post", "Client", "Dashboard", "Member", "Invite", "Roles", "Activity", "WorkProject", "WorkTask", "Settings"],
  endpoints: () => ({}),
});
