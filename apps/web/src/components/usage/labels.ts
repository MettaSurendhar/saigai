/** Plain names for the usage events shown on /usage. */
export const FEATURE_LABELS: Record<string, string> = {
  page_view: "Opened a page",
  theme_toggle: "Switched light or dark mode",
  talk_created: "Created a talk",
  talk_deleted: "Deleted a talk",
  slides_uploaded: "Added slides",
  rehearse_take: "Practice take",
  correction_saved: "Corrected a line",
  rule_added: "Added a dictionary rule",
  voice_preview: "Previewed a voice",
  listen_mode: "Chose room or personal listening",
  test_sound: "Played the test sound",
  caption_screen_open: "Opened the caption screen",
  live_start: "Started presenting",
  live_end: "Ended a live talk",
  hold: "Held or resumed the voice",
  drop: "Dropped a line",
  typed_line: "Typed a line to speak",
  copy_link: "Copied the audience link",
  transcript_download: "Downloaded the transcript",
  room_question: "Took a question from the room microphone",
  audience_join: "Joined as audience",
  raise_hand: "Raised a hand",
  question_sent: "Asked a question",
  // Recorded by the server.
  room_opened: "Live room opened",
  line_voiced: "Line spoken to the room",
  question_received: "Question captioned for the presenter",
  sign_speak_session: "Sign-Speak session started",
  limit_reached: "Hit a daily limit",
  audience_join_server: "Audience device connected",
  caption_screen_joined: "Caption screen connected",
};

export const featureLabel = (type: string) => FEATURE_LABELS[type] ?? type.replace(/_/g, " ");

export const DEVICE_LABELS: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };

/** Plain names for the screens in "Time by screen". */
const SCREEN_LABELS: Record<string, string> = {
  "/": "Home",
  "/demo": "Watch the demo",
  "/about": "About",
  "/p/:id/rehearse": "Rehearse",
  "/p/:id/live": "Go live (presenter)",
  "/r/:code": "Listening to a talk (audience)",
  "/r/:code/screen": "Caption screen",
};
export const screenLabel = (page: string) => SCREEN_LABELS[page] ?? page;

/** 45 s, 12 min, 1 h 5 min. */
export function duration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${nf.format(Math.floor(minutes / 60))} h${rest ? ` ${rest} min` : ""}`;
}

const nf = new Intl.NumberFormat();
export const num = (n: number) => nf.format(n);
