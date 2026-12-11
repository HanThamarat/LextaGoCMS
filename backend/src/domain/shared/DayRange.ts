/** Inclusive range of calendar days (`YYYY-MM-DD`) in a time zone — used for dashboard stats. */
export interface DayRange {
  from: string;
  to: string;
  timeZone: string;
}

/** The studio works on Bangkok time — dashboard days start at midnight here. */
export const STUDIO_TIME_ZONE = "Asia/Bangkok";
