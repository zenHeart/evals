import test from "node:test";
import assert from "node:assert/strict";
import { loadBenchData } from "../scripts/load-data.mjs";
import {
  autoBenchmarkReadiness,
  benchmarkReadiness,
  buildReadinessManifest,
  isSafeSlug,
  releaseReadiness,
} from "../scripts/content-readiness.mjs";

const source = { url: "https://example.com/model", kind: "official_release_blog" };
const model = {
  id: "demo",
  name: "Demo",
  variant: null,
  params: null,
  context_window: null,
  pricing: null,
  modalities: null,
  capability_summary: "A substantive model description.",
  key_traits: [],
};
const release = {
  id: "demo",
  release_title: "Demo",
  primary_sources: [source],
  source_url: source.url,
  models: [model],
  model_specs: [model],
  benchmark_evidence: [],
  evidence: [],
  retrieved_at: "2026-12-12",
  last_verified_at: "2026-12-12",
  status: "verified",
  notes: "Official release.",
  revisions: [],
};

test("URL-safe ids reject traversal and separators", () => {
  assert.equal(isSafeSlug("alphafold-kinome"), true);
  for (const value of ["../evil", "a/b", "/absolute", "A", "a_b", ""]) {
    assert.equal(isSafeSlug(value), false, value);
  }
});

test("complete zero-evidence release remains ready", () => {
  assert.equal(releaseReadiness(release).state, "ready");
});

test("source-free placeholder release is missing", () => {
  const placeholder = { ...release, primary_sources: [], source_url: null, notes: "PENDING PLACEHOLDER" };
  assert.equal(releaseReadiness(placeholder).state, "missing");
});

test("real content stays ready even when legacy template fields are absent", () => {
  const incomplete = { ...release, revisions: undefined };
  assert.equal(releaseReadiness(incomplete).state, "ready");
});

test("benchmark readiness preserves evidence fallback", () => {
  const row = {
    source_url: "https://example.com/evals",
    locator: { heading: "Results", quote_snippet: "A real score" },
  };
  assert.equal(benchmarkReadiness({ id: "empty" }, [row]).state, "fallback");
  assert.equal(autoBenchmarkReadiness("empty", [row]).state, "fallback");
  assert.equal(autoBenchmarkReadiness("../evil", [row]).state, "missing");
});

test("real repository samples keep intended readiness", () => {
  const db = loadBenchData();
  const manifest = buildReadinessManifest(db);
  assert.equal(manifest.releases["alphaproof-code"].state, "ready");
  assert.equal(manifest.releases["inkling-2-mini-base"].state, "ready");
  assert.equal(manifest.releases["vermeer"].state, "ready");
  assert.equal(manifest.releases["grok-4-20"].state, "missing");
  assert.equal(manifest.releases["qwen3-7-flash"].state, "missing");
  assert.equal(manifest.auto["3darena-modeling"].state, "fallback");
});

test("unstructured or identity-only records cannot create contentless pages", () => {
  const legacy = { ...release, models: ["Legacy Demo"], model_specs: ["Legacy Demo"], benchmark_evidence: [], evidence: [] };
  assert.equal(releaseReadiness(legacy).state, "missing");
  const withEvidence = {
    ...legacy,
    evidence: [{ source_url: "https://example.com/e", locator: { heading: "Results" } }],
  };
  assert.equal(releaseReadiness(withEvidence).state, "fallback");
  assert.equal(releaseReadiness({ ...release, evidence: [{}] }).state, "ready");
  const identityOnly = {
    ...release,
    model_specs: [{ ...model, capability_summary: null, key_traits: [], params: null, context_window: null, pricing: null }],
    evidence: [{}],
  };
  assert.equal(releaseReadiness(identityOnly).state, "missing");
  for (const empty of [{}, []]) {
    const emptySpecs = {
      ...release,
      model_specs: [{ ...model, capability_summary: null, key_traits: [], params: empty, context_window: empty, pricing: empty }],
      evidence: [],
    };
    assert.equal(releaseReadiness(emptySpecs).state, "missing");
  }
  const emptyIdentity = { ...release, model_specs: [{ ...model, id: "", name: "" }], evidence: [] };
  assert.equal(releaseReadiness(emptyIdentity).state, "missing");
  assert.equal(benchmarkReadiness({ id: "empty-metrics", summary: "", interpretation: "", metrics: [{}], official_sources: [{ url: "https://example.com" }] }).state, "missing");
});
