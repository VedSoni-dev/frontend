// The up-next queue: songs waiting to play, in order. Pure (no browser), so it's tested on its own.
import type { Song } from "./client";

export type QueueItem = { key: string; song: Song };

let n = 0;
/** A key for a queued song: the same song can be queued twice, so the key is per entry, not per song. */
export const queueKey = (s: Song) => `${s.id}-${Date.now().toString(36)}-${(n++).toString(36)}`;

export const enqueue = (q: QueueItem[], s: Song, key = queueKey(s)): QueueItem[] => [...q, { key, song: s }];
/** Put a song first, to play right after the current one. */
export const playNext = (q: QueueItem[], s: Song, key = queueKey(s)): QueueItem[] => [{ key, song: s }, ...q];
export const removeAt = (q: QueueItem[], key: string): QueueItem[] => q.filter((x) => x.key !== key);

/** Move an entry up (-1) or down (+1); out of range leaves the queue as it is. */
export function move(q: QueueItem[], key: string, d: number): QueueItem[] {
  const i = q.findIndex((x) => x.key === key), j = i + d;
  if (i < 0 || j < 0 || j >= q.length) return q;
  const r = [...q]; [r[i], r[j]] = [r[j], r[i]]; return r;
}

/** Take the next song off the front: [the song or null, the rest]. */
export function shift(q: QueueItem[]): [Song | null, QueueItem[]] {
  return q.length ? [q[0].song, q.slice(1)] : [null, q];
}

/** A queue read back from storage: keep only entries that look like songs. */
export function revive(v: unknown): QueueItem[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is QueueItem => !!x && typeof x.key === "string" && !!x.song && typeof x.song.title === "string" && typeof x.song.id === "number");
}

/** How long the queue runs, in seconds. */
export const queueLength = (q: QueueItem[]) => q.reduce((t, x) => t + (x.song.duration || 0), 0);
