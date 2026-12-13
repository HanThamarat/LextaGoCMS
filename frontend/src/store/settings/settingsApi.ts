import { api } from "../api";
import type { NotificationSettings } from "./types";

export const settingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Needs settings:manage (owner). */
    getNotificationSettings: build.query<NotificationSettings, void>({
      query: () => "/settings/notifications",
      transformResponse: (res: { notifications: NotificationSettings }) => res.notifications,
      providesTags: ["Settings"],
    }),
    updateNotificationSettings: build.mutation<NotificationSettings, Partial<NotificationSettings>>({
      query: (body) => ({ url: "/settings/notifications", method: "PATCH", body }),
      transformResponse: (res: { notifications: NotificationSettings }) => res.notifications,
      invalidatesTags: ["Settings"],
    }),
  }),
});

export const { useGetNotificationSettingsQuery, useUpdateNotificationSettingsMutation } = settingsApi;
