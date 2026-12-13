import test from "node:test";
import assert from "node:assert/strict";
import { timelineDataReference, stableTimelineDataPath } from "../scripts/timeline-cache.mjs";

test("timeline data uses a stable path with a content hash query", () => {
  const a = timelineDataReference('{"v":1}');
  const b = timelineDataReference('{"v":2}');
  assert.equal(a.stable, "data.json");
  assert.equal(a.file, `data.json?v=${a.hash}`);
  assert.notEqual(a.hash, b.hash);
  assert.equal(stableTimelineDataPath(a.file), "data.json");
  assert.equal(stableTimelineDataPath("data.oldhash.json"), "data.oldhash.json");
});

test("stable fallback strips the hash query while preserving legacy hashed paths", () => {
  const old = "data.c5e132c0e6.json";
  const fallback = stableTimelineDataPath(old);
  assert.equal(fallback, old);
  assert.equal(stableTimelineDataPath("data.json?v=oldhash"), "data.json");
});
