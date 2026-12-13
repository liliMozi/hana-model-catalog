import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../scripts/build-catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { catalog, v1Catalog } = buildCatalog(root, { publishedAt: '2026-12-03T14:00:00Z' });

const WIRE_FIELDS = [
  'api', 'compat', 'thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel',
  'visionCapabilities', 'maxContext', 'serviceTiers', 'legacyCompatibility',
  'requiresCapabilities', 'quirks',
];

test('StepFun Step 5 records its 1M/64K multimodal spec and leads defaults.stepfun', () => {
  const native = catalog.providers.stepfun['step-5'];
  assert.ok(native, 'stepfun/step-5 must exist');
  assert.equal(native.name, 'Step 5');
  assert.equal(native.context, 1000000);
  assert.equal(native.maxOutput, 65536);
  for (const field of ['image', 'video', 'reasoning']) {
    assert.equal(native[field], true, `stepfun/step-5.${field}`);
  }
  for (const field of ['thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel', 'compat', 'api']) {
    assert.equal(field in native, false,
      `stepfun/step-5.${field} stays unset pending StepFun adapter verification`);
  }

  const mirror = catalog.providers.openrouter['stepfun/step-5'];
  assert.ok(mirror, 'openrouter/stepfun/step-5 must exist');
  assert.equal(mirror.name, 'StepFun/Step 5');
  assert.equal(mirror.context, 1000000);
  assert.equal(mirror.maxOutput, 64000, 'gateway cap belongs to OpenRouter');
  for (const field of ['image', 'video', 'reasoning']) {
    assert.equal(mirror[field], true, `openrouter/stepfun/step-5.${field}`);
  }
  for (const field of WIRE_FIELDS) {
    assert.equal(field in mirror, false, `openrouter/stepfun/step-5 must not carry ${field}`);
  }

  assert.deepEqual(catalog.fallbacks['step-5'], {
    name: 'Step 5',
    context: 1000000,
    maxOutput: 65536,
    image: true,
    video: true,
    reasoning: true,
  });
  assert.deepEqual(catalog.defaults.stepfun, ['step-5', 'step-3.7-flash', 'step-3.5-flash']);
  assert.ok(catalog.providers.stepfun['step-5-preview'], 'step-5-preview remains preserved');
  assert.ok(catalog.providers.stepfun['step-3'], 'retired step-3 remains addressable');
});

test('MiniMax M4 records 1M context, mandatory adaptive thinking, and five effort levels on both partitions', () => {
  for (const provider of ['minimax', 'minimax-token-plan']) {
    const entry = catalog.providers[provider]['MiniMax-M4'];
    assert.ok(entry, `${provider}/MiniMax-M4 must exist`);
    assert.equal(entry.name, 'MiniMax M4');
    assert.equal(entry.context, 1000000);
    assert.equal('maxOutput' in entry, false, 'no separate output cap is documented');
    for (const field of ['image', 'video', 'reasoning']) {
      assert.equal(entry[field], true, `${provider}/MiniMax-M4.${field}`);
    }
    assert.deepEqual(entry.thinkingLevels, ['low', 'medium', 'high', 'xhigh', 'max']);
    assert.equal(entry.thinkingLevels.includes('off'), false, 'disabled thinking returns 400 error 2013');
    assert.deepEqual(entry.thinkingLevelMap, { xhigh: 'max' });
    assert.equal(entry.defaultThinkingLevel, 'max');
    assert.deepEqual(entry.compat, {
      thinkingFormat: 'anthropic',
      reasoningProfile: 'anthropic-adaptive-only',
    });
    assert.equal('requiresCapabilities' in entry, false);
  }

  // M3 and M3.1 Flash retain their curated 500k ceiling.
  assert.equal(catalog.providers.minimax['MiniMax-M3'].context, 500000);
  assert.equal(catalog.providers.minimax['MiniMax-M3.1-Flash'].context, 500000);

  const fallback = catalog.fallbacks['MiniMax-M4'];
  assert.deepEqual(fallback, {
    name: 'MiniMax M4',
    context: 1000000,
    image: true,
    reasoning: true,
    video: true,
  });
  for (const field of WIRE_FIELDS) {
    assert.equal(field in fallback, false, `fallbacks.MiniMax-M4 must not carry ${field}`);
  }

  assert.deepEqual(catalog.defaults.minimax, ['MiniMax-M4', 'MiniMax-M3.1-Flash', 'MiniMax-M3']);
  assert.deepEqual(catalog.defaults['minimax-token-plan'], ['MiniMax-M4', 'MiniMax-M3.1-Flash']);
  // minimax/minimax-m4 went live on OpenRouter after December 3 and is covered in december-mid-additions.test.mjs.
  assert.ok(catalog.providers.openrouter['minimax/minimax-m4'],
    'minimax/minimax-m4 went live on OpenRouter in the December 14 batch');
});

test('Amazon Ergo lands on OpenRouter and bare/Bedrock fallbacks as text-only reasoning without a standalone partition', () => {
  const mirror = catalog.providers.openrouter['amazon/ergo-1.0'];
  assert.ok(mirror, 'openrouter/amazon/ergo-1.0 must exist');
  assert.deepEqual(mirror, {
    name: 'Amazon Ergo',
    context: 1048576,
    maxOutput: 131072,
    reasoning: true,
  });

  for (const id of ['ergo-1.0', 'amazon.ergo-1.0']) {
    const fb = catalog.fallbacks[id];
    assert.ok(fb, `fallbacks.${id} must exist`);
    assert.deepEqual(fb, {
      name: 'Amazon Ergo',
      context: 1048576,
      maxOutput: 131072,
      reasoning: true,
    });
    for (const field of ['image', 'video', 'audio', ...WIRE_FIELDS]) {
      assert.equal(field in fb, false, `fallbacks.${id} must not carry ${field}`);
    }
  }

  assert.equal(catalog.providers.amazon, undefined, 'no standalone amazon provider partition is fabricated');
  assert.equal(catalog.providers.bedrock, undefined, 'no standalone bedrock provider partition is fabricated');
});

test('Zhipu GLM-5.4 opens on the public zhipu partition and mirrors onto OpenRouter without a conflicting maxOutput', () => {
  const api = catalog.providers.zhipu['glm-5.4'];
  const coding = catalog.providers['zhipu-coding']['glm-5.4'];
  assert.ok(api, 'zhipu/glm-5.4 must exist');
  assert.deepEqual(api, coding);
  assert.deepEqual(catalog.defaults.zhipu, ['glm-5.4', 'glm-5.3-flashx', 'glm-5.3']);

  const mirror = catalog.providers.openrouter['z-ai/glm-5.4'];
  assert.ok(mirror, 'openrouter/z-ai/glm-5.4 must exist');
  assert.deepEqual(mirror, {
    name: 'GLM-5.4',
    context: 1048576,
    image: true,
    video: true,
    reasoning: true,
  });
  assert.equal('maxOutput' in mirror, false,
    'OpenRouter endpoints disagree (131072 / 262144 / 943718), so maxOutput stays unset');
});

test('inclusionAI Ling 3.2 Air mirrors onto OpenRouter with endpoint-verified limits', () => {
  const mirror = catalog.providers.openrouter['inclusionai/ling-3.2-air'];
  assert.ok(mirror, 'openrouter/inclusionai/ling-3.2-air must exist');
  assert.deepEqual(mirror, {
    name: 'Inclusionai/Ling 3.2 Air',
    context: 262144,
    maxOutput: 32768,
    image: true,
    reasoning: true,
  });
  for (const field of ['video', ...WIRE_FIELDS]) {
    assert.equal(field in mirror, false, `openrouter/inclusionai/ling-3.2-air must not carry ${field}`);
  }
});

test('every December addition is ungated and survives the v1 projection', () => {
  const pairs = [
    ['stepfun', 'step-5'],
    ['minimax', 'MiniMax-M4'],
    ['minimax-token-plan', 'MiniMax-M4'],
    ['zhipu', 'glm-5.4'],
    ['openrouter', 'amazon/ergo-1.0'],
    ['openrouter', 'inclusionai/ling-3.2-air'],
    ['openrouter', 'stepfun/step-5'],
    ['openrouter', 'z-ai/glm-5.4'],
  ];
  const fallbackIds = ['step-5', 'MiniMax-M4', 'ergo-1.0', 'amazon.ergo-1.0', 'glm-5.4'];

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
