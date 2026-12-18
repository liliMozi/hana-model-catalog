import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../scripts/build-catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { catalog, v1Catalog } = buildCatalog(root, { publishedAt: '2026-12-19T00:00:00Z' });

const WIRE_FIELDS = [
  'api', 'compat', 'thinkingLevels', 'thinkingLevelMap', 'defaultThinkingLevel',
  'visionCapabilities', 'maxContext', 'serviceTiers', 'legacyCompatibility',
  'requiresCapabilities', 'quirks',
];

test('Mistral 5 Flash and Nano land on mistral, openrouter, and fallbacks without unverified adapter fields', () => {
  for (const [id, name] of [
    ['mistral-5-flash', 'Mistral 5 Flash'],
    ['mistral-5-nano', 'Mistral 5 Nano'],
  ]) {
    const native = catalog.providers.mistral[id];
    assert.deepEqual(native, {
      name,
      context: 1048576,
      maxOutput: 262144,
      image: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in native, false, `mistral/${id} must not carry ${field}`);
    }

    const orId = `mistralai/${id}`;
    const or = catalog.providers.openrouter[orId];
    assert.deepEqual(or, {
      name: `Mistralai/${name}`,
      context: 1048576,
      maxOutput: 262144,
      image: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in or, false, `openrouter/${orId} must not carry ${field}`);
    }

    const fb = catalog.fallbacks[id];
    assert.deepEqual(fb, {
      name,
      context: 1048576,
      maxOutput: 262144,
      image: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in fb, false, `fallbacks.${id} must not carry ${field}`);
    }
  }
  assert.deepEqual(catalog.defaults.mistral, [
    'mistral-large-latest',
    'mistral-small-latest',
    'codestral-latest',
  ]);
});

test('DeepSeek V4.1 Flash 1214 expands across OpenKodo, OpenRouter, DashScope, Volcengine, and fallbacks', () => {
  const ok = catalog.providers.openkodo['deepseek-v4.1-flash-1214'];
  assert.deepEqual(ok, {
    name: 'DeepSeek V4.1 Flash 1214',
    context: 1000000,
    maxOutput: 65536,
    image: true,
    reasoning: true,
    xhigh: true,
    thinkingLevels: ['off', 'low', 'high', 'max'],
    defaultThinkingLevel: 'high',
    thinkingLevelMap: { xhigh: 'max' },
    compat: { thinkingFormat: 'deepseek' },
  });
  assert.equal('inherits' in ok, false);

  const or = catalog.providers.openrouter['deepseek/deepseek-v4.1-flash-1214'];
  assert.deepEqual(or, {
    name: 'Deepseek/Deepseek V4.1 Flash 1214',
    context: 1048576,
    image: true,
    reasoning: true,
    xhigh: true,
    thinkingLevels: ['off', 'low', 'high', 'max'],
    defaultThinkingLevel: 'high',
    thinkingLevelMap: { off: 'none', xhigh: 'max' },
  });
  assert.equal('maxOutput' in or, false);
  assert.equal('inherits' in or, false);

  for (const provider of ['dashscope', 'dashscope-token-plan']) {
    const ds = catalog.providers[provider]['deepseek-v4.1-flash-1214'];
    assert.deepEqual(ds, {
      name: 'DeepSeek V4.1 Flash 1214',
      context: 1048576,
      maxOutput: 393216,
      image: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in ds, false, `${provider}/deepseek-v4.1-flash-1214 must not carry ${field}`);
    }
  }

  for (const [id, name] of [
    ['deepseek-v4-1-flash-261214', 'Deepseek V4.1 Flash (261214)'],
    ['deepseek-v4-1-flash-economy-261214', 'Deepseek V4.1 Flash Economy (261214)'],
  ]) {
    const entry = catalog.providers.volcengine[id];
    assert.deepEqual(entry, {
      name,
      context: 1048576,
      maxOutput: 393216,
      image: true,
      video: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in entry, false, `volcengine/${id} must not carry ${field}`);
    }
  }

  const vcCoding = catalog.providers['volcengine-coding']['deepseek-v4.1-flash-1214'];
  assert.deepEqual(vcCoding, {
    name: 'DeepSeek V4.1 Flash 1214',
    context: 1048576,
    maxOutput: 393216,
    image: true,
    video: true,
    reasoning: true,
  });

  const fb = catalog.fallbacks['deepseek-v4.1-flash-1214'];
  assert.deepEqual(fb, {
    name: 'DeepSeek V4.1 Flash 1214',
    context: 1000000,
    maxOutput: 384000,
    image: true,
    reasoning: true,
    xhigh: true,
  });
  assert.equal('inherits' in fb, false);
  for (const field of WIRE_FIELDS) {
    assert.equal(field in fb, false, `fallbacks.deepseek-v4.1-flash-1214 must not carry ${field}`);
  }
});

test('Volcengine Seed 2.2 Turbo, Coze 2.2 Turbo, GLM-5.4, and OpenRouter Muse Ember 1.1 match verified specs', () => {
  for (const [id, name] of [
    ['doubao-seed-2-2-turbo-261215', 'Doubao Seed 2.2 Turbo (261215)'],
    ['coze-2-2-turbo-261215', 'Coze 2.2 Turbo (261215)'],
  ]) {
    const expected = {
      name,
      context: 1048576,
      maxOutput: 262144,
      image: true,
      video: true,
      audio: true,
      reasoning: true,
    };
    const native = catalog.providers.volcengine[id];
    const fb = catalog.fallbacks[id];
    assert.deepEqual(native, expected);
    assert.deepEqual(fb, expected);
    for (const field of WIRE_FIELDS) {
      assert.equal(field in native, false, `volcengine/${id} must not carry ${field}`);
      assert.equal(field in fb, false, `fallbacks.${id} must not carry ${field}`);
    }
  }

  assert.deepEqual(catalog.providers.volcengine['glm-5-4-261123'], {
    name: 'Glm 5.4 (261123)',
    context: 1048576,
    maxOutput: 131072,
    image: true,
    video: true,
    reasoning: true,
  });

  const muse = catalog.providers.openrouter['meta/muse-ember-1.1'];
  assert.deepEqual(muse, {
    name: 'Meta/Muse Ember 1.1',
    context: 1048576,
    image: true,
    video: true,
    audio: true,
    reasoning: true,
  });
  assert.equal('maxOutput' in muse, false, 'OpenRouter Meta and Google Vertex endpoints disagree on max_completion_tokens');
  for (const field of WIRE_FIELDS) {
    assert.equal(field in muse, false, `openrouter/meta/muse-ember-1.1 must not carry ${field}`);
  }
});

test('Google Gemini Helium and gemini-4-helium alias land on gemini and fallbacks with shared google-thinking-level wiring', () => {
  for (const id of ['gemini-helium', 'gemini-4-helium']) {
    const native = catalog.providers.gemini[id];
    assert.deepEqual(native, {
      name: 'Gemini Helium',
      context: 1048576,
      maxOutput: 65536,
      image: true,
      video: true,
      audio: true,
      reasoning: true,
      thinkingLevels: ['low', 'medium', 'high'],
      defaultThinkingLevel: 'high',
      compat: { thinkingFormat: 'google-thinking-level' },
    });
    assert.equal('requiresCapabilities' in native, false);

    const fb = catalog.fallbacks[id];
    assert.deepEqual(fb, {
      name: 'Gemini Helium',
      context: 1048576,
      maxOutput: 65536,
      image: true,
      video: true,
      audio: true,
      reasoning: true,
    });
    for (const field of WIRE_FIELDS) {
      assert.equal(field in fb, false, `fallbacks.${id} must not carry ${field}`);
    }
  }

  assert.deepEqual(catalog.defaults.gemini, [
    'gemini-4-carbon',
    'gemini-4-neon',
    'gemini-helium',
  ]);
  assert.ok(catalog.providers.gemini['gemini-3.8-flash'], 'gemini-3.8-flash remains preserved');
  assert.equal(catalog.providers.openrouter['google/gemini-helium'], undefined,
    'OpenRouter google/gemini-helium currently returns 0 active endpoints');
});

test('every December 19 addition and updated default list survives v1 projection ungated', () => {
  const pairs = [
    ['gemini', 'gemini-helium'],
    ['gemini', 'gemini-4-helium'],
    ['mistral', 'mistral-5-flash'],
    ['mistral', 'mistral-5-nano'],
    ['openkodo', 'deepseek-v4.1-flash-1214'],
    ['openrouter', 'deepseek/deepseek-v4.1-flash-1214'],
    ['openrouter', 'mistralai/mistral-5-flash'],
    ['openrouter', 'mistralai/mistral-5-nano'],
    ['openrouter', 'meta/muse-ember-1.1'],
    ['dashscope', 'deepseek-v4.1-flash-1214'],
    ['dashscope-token-plan', 'deepseek-v4.1-flash-1214'],
    ['volcengine', 'doubao-seed-2-2-turbo-261215'],
    ['volcengine', 'coze-2-2-turbo-261215'],
    ['volcengine', 'deepseek-v4-1-flash-261214'],
    ['volcengine', 'deepseek-v4-1-flash-economy-261214'],
    ['volcengine', 'glm-5-4-261123'],
    ['volcengine-coding', 'deepseek-v4.1-flash-1214'],
  ];
  const fallbackIds = [
    'gemini-helium',
    'gemini-4-helium',
    'mistral-5-flash',
    'mistral-5-nano',
    'deepseek-v4.1-flash-1214',
    'doubao-seed-2-2-turbo-261215',
    'coze-2-2-turbo-261215',
  ];

  for (const doc of [catalog, v1Catalog]) {
    assert.deepEqual(doc.defaults.gemini, [
      'gemini-4-carbon',
      'gemini-4-neon',
      'gemini-helium',
    ]);
    assert.deepEqual(doc.defaults.openkodo, [
      'claude-sonnet-5-5',
      'gpt-6.2-sol',
      'deepseek-v4.1-flash-1214',
    ]);
    assert.deepEqual(doc.defaults.volcengine, [
      'doubao-seed-evolving',
      'doubao-seed-2-2-turbo-261215',
      'doubao-seed-2-1-pro-260915',
    ]);
    for (const [provider, id] of pairs) {
      const entry = doc.providers[provider]?.[id];
      assert.ok(entry, `schemaVersion ${doc.schemaVersion}: ${provider}/${id} must exist`);
      assert.equal('requiresCapabilities' in entry, false, `${provider}/${id} must not be gated`);
    }
    for (const id of fallbackIds) {
      assert.deepEqual(
        doc.fallbacks[id],
        catalog.fallbacks[id],
        `schemaVersion ${doc.schemaVersion}: fallbacks.${id} survives v1 projection`,
      );
    }
  }
  assert.equal(catalog.schemaVersion, 2);
  assert.equal(v1Catalog.schemaVersion, 1);
});
