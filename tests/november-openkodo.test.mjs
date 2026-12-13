import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../scripts/build-catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { catalog: v2Catalog, v1Catalog } = buildCatalog(root, {
  publishedAt: '2026-11-30T00:00:00Z',
});

const EXPECTED_OPENKODO_DEFAULTS = [
  'claude-sonnet-5-5',
  'gpt-6.2-sol',
  'deepseek-v4.1-flash-1017',
];

const GPT_IDS = [
  'gpt-6.3-astra',
  'gpt-6-luna',
  'gpt-6.1-sol',
  'gpt-6-sol',
  'gpt-6-astra',
  'gpt-6.1-terra',
  'gpt-5.6-sol',
  'gpt-5.6-terra',
  'gpt-6.2-sol',
  'gpt-6.2-astra',
];

const IMAGE_IDS = [
  'qwen-image-3.0',
  'qwen-image-3.0-pro',
  'wan2.7-image',
  'wan2.7-image-pro',
];

test('openkodo partition contains all 41 verified entries (37 chat + 4 image)', () => {
  const entries = v2Catalog.providers.openkodo;
  assert.ok(entries, 'providers.openkodo exists');
  assert.equal(Object.keys(entries).length, 41);
  const imageCount = Object.values(entries).filter((entry) => entry.type === 'image').length;
  assert.equal(imageCount, 4);
  assert.equal(Object.keys(entries).length - imageCount, 37);
});

test('openkodo curated defaults stay within 3 ungated chat models and match in v1 and v2', () => {
  assert.deepStrictEqual(v2Catalog.defaults.openkodo, EXPECTED_OPENKODO_DEFAULTS);
  assert.deepStrictEqual(v1Catalog.defaults.openkodo, EXPECTED_OPENKODO_DEFAULTS);
  for (const imageId of IMAGE_IDS) {
    assert.equal(v2Catalog.defaults.openkodo.includes(imageId), false);
    assert.equal(v2Catalog.providers.openkodo[imageId].type, 'image');
  }
});

test('openkodo Claude 5.5 models record maxOutput 64000, omit api, and gate Haiku 5.5', () => {
  for (const id of ['claude-sonnet-5-5', 'claude-opus-5-5', 'claude-haiku-5-5']) {
    const entry = v2Catalog.providers.openkodo[id];
    assert.equal(entry.maxOutput, 64000, `${id} maxOutput`);
    assert.equal('api' in entry, false, `${id} must omit api for schema compatibility`);
    assert.equal(entry.compat?.thinkingFormat, 'anthropic');
  }
  assert.ok(v1Catalog.providers.openkodo['claude-sonnet-5-5']);
  assert.ok(v1Catalog.providers.openkodo['claude-opus-5-5']);
  assert.deepStrictEqual(
    v2Catalog.providers.openkodo['claude-haiku-5-5'].requiresCapabilities,
    ['anthropic-adaptive'],
  );
  assert.equal(v1Catalog.providers.openkodo['claude-haiku-5-5'], undefined);
});

test('openkodo GPT models use openai-responses without serviceTiers', () => {
  for (const id of GPT_IDS) {
    const entry = v2Catalog.providers.openkodo[id];
    assert.equal(entry.api, 'openai-responses', `${id} api`);
    assert.equal('serviceTiers' in entry, false, `${id} must omit native serviceTiers`);
    assert.ok(v1Catalog.providers.openkodo[id], `${id} survives in v1`);
  }
  for (const id of ['gpt-6.2-sol', 'gpt-6.2-astra']) {
    const entry = v2Catalog.providers.openkodo[id];
    assert.deepStrictEqual(entry.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
    assert.equal(entry.defaultThinkingLevel, 'medium');
  }
});
