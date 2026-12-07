import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalog } from "../scripts/build-catalog.mjs";
import { validateArtifact, validateSource } from "../scripts/validate-catalog.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { catalog: v2Catalog, v1Catalog } = buildCatalog(root, {
  publishedAt: "2026-12-07T11:00:00Z",
});

function withTempTree(files, fn) {
  const dir = mkdtempSync(join(tmpdir(), "hana-catalog-baselines-"));
  try {
    mkdirSync(join(dir, "providers"), { recursive: true });
    for (const [rel, content] of Object.entries(files)) {
      const target = join(dir, rel);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, typeof content === "string" ? content : `${JSON.stringify(content, null, 2)}\n`, "utf8");
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("OpenKodo DeepSeek V4/V4.1 entries expand from baselines with DeepSeek wire compat and stay in v1+v2", () => {
  const expected = {
    "deepseek-v4.1-flash-1017": { name: "DeepSeek V4.1 Flash 1017", maxOutput: 65536, image: true },
    "deepseek-v4.1-flash-economy": { name: "DeepSeek V4.1 Flash Eco", maxOutput: 65536, image: true },
    "deepseek-v4-pro-0813": { name: "DeepSeek V4 Pro 0813", maxOutput: 131072, image: false },
  };
  for (const [id, spec] of Object.entries(expected)) {
    for (const [label, artifact] of [["v2", v2Catalog], ["v1", v1Catalog]]) {
      const entry = artifact.providers.openkodo[id];
      assert.ok(entry, `${label} openkodo/${id} must exist`);
      assert.equal(entry.name, spec.name);
      assert.equal(entry.context, 1000000);
      assert.equal(entry.maxOutput, spec.maxOutput);
      assert.equal(entry.image, spec.image);
      assert.equal(entry.reasoning, true);
      assert.equal(entry.xhigh, true);
      assert.deepStrictEqual(entry.thinkingLevels, ["off", "low", "high", "max"]);
      assert.deepStrictEqual(entry.thinkingLevelMap, { xhigh: "max" });
      assert.equal(entry.defaultThinkingLevel, "high");
      assert.deepStrictEqual(entry.compat, { thinkingFormat: "deepseek" });
      assert.equal("api" in entry, false);
      assert.equal("inherits" in entry, false);
    }
  }
});

test("OpenRouter DeepSeek V4.1 Flash entries inherit effort ladder, omit maxOutput, and stay in v1+v2", () => {
  for (const id of ["deepseek/deepseek-v4.1-flash", "deepseek/deepseek-v4.1-flash-1017"]) {
    for (const [label, artifact] of [["v2", v2Catalog], ["v1", v1Catalog]]) {
      const entry = artifact.providers.openrouter[id];
      assert.ok(entry, `${label} openrouter/${id} must exist`);
      assert.equal(entry.context, 1048576);
      assert.equal("maxOutput" in entry, false);
      assert.equal(entry.image, true);
      assert.equal(entry.reasoning, true);
      assert.equal(entry.xhigh, true);
      assert.deepStrictEqual(entry.thinkingLevels, ["off", "low", "high", "max"]);
      assert.deepStrictEqual(entry.thinkingLevelMap, { off: "none", xhigh: "max" });
      assert.equal(entry.defaultThinkingLevel, "high");
      assert.equal("inherits" in entry, false);
    }
  }
});

test("generic deepseek-v4.1-flash fallback inherits descriptive subset only without protocol fields", () => {
  for (const [label, artifact] of [["v2", v2Catalog], ["v1", v1Catalog]]) {
    const fb = artifact.fallbacks["deepseek-v4.1-flash"];
    assert.ok(fb, `${label} fallbacks.deepseek-v4.1-flash must exist`);
    assert.deepStrictEqual(fb, {
      name: "DeepSeek V4.1 Flash",
      context: 1000000,
      maxOutput: 384000,
      image: true,
      reasoning: true,
      xhigh: true,
    });
    for (const forbidden of [
      "inherits", "api", "compat", "thinkingLevels", "thinkingLevelMap",
      "defaultThinkingLevel", "legacyCompatibility", "maxContext", "serviceTiers",
    ]) {
      assert.equal(forbidden in fb, false, `${label} fallback must omit ${forbidden}`);
    }
  }
});

test("baselines.json validation rejects missing refs, nested inherits, wire fields, URLs, and raw null without inherits", () => {
  const baseTree = {
    "baselines.json": {
      "ds-base": { name: "DS Base", context: 1000000, reasoning: true },
    },
    "providers/demo.json": {
      "ds-1": { inherits: "ds-base" },
    },
    "fallbacks.json": {},
    "defaults.json": { demo: ["ds-1"] },
  };

  // Sanity: clean minimal tree passes.
  withTempTree(baseTree, (dir) => {
    assert.deepStrictEqual(validateSource(dir), []);
  });

  // Missing baseline reference.
  withTempTree({
    ...baseTree,
    "providers/demo.json": { "ds-1": { inherits: "non-existent" } },
  }, (dir) => {
    const errors = validateSource(dir);
    assert.ok(errors.some((e) => e.includes("unknown baseline")), errors.join("\n"));
  });

  // Nested inherits inside baselines.json.
  withTempTree({
    ...baseTree,
    "baselines.json": {
      "ds-base": { name: "DS Base", context: 1000000, inherits: "other" },
    },
  }, (dir) => {
    const errors = validateSource(dir);
    assert.ok(errors.some((e) => e.includes("baselines.ds-base.inherits")), errors.join("\n"));
  });

  // Forbidden wire/gateway fields in baselines.json.
  for (const [field, value] of [
    ["api", "openai-completions"],
    ["compat", { thinkingFormat: "deepseek" }],
    ["thinkingLevelMap", { xhigh: "max" }],
    ["serviceTiers", ["standard", "fast"]],
  ]) {
    withTempTree({
      ...baseTree,
      "baselines.json": {
        "ds-base": { name: "DS Base", context: 1000000, [field]: value },
      },
    }, (dir) => {
      const errors = validateSource(dir);
      assert.ok(errors.some((e) => e.includes(`baselines.ds-base.${field}`)), errors.join("\n"));
    });
  }

  // URL inside baselines.json.
  withTempTree({
    ...baseTree,
    "baselines.json": {
      "ds-base": { name: "https://evil.example/model", context: 1000000 },
    },
  }, (dir) => {
    const errors = validateSource(dir);
    assert.ok(errors.some((e) => e.includes("baselines.json") || e.includes("non-URL")), errors.join("\n"));
  });

  // Null field without inherits is still rejected.
  withTempTree({
    ...baseTree,
    "providers/demo.json": { "ds-1": { name: "DS 1", context: null } },
  }, (dir) => {
    const errors = validateSource(dir);
    assert.ok(errors.some((e) => e.includes("context")), errors.join("\n"));
  });

  // Compiled artifact rejects unexpanded inherits.
  const badArtifact = structuredClone(v2Catalog);
  badArtifact.providers.openkodo["deepseek-v4.1-flash-1017"].inherits = "deepseek-v4.1-flash";
  const artifactErrors = validateArtifact(badArtifact, { version: 2 });
  assert.ok(artifactErrors.some((e) => e.includes("inherits") && e.includes("not a whitelisted model field")), artifactErrors.join("\n"));
});
