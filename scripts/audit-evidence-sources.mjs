#!/usr/bin/env node
/**
 * 证据来源审计。
 * 这个脚本只读取 data/model-releases，不修改账本。它把「来源存在」和「来源已足够支撑公开分数」分开统计，
 * 便于发现迁移遗留、状态与备注矛盾、缺少原文定位以及第三方转述混入模型自报的问题。
 *
 * 用法：
 *   npm run audit:sources
 *   node scripts/audit-evidence-sources.mjs --json
 *   node scripts/audit-evidence-sources.mjs --strict
 */
import { URL } from 'node:url';
import { collectReleases } from './load-data.mjs';

const args = new Set(process.argv.slice(2));
const releases = collectReleases();
const evidence = releases.flatMap(release => (release.benchmark_evidence || []).map((entry, index) => ({
  release,
  entry,
  index,
  tag: `${release.id || '<unknown-release>'}#${entry.id || index + 1}`,
})));

const reported = e => e.entry.status === 'verified' && e.entry.reported_score?.score_status === 'reported';
const valuePresent = e => Number.isFinite(e.entry.reported_score?.value);
const sourceUrl = e => e.entry.source_url || null;
const locatorPresent = e => e.entry.locator && Object.values(e.entry.locator).some(Boolean);
const tierTrusted = e => ['A', 'B'].includes(e.entry.source_tier);
const explicitContradiction = e => {
  const text = String(e.entry.notes || '').toLowerCase();
  return reported(e) && /(定位与协议未核验|remains? migration-sourced and unverified|not found .* remains? .*unverified|row stays pending|stays pending)/i.test(text);
};
const validUrl = value => {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};

const missingUrl = evidence.filter(e => reported(e) && !validUrl(sourceUrl(e)));
const missingLocator = evidence.filter(e => reported(e) && !locatorPresent(e));
const contradiction = evidence.filter(explicitContradiction);
const untrustedReported = evidence.filter(e => reported(e) && !tierTrusted(e));
const pendingWithValue = evidence.filter(e => e.entry.status !== 'verified' && valuePresent(e));
const comparisonCitedScored = evidence.filter(e => reported(e) && e.entry.attribution_type === 'comparison_cited');
const duplicateIds = [];
const seenIds = new Map();
for (const e of evidence) {
  if (!e.entry.id) continue;
  const previous = seenIds.get(e.entry.id);
  if (previous) duplicateIds.push({ id: e.entry.id, first: previous, duplicate: e.tag });
  else seenIds.set(e.entry.id, e.tag);
}
const hostCounts = {};
for (const e of evidence) {
  if (!validUrl(sourceUrl(e))) continue;
  const host = new URL(sourceUrl(e)).hostname.replace(/^www\./, '');
  hostCounts[host] = (hostCounts[host] || 0) + 1;
}
const by = (items, key) => items.reduce((out, item) => {
  const value = key(item);
  out[value] = (out[value] || 0) + 1;
  return out;
}, {});
const summary = {
  generated_at: new Date().toISOString(),
  releases: releases.length,
  evidence: evidence.length,
  status: by(evidence, e => e.entry.status || 'missing'),
  score_status: by(evidence, e => e.entry.reported_score?.score_status || 'missing'),
  source_tier: by(evidence, e => e.entry.source_tier || 'missing'),
  attribution_type: by(evidence, e => e.entry.attribution_type || 'missing'),
  reported_without_source_url: missingUrl.map(e => e.tag),
  reported_without_locator: missingLocator.map(e => e.tag),
  reported_with_explicit_pending_note: contradiction.map(e => ({ tag: e.tag, notes: e.entry.notes })),
  reported_with_untrusted_source_tier: untrustedReported.map(e => ({ tag: e.tag, source_tier: e.entry.source_tier })),
  pending_with_numeric_value: pendingWithValue.map(e => e.tag),
  comparison_cited_as_scored: comparisonCitedScored.map(e => e.tag),
  duplicate_evidence_ids: duplicateIds,
  top_source_hosts: Object.entries(hostCounts).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([host, count]) => ({ host, count })),
};

if (args.has('--json')) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`证据来源审计：${summary.releases} 个发布，${summary.evidence} 条证据`);
  console.log(`状态：${JSON.stringify(summary.status)}；分数状态：${JSON.stringify(summary.score_status)}`);
  console.log(`来源等级：${JSON.stringify(summary.source_tier)}；归属：${JSON.stringify(summary.attribution_type)}`);
  console.log(`已报告但缺 source_url：${missingUrl.length}`);
  console.log(`已报告但缺 locator：${missingLocator.length}`);
  console.log(`已报告但备注明确仍待核验：${contradiction.length}`);
  console.log(`已报告但来源等级不是 A/B：${untrustedReported.length}`);
  console.log(`pending 却有数值：${pendingWithValue.length}`);
  console.log(`comparison_cited 却标为 reported：${comparisonCitedScored.length}`);
  console.log(`重复 evidence id：${duplicateIds.length}`);
  if (contradiction.length) console.log('矛盾记录：\n' + contradiction.map(e => `- ${e.tag}：${e.entry.notes}`).join('\n'));
}

if (args.has('--strict') && (missingUrl.length || missingLocator.length || untrustedReported.length || contradiction.length || pendingWithValue.length || duplicateIds.length)) process.exitCode = 1;
