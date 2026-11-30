import { test } from "node:test";
import assert from "node:assert/strict";
import { enqueue, move, playNext, queueLength, removeAt, revive, shift, type QueueItem } from "../lib/queue.ts";

const song = (id: number, duration = 200) => ({ id, title: `s${id}`, artist: "a", album: "", duration, art: null, store: null, kind: "lines" as const });
const titles = (q: QueueItem[]) => q.map((x) => x.song.title);

test("adds to the end, or plays next at the front", () => {
  let q: QueueItem[] = [];
  q = enqueue(q, song(1), "a"); q = enqueue(q, song(2), "b"); q = playNext(q, song(3), "c");
  assert.deepEqual(titles(q), ["s3", "s1", "s2"]);
});

test("the same song can be queued twice and removed once", () => {
  let q = enqueue(enqueue([], song(1), "a"), song(1), "b");
  q = removeAt(q, "a");
  assert.deepEqual(q.map((x) => x.key), ["b"]);
});

test("moves entries up and down, ignoring the ends", () => {
  const q = [song(1), song(2), song(3)].reduce<QueueItem[]>((q, s, i) => enqueue(q, s, String(i)), []);
  assert.deepEqual(titles(move(q, "2", -1)), ["s1", "s3", "s2"]);
  assert.deepEqual(titles(move(q, "0", 1)), ["s2", "s1", "s3"]);
  assert.equal(move(q, "0", -1), q);
  assert.equal(move(q, "2", 1), q);
  assert.equal(move(q, "nope", 1), q);
});

test("shift takes the front song", () => {
  const [s, rest] = shift(enqueue(enqueue([], song(1), "a"), song(2), "b"));
  assert.equal(s?.title, "s1"); assert.deepEqual(titles(rest), ["s2"]);
  assert.deepEqual(shift([]), [null, []]);
});

test("revive keeps only well-formed entries from storage", () => {
  assert.deepEqual(revive("x"), []);
  const good = { key: "k", song: song(4) };
  assert.deepEqual(revive([good, null, { key: 1 }, { key: "z", song: { title: 3 } }]), [good]);
});

test("adds up how long the queue runs", () => {
  assert.equal(queueLength(enqueue(enqueue([], song(1, 100), "a"), song(2, 50), "b")), 150);
});
