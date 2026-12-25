import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../scripts/build-catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { catalog, v1Catalog } = buildCatalog(root, { publishedAt: '2026-12-14T00:00:00Z' });

const WIRE_FIELDS = [
  'api', 'compat', 'thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel',
  'visionCapabilities', 'maxContext', 'serviceTiers', 'legacyCompatibility',
  'requiresCapabilities', 'quirks',
];

test('OpenAI GPT-6.3 Astra records audio input, Fast tier, and off-less 5-level reasoning across surfaces', () => {
  const api = catalog.providers.openai['gpt-6.3-astra'];
  assert.ok(api, 'openai/gpt-6.3-astra must exist');
  assert.equal(api.name, 'GPT-6.3 Astra');
  assert.equal(api.context, 1050000);
  assert.equal(api.maxOutput, 128000);
  assert.equal(api.image, true);
  assert.equal(api.audio, true);
  assert.equal('video' in api, false, 'video_read is a Responses tool, not raw video modality');
  assert.equal(api.reasoning, true);
  assert.equal(api.api, 'openai-responses');
  assert.deepEqual(api.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.equal(api.thinkingLevels.includes('off'), false, 'GPT-6.3 Astra rejects reasoning.effort=none');
  assert.deepEqual(api.thinkingLevelMap, { xhigh: 'max' });
  assert.equal(api.defaultThinkingLevel, 'medium');
  assert.deepEqual(api.serviceTiers, ['standard', 'fast']);

  const oauth = catalog.providers['openai-codex-oauth']['gpt-6.3-astra'];
  assert.deepEqual(oauth, {
    name: 'GPT-6.3 Astra',
    context: 500000,
    image: true,
    reasoning: true,
    api: 'openai-codex-responses',
    serviceTiers: ['standard', 'fast'],
  });
  for (const field of ['maxOutput', 'maxContext', 'thinkingLevels', 'audio']) {
    assert.equal(field in oauth, false, `Codex OAuth entry must not infer ${field}`);
  }

  const or = catalog.providers.openrouter['openai/gpt-6.3-astra'];
  assert.equal(or.context, 1050000);
  assert.equal(or.maxOutput, 128000);
  assert.equal(or.image, true);
  assert.equal(or.audio, true);
  assert.equal(or.reasoning, true);
  assert.equal(or.api, 'openai-completions');
  assert.deepEqual(or.thinkingLevels, ['low', 'medium', 'high', 'max']);
  assert.deepEqual(or.thinkingLevelMap, { xhigh: 'max' });
  assert.equal(or.defaultThinkingLevel, 'medium');
  assert.equal('serviceTiers' in or, false);

  const ok = catalog.providers.openkodo['gpt-6.3-astra'];
  assert.equal(ok.context, 1052672);
  assert.equal(ok.maxOutput, 128000);
  assert.equal(ok.image, true);
  assert.equal('audio' in ok, false, 'OpenKodo public API does not advertise audio input');
  assert.equal(ok.api, 'openai-responses');
  assert.deepEqual(ok.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.equal('serviceTiers' in ok, false);

  const fb = catalog.fallbacks['gpt-6.3-astra'];
  assert.deepEqual(fb, {
    name: 'GPT-6.3 Astra',
    context: 1050000,
    maxOutput: 128000,
    image: true,
    audio: true,
    reasoning: true,
  });
  for (const field of WIRE_FIELDS) {
    assert.equal(field in fb, false, `fallbacks.gpt-6.3-astra must not carry ${field}`);
  }
});

test('Qwen4 35B A3B lands on DashScope, OpenRouter (without conflicting maxOutput), and fallbacks', () => {
  const native = catalog.providers.dashscope['qwen4-35b-a3b'];
  assert.deepEqual(native, {
    name: 'Qwen 4 35B A3B',
    context: 1000000,
    maxOutput: 131072,
    image: true,
    video: true,
    reasoning: true,
    quirks: ['enable_thinking'],
  });
  assert.equal(catalog.providers['dashscope-token-plan']['qwen4-35b-a3b'], undefined,
    'not listed on the personal Token Plan table');

  const or = catalog.providers.openrouter['qwen/qwen4-35b-a3b'];
  assert.deepEqual(or, {
    name: 'Qwen/Qwen4 35B A3B',
    context: 1048576,
    image: true,
    video: true,
    reasoning: true,
  });
  assert.equal('maxOutput' in or, false, 'OpenRouter endpoints disagree on max_completion_tokens');

  assert.deepEqual(catalog.fallbacks['qwen4-35b-a3b'], {
    name: 'Qwen 4 35B A3B',
    context: 1000000,
    maxOutput: 131072,
    image: true,
    video: true,
    reasoning: true,
  });
});

test('MiniMax M4 mirrors land on OpenRouter and OpenKodo as descriptive gateway entries', () => {
  const or = catalog.providers.openrouter['minimax/minimax-m4'];
  assert.deepEqual(or, {
    name: 'Minimax/Minimax M4',
    context: 1000000,
    maxOutput: 524288,
    image: true,
    video: true,
    reasoning: true,
  });
  for (const field of WIRE_FIELDS) {
    assert.equal(field in or, false, `openrouter/minimax/minimax-m4 must not carry ${field}`);
  }

  const ok = catalog.providers.openkodo['MiniMax-M4'];
  assert.deepEqual(ok, {
    name: 'MiniMax M4',
    context: 1000000,
    maxOutput: 131072,
    image: true,
    reasoning: true,
  });
});

test('Gemini Nano Banana 3 is recorded as type image on Gemini and OpenRouter and excluded from defaults', () => {
  assert.deepEqual(catalog.providers.gemini['gemini-nano-banana-3'], {
    name: 'Gemini Nano Banana 3',
    type: 'image',
    image: true,
  });
  assert.deepEqual(catalog.providers.openrouter['google/gemini-nano-banana-3'], {
    name: 'Google/Gemini Nano Banana 3',
    type: 'image',
    image: true,
  });
  assert.equal(catalog.defaults.gemini.includes('gemini-nano-banana-3'), false);
  assert.equal(catalog.defaults.openrouter.includes('google/gemini-nano-banana-3'), false);
});

test('OpenKodo live additions and Muse Ember 1.1 fallback match verified contracts', () => {
  const fable = catalog.providers.openkodo['claude-fable-5-2'];
  assert.equal(fable.context, 1000000);
  assert.equal(fable.maxOutput, 128000);
  assert.equal('api' in fable, false);
  assert.deepEqual(fable.compat, {
    thinkingFormat: 'anthropic',
    reasoningProfile: 'anthropic-adaptive-only',
  });
  assert.equal(fable.defaultThinkingLevel, 'high');

  const luna = catalog.providers.openkodo['gpt-6-luna'];
  assert.equal(luna.context, 1050000);
  assert.equal(luna.maxOutput, 128000);
  assert.equal(luna.api, 'openai-responses');
  assert.deepEqual(luna.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);

  assert.equal(catalog.providers.openkodo.hy4.context, 1000000);
  assert.deepEqual(catalog.providers.openkodo['muse-ember-1.1'], {
    name: 'Muse Ember 1.1',
    context: 1048576,
    maxOutput: 524288,
    image: true,
    reasoning: true,
  });
  assert.deepEqual(catalog.fallbacks['muse-ember-1.1'], {
    name: 'Muse Ember 1.1',
    context: 1048576,
    maxOutput: 524288,
    image: true,
    video: true,
    audio: true,
    reasoning: true,
  });
  // meta/muse-ember-1.1 opened paid endpoints on OpenRouter after December 14 and is covered in december-late-additions.test.mjs.
  assert.ok(catalog.providers.openrouter['meta/muse-ember-1.1'],
    'meta/muse-ember-1.1 went live on OpenRouter paid endpoints in the December 19 batch');
});

test('every December 14 addition is ungated and survives the v1 projection', () => {
  const pairs = [
    ['openai', 'gpt-6.3-astra'],
    ['openai-codex-oauth', 'gpt-6.3-astra'],
    ['dashscope', 'qwen4-35b-a3b'],
    ['gemini', 'gemini-nano-banana-3'],
    ['openrouter', 'openai/gpt-6.3-astra'],
    ['openrouter', 'qwen/qwen4-35b-a3b'],
    ['openrouter', 'minimax/minimax-m4'],
    ['openrouter', 'google/gemini-nano-banana-3'],
    ['openkodo', 'claude-fable-5-2'],
    ['openkodo', 'gpt-6.3-astra'],
    ['openkodo', 'gpt-6-luna'],
    ['openkodo', 'MiniMax-M4'],
    ['openkodo', 'muse-ember-1.1'],
  ];
  const fallbackIds = ['gpt-6.3-astra', 'qwen4-35b-a3b', 'muse-ember-1.1'];

  for (const doc of [catalog, v1Catalog]) {
    for (const [provider, id] of pairs) {
      const entry = doc.providers[provider]?.[id];
      assert.ok(entry, `schemaVersion ${doc.schemaVersion}: ${provider}/${id} must exist`);
      assert.equal('requiresCapabilities' in entry, false, `${provider}/${id} must not be gated`);
    }
    for (const id of fallbackIds) {
      assert.deepEqual(doc.fallbacks[id], catalog.fallbacks[id],
        `schemaVersion ${doc.schemaVersion}: fallbacks.${id} survives v1 projection`);
    }
  }
  assert.equal(catalog.schemaVersion, 2);
  assert.equal(v1Catalog.schemaVersion, 1);
});
