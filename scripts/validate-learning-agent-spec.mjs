#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPEC_FILE = path.join(ROOT, 'data/eval-specs/learning-agent-v1.json');
const REQUIRED_DIMENSIONS = ['retrieval', 'grounding', 'safety', 'reliability', 'cost_latency'];
const REQUIRED_LEARNING = ['explain', 'perform', 'debug', 'transfer', 'retain'];
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = message => { throw new Error(`[learning-agent-spec] ${message}`); };

export function validateLearningAgentSpec(spec) {
  if (!isObject(spec)) fail('spec must be an object');
  if (spec.id !== 'learning-agent-v1') fail('id must be learning-agent-v1');
  if (spec.version !== '1.0.0') fail('version must be 1.0.0');
  if (spec.artifact !== 'learning-agent-eval') fail('artifact must be learning-agent-eval');
  if (!isObject(spec.dataset_manifest)) fail('dataset_manifest is required');
  for (const key of ['immutable_id', 'source_snapshot_required', 'expected_locator_required', 'case_ids_must_be_stable']) {
    if (spec.dataset_manifest[key] !== true) fail(`dataset_manifest.${key} must be true`);
  }
  if (!isObject(spec.source_snapshot) || !Array.isArray(spec.source_snapshot.required_fields)) fail('source_snapshot.required_fields is required');
  for (const field of ['id', 'captured_at', 'sources[].id', 'sources[].locator', 'sources[].sha256', 'sources[].access']) {
    if (!spec.source_snapshot.required_fields.includes(field)) fail(`source_snapshot must require ${field}`);
  }
  if (!isObject(spec.run) || spec.run.model_revision_required !== true || spec.run.prompt_hash_algorithm !== 'sha256') fail('run versioning requirements are incomplete');
  if (!isObject(spec.metrics)) fail('metrics is required');
  for (const dimension of REQUIRED_DIMENSIONS) {
    if (!isObject(spec.metrics[dimension]) || Object.keys(spec.metrics[dimension]).length === 0) fail(`metrics.${dimension} must define at least one metric`);
    for (const [name, metric] of Object.entries(spec.metrics[dimension])) {
      if (!isObject(metric) || typeof metric.unit !== 'string' || !['higher', 'lower'].includes(metric.direction)) fail(`metrics.${dimension}.${name} must declare unit and direction`);
      if (metric.range && (!Array.isArray(metric.range) || metric.range.length !== 2 || metric.range[0] !== 0)) fail(`metrics.${dimension}.${name} range must start at zero`);
    }
  }
  if (!isObject(spec.learning) || JSON.stringify(spec.learning.dimensions) !== JSON.stringify(REQUIRED_LEARNING)) fail('learning dimensions are incomplete');
  if (spec.learning.requires_human_review_for_mastery !== true || spec.learning.single_metric_cannot_prove_mastery !== true) fail('learning mastery boundaries are incomplete');
  if (!isObject(spec.acceptance) || Object.values(spec.acceptance).some(value => value !== true)) fail('all acceptance gates must be true');
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    validateLearningAgentSpec(JSON.parse(fs.readFileSync(SPEC_FILE, 'utf8')));
    console.log('learning-agent-v1 spec validation passed');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
