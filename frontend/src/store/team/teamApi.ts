import { api } from "../api";
import type { ActivityPage, Invite, InviteInput, Member, MemberChanges, MemberList, RolesMatrix } from "./types";

/** Every team change can move seats, the invite list and the activity log — refetch all three. */
const TEAM_TAGS = ["Member", "Invite", "Activity"] as const;

export const teamApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** All members + seat usage (the table filters by search client-side). */
    listMembers: build.query<MemberList, void>({
      query: () => "/team/members",
      providesTags: ["Member"],
    }),
    listInvites: build.query<Invite[], void>({
      query: () => "/team/invites",
      transformResponse: (res: { invites: Invite[] }) => res.invites,
      providesTags: ["Invite"],
    }),
    rolesMatrix: build.query<RolesMatrix, void>({
      query: () => "/team/roles",
      providesTags: ["Roles"],
    }),
    /** Newest first. Ask for a bigger `limit` to "load more". */
    listActivity: build.query<ActivityPage, number>({
      query: (limit) => ({ url: "/team/activity", params: { limit } }),
      providesTags: ["Activity"],
    }),
    inviteMember: build.mutation<Invite, InviteInput>({
      query: (body) => ({ url: "/team/invites", method: "POST", body }),
      transformResponse: (res: { invite: Invite }) => res.invite,
      invalidatesTags: [...TEAM_TAGS],
    }),
    resendInvite: build.mutation<Invite, string>({
      query: (id) => ({ url: `/team/invites/${id}/resend`, method: "POST" }),
      transformResponse: (res: { invite: Invite }) => res.invite,
      invalidatesTags: [...TEAM_TAGS],
    }),
    revokeInvite: build.mutation<void, string>({
      query: (id) => ({ url: `/team/invites/${id}`, method: "DELETE" }),
      invalidatesTags: [...TEAM_TAGS],
    }),
    updateMember: build.mutation<Member, { id: string } & MemberChanges>({
      query: ({ id, ...body }) => ({ url: `/team/members/${id}`, method: "PATCH", body }),
      transformResponse: (res: { member: Member }) => res.member,
      invalidatesTags: [...TEAM_TAGS],
    }),
    removeMember: build.mutation<void, string>({
      query: (id) => ({ url: `/team/members/${id}`, method: "DELETE" }),
      invalidatesTags: [...TEAM_TAGS],
    }),
  }),
});

export const {
  useListMembersQuery,
  useListInvitesQuery,
  useRolesMatrixQuery,
  useListActivityQuery,
  useInviteMemberMutation,
  useResendInviteMutation,
  useRevokeInviteMutation,
  useUpdateMemberMutation,
  useRemoveMemberMutation,
} = teamApi;
