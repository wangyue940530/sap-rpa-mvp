export const allowedActions = [
  "inspect_page",
  "open_tcode",
  "fill_field",
  "press_enter",
  "save",
  "read_status_bar"
] as const;

export type ActionName = (typeof allowedActions)[number];
