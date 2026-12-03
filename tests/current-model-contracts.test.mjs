import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../scripts/build-catalog.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { catalog } = buildCatalog(root, { publishedAt: '2026-09-05T00:00:00Z' });

test('Astra Fast remains a service tier and API and subscription limits stay separate', () => {
  const api = catalog.providers.openai['gpt-6-astra'];
  const oauth = catalog.providers['openai-codex-oauth']['gpt-6-astra'];
  for (const entry of [api, oauth]) {
    assert.deepEqual(entry.serviceTiers, ['standard', 'fast']);
    assert.deepEqual(entry.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
    assert.equal(entry.thinkingLevelMap.xhigh, 'max');
    assert.equal('max' in entry.thinkingLevelMap, false, 'preserve the published v1 map key vocabulary');
  }
  assert.equal('defaultThinkingLevel' in api, false, 'API default must not inherit a subscription default');
  assert.equal(oauth.defaultThinkingLevel, 'medium');
  assert.equal(api.context, 1050000);
  assert.equal(oauth.context, 272000);
  assert.equal(oauth.maxContext, 872000);
  assert.equal(catalog.providers.openai['gpt-6-astra-fast'], undefined);
});

test('recent models preserve their different reasoning contracts', () => {
  const fable = catalog.providers.anthropic['claude-fable-5-1'];
  assert.equal(fable.compat.reasoningProfile, 'anthropic-adaptive-only');
  assert.deepEqual(fable.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.deepEqual(catalog.providers.gemini['gemini-3.8-flash'].thinkingLevels, ['low', 'medium', 'high']);
  for (const id of ['qwen3.8-max', 'qwen3.8-max-0902', 'qwen3.8-max-2026-09-02', 'qwen3.8-flash']) {
    assert.equal(catalog.providers.dashscope[id].maxOutput, 131072);
    assert.deepEqual(catalog.providers.dashscope[id].quirks, ['enable_thinking']);
  }
});

test('new generic fallbacks cannot import official provider request settings', () => {
  for (const id of ['deepseek-flash', 'gpt-6-astra', 'claude-fable-5-1', 'claude-mythos-5-1', 'claude-sonnet-5-5', 'gemini-3.8-flash', 'qwen3.8-max', 'qwen3.8-flash']) {
    const fallback = catalog.fallbacks[id];
    assert.ok(fallback);
    for (const field of ['api', 'compat', 'serviceTiers', 'thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel']) {
      assert.equal(field in fallback, false, `${id} must not inherit ${field}`);
    }
  }
});

test('disabling thinking remains selectable only on Claude models that accept it', () => {
  for (const id of ['claude-opus-5', 'claude-sonnet-5', 'claude-opus-4-8']) {
    assert.deepEqual(catalog.providers.anthropic[id].thinkingLevels, ['off', 'low', 'medium', 'high', 'xhigh', 'max']);
  }
  for (const id of ['claude-fable-5', 'claude-mythos-5', 'claude-fable-5-1', 'claude-mythos-5-1', 'claude-sonnet-5-5']) {
    assert.equal(catalog.providers.anthropic[id].thinkingLevels.includes('off'), false);
  }
});

test('MiniMax M3 retains its curated practical context ceiling with verified video input', () => {
  for (const entry of [catalog.providers.minimax['MiniMax-M3'], catalog.fallbacks['MiniMax-M3']]) {
    assert.equal(entry.context, 500000);
    assert.equal(entry.video, true);
  }
});

test('Token Plan partitions inherit only descriptive metadata unless subscription protocol is verified', () => {
  const descriptive = ['context', 'maxOutput', 'image', 'video', 'audio', 'reasoning'];
  const protocol = [
    'api', 'compat', 'quirks', 'thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel',
    'serviceTiers', 'xhigh', 'legacyCompatibility', 'maxContext', 'type', 'visionCapabilities', 'toolUse',
  ];
  // MiniMax M4 subscription protocol was explicitly verified on platform.minimax.cn/docs/m-plan/intro
  // and text-anthropic-api (mandatory adaptive thinking with low/medium/high/xhigh/max effort, default max).
  const VERIFIED_SUBSCRIPTION_PROTOCOL = new Map([
    ['minimax-token-plan/MiniMax-M4', ['thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel', 'compat']],
  ]);
  for (const [plan, base] of [['minimax-token-plan', 'minimax'], ['mimo-token-plan', 'mimo']]) {
    const entries = Object.entries(catalog.providers[plan]);
    assert.ok(entries.length > 0, `${plan} must not be empty`);
    for (const [id, entry] of entries) {
      const source = catalog.providers[base][id];
      assert.ok(source, `${plan}/${id} must have a ${base} entry to inherit from`);
      const allowedProtocol = new Set(VERIFIED_SUBSCRIPTION_PROTOCOL.get(`${plan}/${id}`) || []);
      // A provider partition shadows the generic fallback: a name-only entry
      // would silently drop the descriptive metadata the fallback supplied.
      for (const field of descriptive) {
        if (field in source) {
          assert.equal(entry[field], source[field], `${plan}/${id}.${field} must inherit ${base}/${id}`);
        } else {
          assert.equal(field in entry, false, `${plan}/${id} must not invent ${field}`);
        }
      }
      for (const field of protocol) {
        if (allowedProtocol.has(field)) {
          assert.deepEqual(entry[field], source[field], `${plan}/${id}.${field} must match verified ${base}/${id}`);
        } else {
          assert.equal(field in entry, false, `${plan}/${id} must not carry protocol field ${field}`);
        }
      }
      assert.equal(entry.name, source.name, `${plan}/${id} keeps the base display name`);
    }
  }
});

test('DeepSeek Flash exposes the official multimodal model and supported thinking choices', () => {
  const flash = catalog.providers.deepseek['deepseek-flash'];
  for (const entry of [flash, catalog.fallbacks['deepseek-flash']]) {
    assert.equal(entry.name, 'DeepSeek Flash');
    assert.equal(entry.context, 1000000);
    assert.equal(entry.maxOutput, 384000);
    assert.equal(entry.image, true);
    assert.equal(entry.reasoning, true);
    assert.equal('visionCapabilities' in entry, false);
  }
  assert.deepEqual(flash.thinkingLevels, ['off', 'low', 'high', 'max']);
  assert.equal(flash.defaultThinkingLevel, 'high');
});
