import type { LineChange } from "@signstage/shared";
import type { Caption } from "../useAudienceRoom";

/** The demo is one clock. Everything on screen is worked out from the time (ms), so it can pause and jump. */
export const TITLE = "Deaf culture: an introduction";
export const ROOM = "BDJW";
export const DEMO_MS = 72_000;

export const STEPS = [
  { name: "Prepare", at: 0 },
  { name: "Rehearse", at: 8_000 },
  { name: "Share", at: 25_500 },
  { name: "Present", at: 34_000 },
  { name: "Answer", at: 52_500 },
] as const;
export type StepName = (typeof STEPS)[number]["name"];

const NARRATION: [number, string][] = [
  [0, "Add your slides. Saigai reads the names and terms on them."],
  [8_000, "Want to practise first? Sign a slide and see what IRIS 5 writes."],
  [18_500, "IRIS wrote “deaf”. Your slides say “Deaf”, so Saigai fixes it."],
  [22_500, "A name still wrong? Correct it once and Saigai remembers."],
  [25_500, "Go live, with or without rehearsing. People join on their phones."],
  [34_000, "The presenter signs on stage. Saigai watches through the camera."],
  [38_000, "Saigai turns the signing into English, live."],
  [41_500, "Then it says each line out loud. This is the voice the room hears."],
  [46_000, "Everyone also reads the same words on their own phone."],
  [52_500, "Now someone has a question. They tap Raise hand and speak."],
  [62_000, "The presenter reads the question on their screen."],
  [66_500, "They answer in ASL, and Saigai speaks it to the room again."],
];

/** The newest entry at or before t. */
const latest = <T,>(entries: readonly (readonly [number, T])[], t: number): T | undefined => entries.filter(([at]) => at <= t).at(-1)?.[1];

export const narrationAt = (t: number) => latest(NARRATION, t) ?? "";
export const stepAt = (t: number) => STEPS.filter((s) => s.at <= t).length - 1;

/** A press on a control shows just before and after it happens. */
export const pressed = (t: number, at: number) => t >= at - 700 && t < at + 350;

export const prepareAt = (t: number) => ({
  slides: Math.max(0, Math.min(6, Math.floor((t - 200) / 450))),
  terms: ["ASL", "English", "Fingerspelling"].slice(0, Math.max(0, Math.floor((t - 3_600) / 700))),
});

// ---- Rehearse: a line and its fix from a recorded IRIS 5 run of the same footage.
export const TAKE = { start: 9_200, stop: 17_000, result: 18_500, correct: 22_500 };
const RAW = "It's important to be involved in the deaf community as a deaf person, to understand and communicate with other deaf";
const DEAF: LineChange = { from: "deaf", to: "Deaf", reason: "glossary" };
export const TAKE_LINE = { raw: RAW, text: RAW.replaceAll("deaf", "Deaf"), changes: [DEAF, DEAF, DEAF] };

export function takeAt(t: number) {
  const phase = t < TAKE.start ? "ready" : t < TAKE.stop ? "signing" : t < TAKE.result ? "translating" : "done";
  const words = RAW.split(" ");
  const heard = phase === "signing" || phase === "translating" ? words.slice(0, Math.max(0, Math.floor((t - 11_000) / 300))).join(" ") : "";
  return { phase, heard } as const;
}

// ---- Share
export const SHARE = { open: 26_000, typing: 28_000, joined: 31_500 };
export const shareAt = (t: number) => ({
  code: ROOM.slice(0, Math.max(0, Math.min(4, Math.floor((t - SHARE.typing) / 450)))),
  joined: t >= SHARE.joined,
  people: Math.max(0, Math.min(24, 1 + Math.floor((t - SHARE.joined) / 70))),
});

// ---- Present: the presenter's screen first, then the same moment from the audience.
type Cue = { id: string; text: string; speak: number; end: number };
export const CUES: Cue[] = [
  { id: "a", text: "Deaf", speak: 41_500, end: 42_200 },
  { id: "b", text: "culture includes beliefs, values, traditions, heritage, and shared experiences.", speak: 43_000, end: 48_000 },
];
const PREVIEW: [number, string][] = [
  [36_000, "Deaf culture,"],
  [38_000, "Deaf culture, beliefs, and values."],
  [41_500, ""],
];
export const previewAt = (t: number) => latest(PREVIEW, t) ?? "";
export const spokenAt = (t: number) => CUES.filter((c) => t >= c.speak);
export const captionsAt = (t: number) => spokenAt(t).map((c) => ({ lineId: c.id, text: c.text }) as Caption);
export const speakingAt = (t: number) => CUES.find((c) => t >= c.speak && t < c.end)?.id;

// ---- Answer: no signing and no voice while the audience asks.
export const ASK = { raise: 54_500, listen: 55_200, sent: 61_300 };
const QUESTION = "How can hearing parents start learning sign language with their child?";
export function questionAt(t: number): { text: string; sent: boolean } | undefined {
  if (t < ASK.listen) return undefined;
  return { text: QUESTION.split(" ").slice(0, Math.max(0, Math.floor((t - ASK.listen - 600) / 430))).join(" "), sent: t >= ASK.sent };
}

/** Whose screen the viewer is looking at. */
export type Shot = "presenting" | "watching" | "asking" | "reading";
export const shotAt = (t: number): Shot => (t < 46_000 ? "presenting" : t < 52_500 ? "watching" : t < 62_000 ? "asking" : "reading");

// ---- Media: where the video and the voice recording should be at time t (seconds), or undefined when not playing.
export function videoAt(t: number): number | undefined {
  if (t >= TAKE.start && t < TAKE.result) return 34 + (Math.min(t, TAKE.stop) - TAKE.start) / 1000;
  if (t >= 34_300 && t < 52_500) return 1 + (t - 34_300) / 1000;
  return undefined;
}
/** voice.mp3 holds the recorded lines, starting at 0 and 2 seconds. */
const VOICE_START: Record<string, number> = { a: 0, b: 2 };
export function voiceAt(t: number): number | undefined {
  const cue = CUES.find((c) => t >= c.speak && t < c.end);
  return cue && (VOICE_START[cue.id] ?? 0) + (t - cue.speak) / 1000;
}
