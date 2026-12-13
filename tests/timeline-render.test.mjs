import test from "node:test";
import assert from "node:assert/strict";
import { loadBenchData } from "../scripts/load-data.mjs";
import { releasesSlimData, timelineCohorts, tlEvtHtml } from "../scripts/build-benchmarks-hub.mjs";

const db = loadBenchData();
const slim = releasesSlimData(db);
const release = id => slim.releases.find(row => row.i === id);

test("GPT-6.3 timeline carries the official DOM score and separate task cost", () => {
  const row = release("gpt-6-3-astra");
  const terminal = row.e.find(item => item.i === "terminalbench");
  assert.equal(terminal.val, 67.3);
  assert.equal(terminal.cost.value, 4.4);
  assert.equal(row.e.length, 8);
});

test("AlphaFold context fact is absent from timeline and chips use friendly short labels", () => {
  const row = release("alphafold-kinome");
  assert.equal(row.e.length, 4);
  const text = row.e.map(item => `${item.n} ${item.s}`).join(" ");
  assert.doesNotMatch(text, /pre-existing|human-unseen-sites-topk|AlphaFold Kinome Kinase Rank/);
  assert.match(text, /Kinase Rank Human unseen sites Top 12/);
  assert.match(text, /Site Trust Top four trust tiers ≈80%/);
  const html = tlEvtHtml(db, db.releases.find(item => item.id === "alphafold-kinome"));
  assert.doesNotMatch(html, /pre-existing-unknown-phosphate-site-fraction/);
});

test("PSIVal keeps effort groups distinct without repeating the same label", () => {
  const row = release("psival");
  const owners = [...new Set(row.e.map(item => item.o).filter(Boolean))];
  assert.ok(owners.includes("Muse Spark 1.3 · max"));
  assert.ok(owners.includes("Muse Spark 1.3 · xhigh"));
  assert.ok(owners.every(owner => !/· max · max/.test(owner)));
  assert.ok(row.e.some(item => item.n.startsWith("Avg pass")));
});

test("timeline cohorts are compact, unique, and carry rank direction", () => {
  const cohorts = timelineCohorts(db);
  assert.equal(new Set(cohorts.list.map(item => item.k)).size, cohorts.list.length);
  const alpha = release("alphafold-kinome").e.find(item => item.n.includes("Human unseen sites"));
  const option = cohorts.list.find(item => item.k === alpha.cohort);
  assert.equal(option.d, "lower");
  assert.ok(option.n.includes("Human unseen sites"));
});
