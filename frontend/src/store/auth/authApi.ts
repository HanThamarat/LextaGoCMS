import { api } from "../api";
import type { AcceptInviteRequest, InviteInfo, LoginRequest, Session } from "./types";

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    me: build.query<Session, void>({
      query: () => "/auth/me",
      providesTags: ["Session"],
    }),
    login: build.mutation<Session, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      // Seed the `me` cache so the admin guard doesn't refetch right after sign-in
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(authApi.util.upsertQueryData("me", undefined, data));
        } catch {
          // failed sign-in — the form reads the error from the mutation state
        }
      },
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      // Drop every cached admin response — the next user must not see it
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        // Even if the request failed, forget the cached session client-side
        await queryFulfilled.catch(() => undefined);
        dispatch(api.util.resetApiState());
      },
    }),
    forgotPassword: build.mutation<{ ok: true }, { email: string; locale: string }>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),
    /** public — who a team-invite link is for (400 `invalid_invite_token` when it can't be used). */
    verifyInvite: build.query<InviteInfo, string>({
      query: (token) => ({ url: "/auth/invite", params: { token } }),
    }),
    /** Creates the account and signs the new member in. */
    acceptInvite: build.mutation<Session, AcceptInviteRequest>({
      query: (body) => ({ url: "/auth/accept-invite", method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(authApi.util.upsertQueryData("me", undefined, data));
        } catch {
          // invalid link / weak password — the form reads the error from the mutation state
        }
      },
    }),
    resetPassword: build.mutation<{ ok: true }, { token: string; password: string }>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),
  }),
});

export const {
  useMeQuery,
  useLoginMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyInviteQuery,
  useAcceptInviteMutation,
} = authApi;
