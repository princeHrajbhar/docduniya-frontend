/** A visit time in the clinic's time zone, e.g. "Mon, 7 Dec, 9:30 am". */
export const whenLabel = (iso: string, timeZone = "Asia/Kolkata") =>
  new Date(iso).toLocaleString("en-IN", { timeZone, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const todayIn = (timeZone = "Asia/Kolkata") => new Date().toLocaleDateString("en-CA", { timeZone });
