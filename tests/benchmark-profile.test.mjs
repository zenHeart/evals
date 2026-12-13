import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateProfile, profileAnchors, PROFILE_SECTIONS, PROFILE_TEMPLATE, PROFILE_TEMPLATE_V2 } from "../scripts/benchmark-profile.mjs";
import { toolClass, ledgerTops, ledgerLatest, renderProfileV2 } from "../scripts/benchmark-profile-page.mjs";
import { vendorHint } from "../scripts/build-benchmarks-hub.mjs";

const dir = new URL("../data/benchmarks/", import.meta.url);
const entities = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(new URL(f, dir), "utf8")));

const minimal = () => ({
  template: PROFILE_TEMPLATE, verified_at: "2026-11-10",
  sources: [{ id: "paper", kind: "paper", title: "t", url: "https://example.org/p", accessed: "2026-11-10" }],
  sections: Object.fromEntries(PROFILE_SECTIONS.filter(s => s.required).map(s => [s.key, { text: "x", cite: ["paper@§1"] }])),
});

test("minimal fully cited profile passes", () => {
  assert.deepEqual(validateProfile(minimal(), "m"), []);
});

test("uncited facts, unknown sources and empty missing reasons are rejected", () => {
  const p = minimal();
  p.sections.origin = { facts: [{ k: "机构", v: "某机构" }] };
  p.sections.scoring = { items: [{ text: "x", cite: ["ghost"] }] };
  p.sections.versions = { missing: "" };
  const errs = validateProfile(p, "bad");
  assert.ok(errs.some(e => e.includes("origin.facts[0]")));
  assert.ok(errs.some(e => e.includes("ghost")));
  assert.ok(errs.some(e => e.includes("versions.missing")));
});

test("required sections cannot be silently dropped", () => {
  const p = minimal();
  delete p.sections.limitations;
  assert.ok(validateProfile(p, "x").some(e => e.includes("limitations")));
});

test("every profiled benchmark entity passes the template gate", () => {
  const profiled = entities.filter(b => b.profile !== undefined);
  assert.ok(profiled.length >= 1);
  for (const b of profiled) assert.deepEqual(validateProfile(b.profile, b.id, b), [], b.id);
});

test("remote-labor-index flagship cites the paper and the official site", () => {
  const rli = entities.find(b => b.id === "remote-labor-index");
  const urls = rli.profile.sources.map(s => s.url);
  assert.ok(urls.includes("https://arxiv.org/abs/2510.26787"));
  assert.ok(urls.includes("https://www.remotelabor.ai/"));
});

// ---------------------------------------------------------------- benchmark-profile/v2（HLE 试点）
const hle = () => structuredClone(entities.find(b => b.id === "hlehle"));

test("HLE uses the v2 layout and its content shares come from the paper figure", () => {
  const b = hle();
  assert.equal(b.profile.template, PROFILE_TEMPLATE_V2);
  assert.deepEqual(validateProfile(b.profile, "hlehle", b), []);
  const shares = b.measures.map(m => parseInt(m.share, 10));
  assert.equal(shares.reduce((a, x) => a + x, 0), 100);
  for (const m of b.measures) assert.ok(m.cite.includes("paper@Figure 3"), m.area);
  const keys = profileAnchors(b.profile).map(([k]) => k);
  for (const k of ["glance", "content", "method", "reading", "trust", "background", "appendix", "versions", "official_results", "ledger", "adoption", "related", "refs"]) assert.ok(keys.includes(k), k);
});

test("v2 rejects uncited rows, bad severity, unused sources and missing entity", () => {
  const b = hle();
  delete b.measures[0].cite;
  b.limitations[0].severity = "极高";
  b.profile.sources.push({ id: "orphan", kind: "blog", title: "t", url: "https://example.org/o", accessed: "2026-11-10" });
  b.profile.ladder.push({ label: "x", value: "1%", cite: ["ghost"] });
  const errs = validateProfile(b.profile, "bad", b);
  assert.ok(errs.some(e => e.includes("measures[0]")));
  assert.ok(errs.some(e => e.includes("severity")));
  assert.ok(errs.some(e => e.includes("orphan")));
  assert.ok(errs.some(e => e.includes("ghost")));
  assert.ok(validateProfile(b.profile, "noent").some(e => e.includes("实体")));
});

const ledgerRow = (overrides = {}) => ({
  value: 60, score: "60%", status: "verified", score_status: "reported", metric: "accuracy",
  variant: "no tools", modelName: "Model A", date: "2026-11-01", attr: "厂商自报", ...overrides,
});
const topFor = (tops, variantPart) => Object.values(tops).find(row => String(row.variant).includes(variantPart));

test("ledger top score is split by tool protocol, including other-only results", () => {
  assert.equal(toolClass("no tools (starred)"), "no");
  assert.equal(toolClass("w/ Tools"), "with");
  assert.equal(toolClass("text-only with Search"), "with");
  assert.equal(toolClass("Full set"), "other");
  const t = ledgerTops([
    ledgerRow({ value: 60 }), ledgerRow({ value: 70, variant: "with tools" }),
    ledgerRow({ value: 65 }), ledgerRow({ value: null, variant: "with tools" }),
  ], "accuracy");
  assert.equal(topFor(t, "no tools").value, 65);
  assert.equal(topFor(t, "with tools").value, 70);
  const other = ledgerTops([ledgerRow({ value: 42, variant: "full set" })], "accuracy");
  assert.equal(topFor(other, "full set").value, 42);
  assert.equal(Object.values(other).some(row => String(row.variant).includes("with tools")), false);
});

test("metric matching normalizes case and separators and accepts explicit aliases", () => {
  const metric = { id: "rms-calibration-error", name: "RMS 校准误差", chip_name: "校准误差", aliases: ["calibration_error"] };
  const rows = [
    ledgerRow({ value: 9, metric: "RMS_Calibration_Error", variant: "full set" }),
    ledgerRow({ value: 11, metric: "CALIBRATION-ERROR", variant: "full set" }),
    ledgerRow({ value: 100, metric: "accuracy", variant: "full set" }),
  ];
  assert.equal(topFor(ledgerTops(rows, metric), "full set").value, 11);
  assert.equal(topFor(ledgerTops(rows, "rms_calibration_error", [metric]), "full set").value, 11);
});

test("a null metric is accepted only for a single-metric benchmark", () => {
  const rows = [ledgerRow({ metric: null, variant: "full set" })];
  assert.equal(topFor(ledgerTops(rows, "accuracy"), "full set").value, 60);
  assert.deepEqual(ledgerTops(rows, null, [{ id: "accuracy" }, { id: "other-metric" }]), {});
  assert.deepEqual(ledgerTops(rows), {});
});

test("pending, unreported and non-finite rows cannot become top or latest", () => {
  const rows = [
    ledgerRow({ value: 99, status: "pending", date: "2026-12-12" }),
    ledgerRow({ value: 98, score_status: "not_disclosed", date: "2026-12-11" }),
    ledgerRow({ value: Infinity, date: "2026-12-10" }),
    ledgerRow({ value: 55, date: "2026-12-01" }),
  ];
  assert.equal(topFor(ledgerTops(rows, "accuracy"), "no tools").value, 55);
  assert.equal(ledgerLatest(rows, "accuracy").value, 55);
});

test("top scores never mix variants, harnesses, or secondary metrics", () => {
  const rows = [
    ledgerRow({ value: 90, variant: "v1", metric: "accuracy" }),
    ledgerRow({ value: 10, variant: "v2", metric: "accuracy" }),
    ledgerRow({ value: 99, variant: "v1", metric: "secondary" }),
  ];
  const tops = Object.values(ledgerTops(rows, "accuracy"));
  assert.equal(tops.length, 2);
  assert.deepEqual(tops.map(row => row.value).sort((a, b) => a - b), [10, 90]);
});

test("latest never falls back to a non-primary metric", () => {
  const rows = [ledgerRow({ value: 99, metric: "aux", variant: "full set" })];
  assert.deepEqual(ledgerTops(rows, "accuracy"), {});
  assert.equal(ledgerLatest(rows, "accuracy"), null);
});

test("v2 header card has exactly 4 small cards plus full name, top and latest rows", () => {
  const b = hle();
  const html = renderProfileV2({}, b, { ledgerRows: [], comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  const card = html.slice(html.indexOf('<div class="pf2-card"'), html.indexOf("</nav>"));
  const keys = [...card.matchAll(/<div class="k">([^<]+)<\/div>/g)].map(m => m[1]);
  assert.ok(!keys.includes("状态"));
  assert.deepEqual(keys.slice(1, 5), ["发布方", "首次发布", "题量", "主要指标"]);
  assert.equal((card.match(/class="wide"/g) || []).length, 3);
  assert.match(card, /data-benchmark-top-state="empty"/);
  assert.match(card, /data-latest-state="empty"/);
  assert.match(card, /最新收录/);
});

test("official_results 表格里来源未披露的值渲染成「—」，不露出 null 字面量", () => {
  const b = hle();
  b.profile.official_results.table.rows = [["论文 Table 1", "GPT-4o", "2.7%", null, "全集"]];
  const html = renderProfileV2({}, b, { ledgerRows: [], comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  const tbl = html.slice(html.indexOf("official_results"), html.indexOf("official_results") + 4000);
  assert.ok(tbl.includes("—"), "缺失值应渲染成「—」");
  assert.ok(!tbl.includes(">null<"), "表格单元格不应出现 null 字面量");
});

test("rank ledger tops use lower-is-better and the declared primary metric", () => {
  const rows = [
    ledgerRow({ value: 12, unit: "rank", metric: "top_k_rank", variant: "human" }),
    ledgerRow({ value: 5, unit: "rank", metric: "median_rank", variant: "human" }),
  ];
  assert.equal(topFor(ledgerTops(rows, "top_k_rank"), "human").value, 12);
  assert.equal(topFor(ledgerTops(rows, "median_rank"), "human").value, 5);
});

test("v2 header and ladder share top summary while latest follows release date", () => {
  const b = hle();
  const rows = [
    ledgerRow({ value: 91, score: "91%", modelName: "Highest", date: "2026-10-01", variant: "full set" }),
    ledgerRow({ value: 72, score: "72%", modelName: "Newest", date: "2026-12-01", variant: "no tools" }),
  ];
  const html = renderProfileV2({}, b, { ledgerRows: rows, comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  const card = html.slice(html.indexOf('<div class="pf2-card"'), html.indexOf("</nav>"));
  const ladder = html.slice(html.indexOf('class="pf2-ladder"'), html.indexOf("</ul>", html.indexOf('class="pf2-ladder"')));
  for (const text of ["Highest", "Newest", "其他口径", "无工具"]) {
    assert.ok(card.includes(text), `card missing ${text}`);
    assert.ok(ladder.includes(text), `ladder missing ${text}`);
  }
  assert.match(card, /data-benchmark-top-state="ready"/);
  assert.match(card, /data-latest-state="ready"/);
  const latest = card.slice(card.indexOf('data-latest-state="ready"'));
  assert.match(latest, /Newest/);
  assert.doesNotMatch(latest, /Highest/);
  assert.equal(ledgerLatest(rows, "accuracy", b.metrics).modelName, "Newest");
});

test("top and latest model names link to model pages with anchors, or are disabled", () => {
  const b = hle();
  const rows = [
    ledgerRow({ modelName: "Linked", modelHref: "../../models/linked/", modelAnchor: "results", variant: "full set", date: "2026-12-02" }),
    ledgerRow({ modelName: "Unlinked", modelHref: null, variant: "no tools", date: "2026-12-01" }),
  ];
  const html = renderProfileV2({}, b, { ledgerRows: rows, comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  assert.match(html, /<a data-model-link="true" href="\.\.\/\.\.\/models\/linked\/#results">Linked<\/a>/);
  assert.match(html, /<span class="is-disabled" aria-disabled="true">Unlinked<\/span>/);
});

test("v2 accepts optional display names and aliases but validates their shape", () => {
  const b = hle();
  b.chip_name = "HLE";
  b.metrics[0].chip_name = "准确率";
  b.metrics[0].aliases = ["Accuracy", "accuracy_score"];
  assert.deepEqual(validateProfile(b.profile, "hlehle", b), []);
  b.metrics[0].aliases = [""];
  b.chip_name = 42;
  const errs = validateProfile(b.profile, "bad", b);
  assert.ok(errs.some(e => e.includes("metrics[0].aliases")));
  assert.ok(errs.some(e => e.includes("chip_name")));
});

test("declared lower-is-better direction also governs non-rank metrics", () => {
  const rows = [
    { value: 2.17, unit: "percent", metric: "wer", variant: "human", status: "verified", score_status: "reported" },
    { value: 1.07, unit: "percent", metric: "wer", variant: "human", status: "verified", score_status: "reported" },
  ];
  assert.equal(topFor(ledgerTops(rows, "wer", true), "human").value, 1.07);
  assert.equal(topFor(ledgerTops(rows, "wer", false), "human").value, 2.17);
  const b = hle();
  b.metrics = [{ id: "wer", name: "WER", direction: "越低越好", cite: ["paper@§1"] }];
  const html = renderProfileV2({}, b, { ledgerRows: rows, lowerIsBetter: true, comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  assert.match(html, /当前最低值/);
  assert.doesNotMatch(html, /当前最高分/);
});

test("v2 sample count labels public and non-public datasets accurately", () => {
  const b = hle();
  b.dataset.sample_count = 37;
  b.dataset.sample_unit = "场景";
  b.dataset.public_sample = false;
  const html = renderProfileV2({}, b, { ledgerRows: [], lowerIsBetter: false, comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  assert.match(html, /37<\/b>\s*场景（官方未公开题集）/);
  assert.doesNotMatch(html, /37<\/b>\s*题（公开集）/);
  b.dataset.public_sample = true;
  const publicHtml = renderProfileV2({}, b, { ledgerRows: [], lowerIsBetter: false, comparabilityHTML: "", adoptionHTML: "", relatedHTML: "" });
  assert.match(publicHtml, /37<\/b>\s*场景（公开集）/);
});

test("v2 unknown sample count renders as undisclosed, never zero", () => {
  const ent = entities.find(b => b.id === "alphafold-kinome-site-trust-tier");
  assert.deepEqual(validateProfile(ent.profile, ent.id, ent), []);
  const html = renderProfileV2(ent, ent, {
    ledgerRows: [], comparabilityHTML: "", adoptionHTML: "", relatedHTML: "",
  });
  assert.match(html, /未披露/);
  assert.doesNotMatch(html, /<b>0<\/b>\s*题/);
});

test("vendor hint counts unique releases, not model variants", () => {
  const hint = vendorHint({ adoption: [
    { release: "Meta · Muse Wonder Full", release_title: "PSIVal", release_id: "psival", status: "verified" },
    { release: "Meta · Muse Wonder", release_title: "PSIVal", release_id: "psival", status: "verified" },
    { release: "Meta · Muse Spark 1.3", release_title: "PSIVal", release_id: "psival", status: "verified" },
  ] });
  assert.equal(hint, "PSIVal");
  assert.doesNotMatch(hint, /5 场发布/);
});
