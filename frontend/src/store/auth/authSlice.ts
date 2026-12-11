import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authApi } from "./authApi";
import type { Access, Area, Session } from "./types";

type AuthState = { session: Session | null };

const initialState: AuthState = { session: null };

/** Current admin session — filled from login / me, cleared on logout or a 401 from me. */
export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionCleared: (state) => {
      state.session = null;
    },
  },
  extraReducers: (builder) => {
    const setSession = (state: AuthState, { payload }: PayloadAction<Session>) => {
      state.session = payload;
    };
    builder
      .addMatcher(authApi.endpoints.login.matchFulfilled, setSession)
      .addMatcher(authApi.endpoints.acceptInvite.matchFulfilled, setSession)
      .addMatcher(authApi.endpoints.me.matchFulfilled, setSession)
      .addMatcher(authApi.endpoints.me.matchRejected, (state, { meta }) => {
        if (!meta.condition) state.session = null;
      })
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.session = null;
      });
  },
  selectors: {
    selectSession: (state) => state.session,
    selectCurrentUser: (state) => state.session?.user ?? null,
  },
});

export const { sessionCleared } = authSlice.actions;
export const { selectSession, selectCurrentUser } = authSlice.selectors;

/** Same rule as backend `can()`: manage implies view. */
export const selectCan = (state: { auth: AuthState }, area: Area, access: Access = "view") => {
  const granted = state.auth.session?.permissions[area];
  return granted ? access === "view" || granted === "manage" : false;
};
