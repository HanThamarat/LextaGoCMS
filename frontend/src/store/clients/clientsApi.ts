import { api } from "../api";
import type { Client, ClientInput } from "./types";

const unwrap = (res: { client: Client }) => res.client;

export const clientsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listClients: build.query<Client[], void>({
      query: () => "/clients",
      transformResponse: (res: { clients: Client[] }) => res.clients,
      providesTags: ["Client"],
    }),
    createClient: build.mutation<Client, ClientInput>({
      query: (body) => ({ url: "/clients", method: "POST", body }),
      transformResponse: unwrap,
      invalidatesTags: ["Client"],
    }),
    updateClient: build.mutation<Client, { id: string } & Partial<ClientInput>>({
      query: ({ id, ...body }) => ({ url: `/clients/${id}`, method: "PATCH", body }),
      transformResponse: unwrap,
      // Optimistic for the table's Visible toggle
      async onQueryStarted({ id, ...changes }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          clientsApi.util.updateQueryData("listClients", undefined, (draft) => {
            const c = draft.find((x) => x.id === id);
            if (c && changes.visible !== undefined) c.visible = changes.visible;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Client"],
    }),
    deleteClient: build.mutation<void, string>({
      query: (id) => ({ url: `/clients/${id}`, method: "DELETE" }),
      invalidatesTags: ["Client"],
    }),
    reorderClients: build.mutation<Client[], string[]>({
      query: (ids) => ({ url: "/clients/order", method: "PUT", body: { ids } }),
      transformResponse: (res: { clients: Client[] }) => res.clients,
      async onQueryStarted(ids, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          clientsApi.util.updateQueryData("listClients", undefined, (draft) => {
            const byId = new Map(draft.map((c) => [c.id, c]));
            return ids.map((id) => byId.get(id)).filter((c): c is Client => Boolean(c));
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(clientsApi.util.upsertQueryData("listClients", undefined, data));
        } catch {
          patch.undo();
        }
      },
    }),
    /** multipart, field `file` — PNG/JPG ≤ 2 MB. */
    uploadClientLogo: build.mutation<Client, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `/clients/${id}/logo`, method: "POST", body };
      },
      transformResponse: unwrap,
      invalidatesTags: ["Client"],
    }),
    removeClientLogo: build.mutation<Client, string>({
      query: (id) => ({ url: `/clients/${id}/logo`, method: "DELETE" }),
      transformResponse: unwrap,
      invalidatesTags: ["Client"],
    }),
  }),
});

export const {
  useListClientsQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
  useReorderClientsMutation,
  useUploadClientLogoMutation,
  useRemoveClientLogoMutation,
} = clientsApi;
