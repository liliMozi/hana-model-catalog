# Model metadata maintenance

The catalog describes provider/model pairs, not account entitlements. A model
may require a subscription, regional availability, or invitation. Verify each
provider surface separately; do not copy API limits to a coding subscription
or advertise a new model ID merely because a related model exists.

Use exact documented IDs and token counts. Add only confirmed modalities and
protocol fields. Image input alone does not establish grounding coordinates.
Reasoning support does not imply every effort value is accepted; leave missing
information unspecified. Generic fallbacks contain descriptive metadata only,
plus — since schema v2 — the capability requirement of the model they mirror.

## Capability requirements and the v1 downgrade

Every release publishes two artifacts from one source tree: the complete v2
snapshot and a v1 projection with every gated entry removed. The rules an author
needs:

- `requiresCapabilities` is an optional array of 1–64 capability ids on a
  provider entry **or** a fallback. Ids are 1–64 characters, trimmed, free of
  control characters, not URL-shaped, unique within the array.
- The value set is open on purpose: never reject a catalog because a capability
  id is unrecognised. The vocabulary belongs to the client.
- Any `compat.thinkingFormat`, `compat.reasoningProfile`, `toolUse.dialect` or
  `toolUse.toolResultFormat` value outside the frozen v1 vocabulary **must** be
  gated. A v1 reader may drop an unknown value and send a different request
  shape, so an ungated unknown value is a protocol error, not a cosmetic issue.
  The compatibility vocabulary is fixed in `scripts/validate-catalog.mjs` and
  covered by tests. It describes the supported v1 reader baseline, not every
  historical client version.
- A fallback that aliases a gated provider entry must declare at least the same
  requirement — otherwise the fallback is a bypass route around the gate and the
  source tree is rejected. Aliases are matched the way the client resolves them:
  `-free` and `:route` suffixes, a vendor namespace, a dotted Claude version.
- Do not gate a model the current client already implements. Gating removes the
  entry from v1 for no benefit.

### Currently gated

| Entry | Requirement | Why |
| --- | --- | --- |
| `anthropic` / `claude-haiku-5-5` (`openkodo` / `claude-haiku-5-5` + fallback) | `anthropic-adaptive` | The `anthropic-adaptive` reasoning profile was added to the client after the frozen v1 vocabulary. A v1 reader would drop the profile and fall back to the always-on shape, which contradicts Haiku 5.5's documented ability to run with thinking off at `high` effort or below. [Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview), [thinking](https://platform.claude.com/docs/en/build-with-claude/thinking). |
| `moonshot` / `kimi-k3.1-pro`, `kimi-k3.1-pro-highspeed` (+ fallbacks) | `kimi-k31-native-openai` | K3.1 removed K2's `thinking` object and uses top-level `reasoning_effort` on the platform API. A v1 reader carrying the K2 profile would send the retired shape. [Model IDs](https://platform.kimi.ai/docs/models), [reasoning effort](https://platform.kimi.ai/docs/guide/use-reasoning-effort). |
| `kimi-coding` / `k3.1-pro`, `k3.1-pro-highspeed` | `kimi-k31-coding-openai` | Same wire change on the subscription surface, which has different defaults (subscription defaults to `high`, the platform API to `max`) and rejects thinking-off with a 400 rather than switching models. [Model configuration](https://www.kimi.com/code/docs/kimi-code/models.html). |

`claude-sonnet-5-5`, `claude-opus-5-5`, `claude-fable-5-1`, `gemini-4-argon` and
the other current entries keep their existing adapters and stay ungated in both
artifacts. The `kimi-coding` `k3` / `k3-256k` field corrections (default `high`,
`medium` mapping to `high`) stay expressed in v1, so those models are not gated.

## Codex OAuth speed tiers, December 25, 2026

The authenticated Codex model list reported `fast` in `additional_speed_tiers`
and `priority` (Fast) in `service_tiers` for GPT-6.3 Astra, GPT-6.2 Astra and
Sol, and GPT-6.1 Sol and Terra. This confirms the [Fast option](https://learn.chatgpt.com/docs/agent-configuration/speed)
for those five subscription entries, superseding the earlier reviews that left
speed unspecified. Availability depends on the account. Gateway entries and
generic fallbacks remain unchanged.

## Current reference entries

Reviewed September 5, 2026. Links are authoring documentation and are excluded
from the compiled artifact.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| OpenAI GPT-6 Astra | 1,050,000 context, 128,000 output, image input, five efforts from low through xhigh and max. [Model reference](https://developers.openai.com/api/docs/models/gpt-6-astra). The API default effort is left unspecified; the Codex default is not copied to the API surface. Tools use Responses. Fast is a service tier on the same model ID; EU residency excludes Fast. [Migration guide](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6-astra). |
| Codex OAuth GPT-6 Astra | Separate subscription surface. Official Codex model discovery reports 272,000 default context and 872,000 maximum context, medium default effort, and Fast. [Models](https://learn.chatgpt.com/docs/models), [Speed](https://learn.chatgpt.com/docs/agent-configuration/speed). Availability is account-dependent. Ultra is a Codex orchestration mode and is not advertised here as an API effort. |
| Claude Fable 5.1 / Mythos 5.1 | 1M context, 128k output, text/image input, always-on adaptive thinking, high default. Mythos requires invitation. [Release notes](https://platform.claude.com/docs/en/release-notes/overview), [Fable specifications](https://platform.claude.com/docs/en/models/fable-5-1/overview). |
| Claude Opus 4.8 / current Claude 5 families | Opus 4.8 has 1M context and 128k output. [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows). Fable/Mythos 5 and 5.1, Opus 5.5/5/4.8, Sonnet 5.5/5, and Haiku 5.5 support distinct low, medium, high, xhigh, max efforts. [Effort reference](https://platform.claude.com/docs/en/build-with-claude/effort). |
| Gemini 3.8 Flash | 1,048,576 input, 65,536 output, text/image/video/audio input. [Model reference](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash). Only low, medium, high efforts are documented, with medium default. [Thinking](https://ai.google.dev/gemini-api/docs/thinking). |
| Qwen 3.8 Max / Flash | 1M context, 131,072 output, text/image/video input. Max snapshot IDs 0902 and 2026-09-02 are both documented. [Max](https://help.aliyun.com/en/model-studio/qwen3-8-max), [Flash](https://help.aliyun.com/en/model-studio/qwen3-8-flash). Hybrid thinking uses enable_thinking. [Thinking guide](https://help.aliyun.com/en/model-studio/deep-thinking). Token-plan availability is a separate contract and is not inferred from these API entries. |
| MiniMax M3 | Retains the curated 500,000 context usability ceiling despite the officially advertised 1,000,000 maximum; this intentional limit is protected by the upstream-sync exclusion. Added verified video input and preserved output metadata. [Model invocation](https://platform.minimax.io/docs/guides/text-generation). |
| DeepSeek Flash | Reviewed September 11, 2026. Official API ID `deepseek-flash`, displayed as DeepSeek Flash, currently serves DeepSeek V4.1 Flash (released September 10). 1M context, 384k maximum output, text/image input; thinking can be disabled or set to low/high/max, with high as default. [Release announcement](https://deepseek.com/news/deepseek-v4-1-flash/), [Model details](https://api-docs.deepseek.com/quick_start/pricing/), [Thinking guide](https://api-docs.deepseek.com/guides/thinking_mode/). |
| Doubao Seed Evolving | Reviewed September 17, 2026. Unified rolling ID `doubao-seed-evolving` that always serves the latest Doubao version, focused on Agent and Coding scenarios. 1,048,576 context, 262,144 output, text/image/video input; a deep-thinking model. Available on the pay-as-you-go API and the Coding Plan subscription since August 21, 2026. [Model overview](https://www.volcengine.com/docs/82379/2549861), [Announcement feed](https://www.volcengine.com/docs/82379/1159178). |
| GLM 5.3 | Existing text-only 1M/128k metadata and low/high/max choices match the [official reference](https://docs.z.ai/guides/llm/glm-5.3). |

Opus 5, Sonnet 5, and Opus 4.8 retain an off choice. Sonnet 5 accepts disabled thinking; Opus 5 accepts it at high effort or below. Opus 4.8 starts with thinking off unless adaptive mode is configured. Fable/Mythos models reject disabled thinking. Sonnet 5.5 also rejects disabled thinking; its lowest setting is `between_tools` at high effort or below, which is not an effort level and is not advertised as one. Haiku 5.5 accepts disabled thinking at high effort or below. [Thinking configuration](https://platform.claude.com/docs/en/build-with-claude/thinking).

## December 19, 2026 additions

Reviewed December 19, 2026. This batch adds the new models and gateway mirrors released or opened between December 14 and December 19, 2026: Google `gemini-helium` (plus `gemini-4-helium` alias on Gemini API and fallback), Mistral `mistral-5-flash` and `mistral-5-nano` (Mistral API, OpenRouter, fallbacks), DeepSeek `DeepSeek-V4.1-Flash-1214` (live across OpenKodo, OpenRouter, DashScope, DashScope Token Plan, Volcengine Ark, Volcengine Coding Plan, and generic fallbacks; native DeepSeek API continues serving it through `deepseek-flash`), Volcengine Ark `doubao-seed-2-2-turbo-261215`, `coze-2-2-turbo-261215`, and `glm-5-4-261123` (plus Seed 2.2 Turbo and Coze 2.2 Turbo fallbacks), and OpenRouter `meta/muse-ember-1.1` (now live on paid Meta and Google Vertex endpoints). Curated defaults are refreshed for `gemini`, `openkodo`, and `volcengine`. Every updated entry ships ungated and appears in both `v2` and `v1`.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Google `gemini-helium` / `gemini-4-helium` (+ fallbacks) | Official ID `gemini-helium`, released December 18, 2026 (GA on both Free and Paid tiers, succeeding `gemini-4-hydrogen` and dropping the `4` prefix). `1,048,576` unified context window, `65,536` default per-request synchronous output cap, text/image/video/audio/document input, `google-thinking-level` compat with the shared `low`/`medium`/`high` ladder and `high` default. `gemini-4-helium` is also recorded in `providers/gemini.json` and `fallbacks.json` as an alias entry matching `gemini-helium` (matching Google's `/docs/models/gemini-4-helium` redirect and relay/user naming following the `gemini-4-*` pattern), while `defaults.gemini` recommends the official `gemini-helium`. Google also documents `minimal` and `xhigh` thinking levels, `"auto"` video processing, `page_image`-only default PDF extraction, and a shared 1M output/long-decode ceiling; those client-side extensions wait for client support and are not written into catalog fields (so the entries stay v1-safe and ungated). [Gemini Helium](https://ai.google.dev/gemini-api/docs/models/gemini-helium), [Thinking](https://ai.google.dev/gemini-api/docs/thinking), [Changelog](https://ai.google.dev/gemini-api/docs/changelog). |
| Mistral `mistral-5-flash` / `mistral-5-nano` (+ OpenRouter + fallbacks) | Official IDs `mistral-5-flash` and `mistral-5-nano` (public preview released December 17, 2026). Both document a `1M` (`1,048,576`) context window, `256K` (`262,144`) maximum output, text and image input, and native reasoning. Adjustable `reasoning_effort` (`low`, `high` default, `max`) is documented but left unwritten in the catalog pending client Mistral adapter verification (matching `mistral-large-4`). OpenRouter `mistralai/mistral-5-flash` and `mistralai/mistral-5-nano` are verified on the [endpoints API](https://openrouter.ai/api/v1/models/mistralai/mistral-5-flash/endpoints) and [Nano endpoints](https://openrouter.ai/api/v1/models/mistralai/mistral-5-nano/endpoints) (`1,048,576` context, `262,144` `max_completion_tokens`, text+image input, `reasoning` + `reasoning_effort`). [Mistral 5 Flash](https://docs.mistral.ai/models/mistral-5-flash), [Mistral 5 Nano](https://docs.mistral.ai/models/mistral-5-nano), [Reasoning guide](https://docs.mistral.ai/inference/conversations/reasoning). |
| DeepSeek `DeepSeek-V4.1-Flash-1214` (native `deepseek-flash` + OpenKodo + OpenRouter + DashScope + Volcengine + fallback) | Released December 14, 2026. On the native DeepSeek API, `deepseek-flash` now serves `DeepSeek-V4.1-Flash-1214` in place with unchanged limits (`1,000,000` context, `384,000` max output, text/image input, `off`/`low`/`high`/`max` with `high` default; [Pricing & models](https://api-docs.deepseek.com/quick_start/pricing/)). OpenKodo `deepseek-v4.1-flash-1214` is verified on the live [public models API](https://api.openkodo.dev/api/public/models) (`1,000,000` context, `65,536` `max_output`, text+image, `["none", "low", "high", "max"]`), inheriting `deepseek-v4.1-flash` with `thinkingLevelMap` and `compat.thinkingFormat: "deepseek"`. OpenRouter `deepseek/deepseek-v4.1-flash-1214` is verified on the [endpoints API](https://openrouter.ai/api/v1/models/deepseek/deepseek-v4.1-flash-1214/endpoints) (`1,048,576` context, all 61 endpoints advertise `reasoning` + `reasoning_effort`; `maxOutput` is `null` because endpoints disagree across `32,768`–`943,718`). DashScope and DashScope Token Plan add `deepseek-v4.1-flash-1214` (`1,048,576` context, `393,216` max output, text+image, reasoning, descriptive-only; [DashScope DeepSeek API](https://help.aliyun.com/en/model-studio/deepseek-api), [Token Plan](https://help.aliyun.com/zh/model-studio/token-plan-personal-overview)). Volcengine Ark adds `deepseek-v4-1-flash-261214` and `deepseek-v4-1-flash-economy-261214` (`1,048,576` context, `393,216` max output, text/image/video input, reasoning) and Volcengine Coding Plan adds `deepseek-v4.1-flash-1214` (`1,048,576` / `393,216`, text/image/video, reasoning; [Ark models](https://www.volcengine.com/docs/82379/1330310), [Coding Plan](https://www.volcengine.com/docs/82379/1925114)). Generic fallback `deepseek-v4.1-flash-1214` inherits the `deepseek-v4.1-flash` baseline descriptive subset. |
| Volcengine `doubao-seed-2-2-turbo-261215`, `coze-2-2-turbo-261215`, `glm-5-4-261123` (+ fallbacks) | Verified on the [Volcengine Ark model list](https://www.volcengine.com/docs/82379/1330310): `doubao-seed-2-2-turbo-261215` and `coze-2-2-turbo-261215` (released December 15, 2026) document `1024K` (`1,048,576`) context, `256K` (`262,144`) max output, text/image/video/audio input, and reasoning; `glm-5-4-261123` documents `1024K` (`1,048,576`) context, `128K` (`131,072`) max output, text/image/video input, and reasoning. Entries remain descriptive-only without a thinking ladder because Hana's Volcengine compatibility layer clamps `max`/`xhigh` to `high`. Generic fallbacks mirror `doubao-seed-2-2-turbo-261215` and `coze-2-2-turbo-261215`. |
| OpenRouter `meta/muse-ember-1.1` | Now live on the [endpoints API](https://openrouter.ai/api/v1/models/meta/muse-ember-1.1/endpoints) with two active paid endpoints (Meta `943,718` and Google Vertex `524,288`), superseding the December 14 `:free`-only exclusion. Records `1,048,576` context, text/image/video/audio input, and reasoning, omitting `maxOutput` because endpoints disagree. |

### Curated defaults, exclusions, and lifecycle notes

- `defaults.gemini` updates to `["gemini-4-carbon", "gemini-4-neon", "gemini-helium"]` (replacing `gemini-3.8-flash` while keeping `gemini-3.8-flash` in `providers/gemini.json`).
- `defaults.openkodo` updates to `["claude-sonnet-5-5", "gpt-6.2-sol", "deepseek-v4.1-flash-1214"]` (replacing `deepseek-v4.1-flash-1017` with its direct December 14 successor).
- `defaults.volcengine` updates to `["doubao-seed-evolving", "doubao-seed-2-2-turbo-261215", "doubao-seed-2-1-pro-260915"]`.
- `defaults.mistral` remains unchanged because `mistral-5-flash` and `mistral-5-nano` are in Public Preview.
- Excluded from this batch: OpenRouter `google/gemini-helium` (currently returns `endpoints: []`, 0 active endpoints on OpenRouter), OpenAI `gpt-live-1.2` and Google `gemini-live-1` / `lyria-4` (real-time voice/audio streaming models outside chat catalog scope), Google `gemini-decision-2` (routing/decision model), Volcengine `doubao-seed-world-1-0-preview-261215` (invitation-only 3D world-interaction preview) and `doubao-seedance-2-6-261215` (video generation), and OpenRouter `:batch` / `:tee` / `:free` / `~*` rolling routes and niche third-party endpoints (`juice/juice-1`, `xiaomi/mimo-v2.6-flash-mopd`, `openai/gpt-6.2-astra-pro`).
- Awareness notes (existing catalog entries preserved): Google completed the scheduled December 15, 2026 deprecation of `gemini-4-argon` (auto-routing to `gemini-4-carbon`), and OpenKodo removed older superseded models (`gpt-6-sol`, `glm-5.3*`, `kimi-k3*`, `qwen3.7/3.8*`, `MiniMax-M3*`, `qwen-image-3.0-pro`) from its live public list while historical IDs remain addressable here. No live paid invocation was made.

## December 14, 2026 additions

Reviewed December 14, 2026. This batch adds the major models released or opened across APIs and gateways between December 3 and December 14, 2026: OpenAI `gpt-6.3-astra` (API, Codex OAuth, OpenRouter, OpenKodo, fallback), Qwen `qwen4-35b-a3b` (DashScope, OpenRouter, fallback), the newly live OpenRouter and OpenKodo mirrors for MiniMax `MiniMax-M4`, Google `gemini-nano-banana-3` (`type: "image"` on Gemini and OpenRouter), Meta `muse-ember-1.1` on OpenKodo (plus fallback), and OpenKodo live catalog additions (`claude-fable-5-2`, `gpt-6-luna`, and `hy4` context expansion). Curated defaults are refreshed ahead of the December 15 `gemini-4-argon` deprecation and OpenKodo's `gpt-6.1-sol` removal. Every updated entry ships ungated and appears in both `v2` and `v1`.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| OpenAI `gpt-6.3-astra` (+ fallback) | Official ID `gpt-6.3-astra`, released December 11, 2026. `1,050,000` context (`922,000` max input), `128,000` max output, text/image/audio input (`video_read` is a Responses API tool rather than raw video input modality, so `video` is omitted). Fixed `reasoning.effort` accepts `low`, `medium`, `high`, `xhigh`, and `max` (no `none`/`off` choice), keeping `defaultThinkingLevel: "medium"` and the legacy `xhigh`→`max` map. Supports Fast mode (`serviceTiers: ["standard", "fast"]`), does not support Ultrafast or `pro` mode. [Model reference](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [Migration guide](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra), [Reasoning guide](https://developers.openai.com/api/docs/guides/reasoning). |
| Codex OAuth `gpt-6.3-astra` | Separate subscription surface. The [ChatGPT model guide](https://learn.chatgpt.com/docs/models) lists `gpt-6.3-astra` for Codex app and CLI with a `272,000` default context (configurable up to `872,000`). Following the November 25 owner convention for `gpt-6.2-astra`, `context` is curated at `500,000` with `api: "openai-codex-responses"`, leaving `maxOutput`, `maxContext`, `thinkingLevels`, `thinkingLevelMap`, `defaultThinkingLevel`, `serviceTiers`, and `audio` unset pending an authenticated discovery read. |
| OpenRouter `openai/gpt-6.3-astra` | Verified on the [endpoints API](https://openrouter.ai/api/v1/models/openai/gpt-6.3-astra/endpoints): OpenAI and Amazon Bedrock endpoints all report `1,050,000` context, `128,000` `max_completion_tokens`, text/image/audio input, and `reasoning_effort`. Keeps the `openai/gpt-6.2-astra` `openai-completions` gateway ladder (`low`/`medium`/`high`/`max`, `xhigh`→`max`, default `medium`) plus `audio: true`. |
| DashScope `qwen4-35b-a3b` (+ fallback) | Official ID `qwen4-35b-a3b`, released December 4, 2026. `1,000,000` context, text/image/video input, hybrid thinking via `enable_thinking` (thinking on by default). Official output cap is `128K` (`131,072`) in non-thinking mode and `256K` (`262,144`) in thinking mode; matching `qwen4-max`, `maxOutput` records `131,072` so non-thinking requests do not exceed the non-thinking ceiling. Absent from the personal Token Plan and Coding Plan tables, so subscription partitions are unchanged. [Model reference ZH](https://help.aliyun.com/zh/model-studio/qwen4-35b-a3b), [Model reference EN](https://help.aliyun.com/en/model-studio/qwen4-35b-a3b), [Thinking guide](https://help.aliyun.com/zh/model-studio/deep-thinking), [Token Plan](https://help.aliyun.com/zh/model-studio/token-plan-personal-overview). |
| OpenRouter `qwen/qwen4-35b-a3b` | Verified on the [endpoints API](https://openrouter.ai/api/v1/models/qwen/qwen4-35b-a3b/endpoints): `1,048,576` context, text/image/video input, reasoning supported; `maxOutput` is omitted because active endpoints disagree (`32,768` / `65,536` / `131,072` / `262,144` / `943,718`). |
| OpenRouter `minimax/minimax-m4` | Now live on the [endpoints API](https://openrouter.ai/api/v1/models/minimax/minimax-m4/endpoints) (previously 404 on December 3): single Minimax endpoint reporting `1,000,000` context, `524,288` `max_completion_tokens`, text/image/video input, reasoning supported. Added as a descriptive mirror without unverified gateway protocol overrides. |
| Google `gemini-nano-banana-3` (`gemini` & OpenRouter `google/gemini-nano-banana-3`) | Official ID `gemini-nano-banana-3`, released December 8, 2026. Image generation and conversational editing model (`131,072` input / `65,536` output, text+image in/out). Marked `type: "image"` with `image: true` so chat pickers exclude it while image tooling can identify it. [Model reference](https://ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3), [OpenRouter endpoints](https://openrouter.ai/api/v1/models/google/gemini-nano-banana-3/endpoints). |
| OpenKodo live sync (`claude-fable-5-2`, `gpt-6.3-astra`, `gpt-6-luna`, `MiniMax-M4`, `muse-ember-1.1`, `hy4`) + `muse-ember-1.1` fallback | Verified against OpenKodo's live [public models API](https://api.openkodo.dev/api/public/models): `claude-fable-5-2` (`1,000,000` / `128,000`, Anthropic adaptive-only wiring), `gpt-6.3-astra` (`1,052,672` / `128,000`, `openai-responses`, low–max without `off`), `gpt-6-luna` (`1,050,000` / `128,000`, `openai-responses`, low–max as reported by OpenKodo's `reasoning_efforts`), `MiniMax-M4` (`1,000,000` / `131,072`, image + reasoning), `muse-ember-1.1` (`1,048,576` / `524,288`, image + reasoning), and `hy4` context expanded from `262,144` to `1,000,000`. Generic `muse-ember-1.1` fallback records Meta's full documented multimodal input (`image`, `video`, `audio`) and `1,048,576` / `524,288` limits. |

### Curated defaults, boundaries, and deprecation notices

- `defaults.openai` updates to `["gpt-6.2-sol", "gpt-6.3-astra", "gpt-6-luna"]` (flagship `gpt-6.3-astra` replaces `gpt-6-sol` while keeping `gpt-6.2-sol` first).
- `defaults.openai-codex-oauth` updates to `["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra"]`.
- `defaults.gemini` updates to `["gemini-4-carbon", "gemini-4-neon", "gemini-3.8-flash"]` and `defaults.openrouter` updates to `["google/gemini-4-carbon", "openai/gpt-6.2-sol", "anthropic/claude-opus-5.5"]` ahead of the December 15, 2026 deprecation of `gemini-4-argon` (which auto-routes to `gemini-4-carbon`; [Deprecations](https://ai.google.dev/gemini-api/docs/deprecations)). The existing `gemini-4-argon` provider entries remain intact.
- `defaults.openkodo` updates to `["claude-sonnet-5-5", "gpt-6.2-sol", "deepseek-v4.1-flash-1017"]` because `gpt-6.1-sol` is no longer present in OpenKodo's live catalog.
- Excluded from this batch: `meta/muse-ember-1.1` on OpenRouter (only the promotional `:free` route has active endpoints through December 15), OpenAI Healthcare specialized configs (`gpt-6.3-astra-healthcare`, etc., gated to eligible organizations), `gemini-transcribe-1` (dedicated transcription model), and OpenKodo's `kind: "video"` generation models (outside the current `TYPE_ENUM` schema). Persistent reasoning on `gpt-6.3-astra` is a Responses API runtime mode rather than a fixed effort level and is not modeled as an effort value. No live paid invocation was made.

## December 7, 2026 additions: build-time baselines and DeepSeek V4/V4.1 gateway ladders

Reviewed December 7, 2026. This batch introduces optional `baselines.json` with build-time `inherits` expansion (stripped during compilation so `v1` and `v2` runtime schemas remain unchanged), promotes verified DeepSeek V4 / V4.1 thinking ladders on OpenKodo and OpenRouter, and adds a descriptive `deepseek-v4.1-flash` generic fallback. Every updated entry ships ungated and appears in both `v1` and `v2`.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Authoring `baselines.json` (`deepseek-v4.1-flash`, `deepseek-v4-pro`) | Build-time model-intrinsic baselines only (`name`, `context`, `maxOutput`, `image`, `reasoning`, `xhigh`, `thinkingLevels`, `defaultThinkingLevel`). Wire/gateway fields (`api`, `compat`, `thinkingLevelMap`, `serviceTiers`, `maxContext`, `legacyCompatibility`) and nested `inherits` are rejected in `baselines.json`. Provider entries may override any field or set a field to `null` to omit it; fallback entries inherit only the non-protocol descriptive subset. |
| OpenKodo `deepseek-v4.1-flash-1017`, `deepseek-v4.1-flash-economy`, `deepseek-v4-pro-0813` | Verified against OpenKodo's live [public models API](https://api.openkodo.dev/api/public/models) and [API reference](https://openkodo.dev/docs/api): all three report `reasoning_efforts: ["none", "low", "high", "max"]`, and the API reference states that DeepSeek runs in thinking mode by default, accepts `reasoning_effort` (`none`/`low`/`high`/`max`), and forwards `thinking: { "type": "disabled" }`. Entries inherit the DeepSeek V4.1 Flash / V4 Pro baselines while retaining OpenKodo's reported output caps (`65,536` for Flash variants, `131,072` for Pro), adding `thinkingLevelMap: { "xhigh": "max" }` and v1-safe `compat: { "thinkingFormat": "deepseek" }`. |
| OpenRouter `deepseek/deepseek-v4.1-flash`, `deepseek/deepseek-v4.1-flash-1017` | Verified against the OpenRouter [models API](https://openrouter.ai/api/v1/models) and [endpoints API](https://openrouter.ai/api/v1/models/deepseek/deepseek-v4.1-flash-1017/endpoints): every active endpoint advertises `reasoning` and `reasoning_effort`. Both mirrors inherit the `deepseek-v4.1-flash` ladder (`off`/`low`/`high`/`max`, `defaultThinkingLevel: "high"`, `xhigh: true`) with gateway mapping `thinkingLevelMap: { "off": "none", "xhigh": "max" }`, retain `1,048,576` context, and keep `maxOutput` omitted (`null`) because per-endpoint completion caps disagree (`131,072` / `262,144` / `384,000` / `393,216` / `943,718`). |
| Generic fallback `deepseek-v4.1-flash` | Inherits the descriptive subset of `deepseek-v4.1-flash` (`1,000,000` context, `384,000` output, `image: true`, `reasoning: true`, `xhigh: true`); carries no protocol-only fields. |

Boundaries recorded:
- Volcengine Ark `deepseek-v4-1-flash-261017` and `deepseek-v4-pro-ga-260813` stay descriptive-only because Hana's Volcengine compatibility layer currently clamps `max`/`xhigh` to `high`.
- No live paid invocation was made.

## December 3, 2026 additions

Reviewed December 3, 2026. This batch adds the major models released or opened for public API use between November 25 and December 3, 2026: StepFun `step-5` (and its OpenRouter mirror), MiniMax `MiniMax-M4` on both pay-as-you-go and Token Plan partitions, Amazon Ergo (`amazon/ergo-1.0` on OpenRouter plus bare/Bedrock fallbacks), Zhipu `glm-5.4` on the public `zhipu` API partition (superseding the November 25 Coding-Plan-only note) and OpenRouter, and inclusionAI `inclusionai/ling-3.2-air` on OpenRouter. Every entry ships ungated and appears in both `v2` and `v1`.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| StepFun `step-5` (+ fallback) | Official ID `step-5`. 1M context (`1,000,000` by the official integer), 64k (`65,536`) maximum output, text/image/video input, reasoning supported. `reasoning_effort` accepts `low`, `medium`, `high`, `xhigh`, and `max`, left unwritten in the catalog pending verification of Hana's StepFun adapter wiring (matching `step-5-preview`). [Step 5 EN](https://platform.stepfun.ai/docs/en/guides/models/step-5), [Step 5 ZH](https://platform.stepfun.com/docs/zh/guides/models/step-5), [reasoning guide](https://platform.stepfun.ai/docs/en/guides/developer/reasoning), [deprecations](https://platform.stepfun.com/docs/zh/guides/models/deprecations). |
| OpenRouter `stepfun/step-5` | Live-verified on the [endpoints API](https://openrouter.ai/api/v1/models/stepfun/step-5/endpoints): `1,000,000` context, `64,000` `max_completion_tokens` (gateway figure belongs only to OpenRouter while native retains `65,536`), text/image/video input, reasoning supported; descriptive subset only. |
| MiniMax `MiniMax-M4` (`minimax` & `minimax-token-plan` + fallback) | Official ID `MiniMax-M4`, available across pay-as-you-go API and M Plan / Token Plan. Uses the official `1,000,000` context window (leaving `MiniMax-M3` and `MiniMax-M3.1-Flash` at their curated `500,000` ceiling) and leaves `maxOutput` unset (no separate output cap documented). Supports text, image, and video input (audio-only files unsupported). Adaptive thinking is mandatory (`disabled` / `none` returns 400 error `2013`), and `output_config.effort` accepts `low`, `medium`, `high`, `xhigh`, and `max` with `max` as the default. Both `minimax` and `minimax-token-plan` declare `thinkingLevels`, `thinkingLevelMap: { "xhigh": "max" }`, `defaultThinkingLevel: "max"`, and `compat: { "thinkingFormat": "anthropic", "reasoningProfile": "anthropic-adaptive-only" }` (all v1-safe) so installed clients route M4 without 400 errors on utility probes; the generic fallback keeps only the descriptive subset. `minimax/minimax-m4` returned 404 on OpenRouter and is omitted. [Anthropic API reference](https://platform.minimax.cn/docs/api-reference/text-anthropic-api), [OpenAI API reference](https://platform.minimax.cn/docs/api-reference/text-openai-api), [model invocation](https://platform.minimax.cn/docs/guides/text-generation), [model list](https://platform.minimax.cn/docs/faq/models), [M Plan overview](https://platform.minimax.cn/docs/m-plan/intro). |
| Amazon Ergo (`openrouter` `amazon/ergo-1.0` + `ergo-1.0` / `amazon.ergo-1.0` fallbacks) | Released December 1, 2026. `1,048,576` context, `131,072` maximum output, text-only (`image`/`video`/`audio` omitted), fixed always-on reasoning (no adjustable effort ladder). Mirrored on OpenRouter (`amazon/ergo-1.0`) with generic descriptive fallbacks for bare/Bedrock lookups (`ergo-1.0`, `amazon.ergo-1.0`); no standalone `amazon` or `bedrock` provider partition is fabricated. [Hugging Face model card](https://huggingface.co/Amazon-FMR/Ergo), [OpenRouter endpoints](https://openrouter.ai/api/v1/models/amazon/ergo-1.0/endpoints). |
| Zhipu `glm-5.4` (`zhipu` + OpenRouter `z-ai/glm-5.4`) | General standalone `zhipu` Model API opened December 2, 2026, so `zhipu/glm-5.4` is added matching `zhipu-coding/glm-5.4` verbatim (`1,000,000` context, `131,072` output, text/image/video input, `low`/`high`/`max` with `max` default, `xhigh: true`), superseding the November 25 Coding-Plan-only note. OpenRouter `z-ai/glm-5.4` is verified on the [endpoints API](https://openrouter.ai/api/v1/models/z-ai/glm-5.4/endpoints) (`1,048,576` context, image+video, reasoning); `maxOutput` is omitted on the mirror because endpoints disagree (`131,072` / `262,144` / `943,718`). [Z.AI GLM-5.4](https://docs.z.ai/guides/llm/glm-5.4), [BigModel GLM-5.4](https://docs.bigmodel.cn/cn/guide/models/glm-5.4). |
| inclusionAI `inclusionai/ling-3.2-air` | Live-verified on the [OpenRouter endpoints API](https://openrouter.ai/api/v1/models/inclusionai/ling-3.2-air/endpoints): `262,144` context, `32,768` `max_completion_tokens`, text/image input, reasoning supported; descriptive mirror only. Not indexed under `antdigital/` on DashScope. |

### Curated defaults and scope notes

- `defaults.minimax` updates to `["MiniMax-M4", "MiniMax-M3.1-Flash", "MiniMax-M3"]` and `defaults.minimax-token-plan` updates to `["MiniMax-M4", "MiniMax-M3.1-Flash"]`.
- `defaults.stepfun` updates to `["step-5", "step-3.7-flash", "step-3.5-flash"]` (`step-5` supersedes `step-5-preview`, and `step-3.7-flash` replaces retired `step-3`).
- `defaults.zhipu` updates to `["glm-5.4", "glm-5.3-flashx", "glm-5.3"]` now that the public `glm-5.4` Model API is live.
- Real-time voice models (Gemini 4 Live / Live Translate), domain-niche or free experimental OpenRouter routes (`inclusionai/lingsante-3.1-air-vl`, `recursive/flint-v1.1:free`, `scaledown/toolcall:free`), and OpenRouter `~*` rolling aliases are intentionally excluded. No live paid invocation was made.

## November 30, 2026 addition: OpenKodo

Reviewed November 30, 2026 against OpenKodo's [getting started guide](https://openkodo.dev/docs/getting-started), [API reference](https://openkodo.dev/docs/api), [Claude Code guide](https://openkodo.dev/guides/claude-code), [Codex guide](https://openkodo.dev/guides/codex), and live public catalog endpoint (`https://api.openkodo.dev/api/public/models`).

This batch adds `providers/openkodo.json` (32 chat models + 4 `type: "image"` entries) and sets `defaults.openkodo` to `claude-sonnet-5-5`, `gpt-6.1-sol`, and `deepseek-v4.1-flash-1017`.

| Surface / family | Confirmed metadata and protocol split |
| --- | --- |
| Claude 5.5 (`claude-sonnet-5-5`, `claude-opus-5-5`, `claude-haiku-5-5`) | Routed through Anthropic Messages (`POST /v1/messages` on the root host) by the client rather than recording `api: "anthropic-messages"` in catalog JSON, keeping both `v1` and `v2` `API_ENUM` compatibility intact. Live OpenKodo `max_output` is `64,000` (rather than Anthropic's native `128,000`); thinking ladders and `compat` mirror `providers/anthropic.json`, so `claude-haiku-5-5` keeps `requiresCapabilities: ["anthropic-adaptive"]` and is omitted from `v1` and `defaults`. |
| OpenAI GPT (`gpt-6.1-sol`, `gpt-6-sol`, `gpt-6-astra`, `gpt-6.1-terra`, `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-6.2-sol`, `gpt-6.2-astra`) | Recorded with `api: "openai-responses"` on `/v1` (`POST /v1/responses`), using OpenKodo's reported context (`1,052,672`, except `1,050,000` for `gpt-6.1-terra`) and `128,000` `maxOutput`, with verified effort ladders (including `gpt-6.2-sol` and `gpt-6.2-astra` low–max without `off`). Native OpenAI `serviceTiers` are not copied onto the gateway. |
| DeepSeek, GLM, Kimi, Qwen, MiniMax, Hunyuan chat models | Stay on the provider default `openai-completions` surface (`/v1/chat/completions`) with descriptive metadata (`name`, `context`, `maxOutput`, `image`, `reasoning`) taken from `/api/public/models`. |
| Image models (`qwen-image-3.0`, `qwen-image-3.0-pro`, `wan2.7-image`, `wan2.7-image-pro`) | Marked `type: "image"` so chat projection excludes them; omitted from `defaults.openkodo`. |

No live paid invocation was made with an API key. Prompt-cache 1-hour TTL support is unverified: OpenKodo's public documentation does not mention `1h` or `ttl`, and `/api/public/models` publishes only a single 1.25× (5-minute) `cache_write_price_micros_per_mtok` tier.

## November 2026 additions

Reviewed November 25, 2026. This batch adds the overseas frontier models
released after the October 27 review: GPT-6.2 Astra and Sol on the OpenAI
API, the Codex OAuth partition and OpenRouter; Claude Fable 5.2 and Mythos
5.2 on Anthropic (Fable 5.2 mirrored on OpenRouter); Gemini 4 Carbon,
Hydrogen and Neon on Google and OpenRouter; and Mistral Large 4 on Mistral
and OpenRouter. Every entry ships ungated: each field it uses is a shape the
current client already implements, so the v1 projection keeps them all.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| OpenAI `gpt-6.2-astra` / `gpt-6.2-sol` | Official IDs, released November 17, 2026. 1,050,000 context, 128,000 maximum output, text/image input. `reasoning.effort` accepts low, medium (default), high, xhigh and max on the Responses API; unlike GPT-6.1 Terra and the GPT-6 line, the reference states that `none` is rejected, so the entries carry no off choice and keep the legacy xhigh→max map. Fast is a service tier on the same model ID. [Astra](https://developers.openai.com/api/docs/models/gpt-6.2-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol), [migration guide](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.2-astra). |
| Codex OAuth `gpt-6.2-astra` / `gpt-6.2-sol` / `gpt-6.1-sol` | Separate subscription surface. The public Codex model list now documents GPT-6.2 Astra and Sol and GPT-6.1 Sol for the app and the CLI, with default context windows of 272,000 for Astra and 500,000 for both Sol models (the Sol window can be raised toward 1M, but no authenticated discovery read was run, so `context` records the published default only). Astra's `context` was later set to a curated 500,000 by owner decision — the same convention as Terra's 800,000 — while the Sol entries keep their published defaults. As in the Terra batch, `maxOutput`, `maxContext`, `thinkingLevels`, `thinkingLevelMap`, `defaultThinkingLevel` and `serviceTiers` stay unset. GPT-6.1 Sol joins the partition because this batch is the first with a public Codex source for it — the Terra batch's deferral note still applies to the October review, not to this data. [ChatGPT model guide](https://learn.chatgpt.com/docs/models). |
| Anthropic `claude-fable-5-2` / `claude-mythos-5-2` | Official IDs, released November 9, 2026. 1M context, 128k output, text/image input, always-on adaptive thinking, high default, the five documented efforts low through max with the legacy xhigh mapping. Mythos requires an invitation. [Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/overview), [what's new](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2), [release notes](https://platform.claude.com/docs/en/release-notes/overview). |
| Google `gemini-4-carbon` / `gemini-4-hydrogen` / `gemini-4-neon` | Official IDs, released November 10, 12 and 18, 2026 respectively. 1,048,576 context, 65,536 default synchronous output cap, text/image/video/audio input, the low/medium/high thinking ladder through `google-thinking-level`. Documented default thinking level is medium for Carbon and high for Hydrogen and Neon. Hydrogen and Neon document an xhigh effort, but the client's `google-thinking-level` compat maps only low/medium/high and would reject xhigh, so that level is not advertised in this batch. [Carbon](https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon), [Hydrogen](https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen), [Neon](https://ai.google.dev/gemini-api/docs/models/gemini-4-neon), [changelog](https://ai.google.dev/gemini-api/docs/changelog). |
| Mistral `mistral-large-4` | Official ID `mistral-large-4`, 1,048,576 context, image input, always-on reasoning. The reference documents no separate output cap, so `maxOutput` is left unset; reasoning accepts low/medium/high effort (high default), but whether the client's Mistral adapter sends `reasoning_effort` is unverified, so no thinking ladder is recorded. [Model reference](https://docs.mistral.ai/models/mistral-large-4), [reasoning guide](https://docs.mistral.ai/inference/conversations/reasoning). |
| OpenRouter mirrors | `openai/gpt-6.2-astra`, `openai/gpt-6.2-sol`, `anthropic/claude-fable-5.2`, `google/gemini-4-carbon`, `google/gemini-4-hydrogen`, `google/gemini-4-neon` and `mistralai/mistral-large-4-0` verified against the [public model API](https://openrouter.ai/api/v1/models). Each mirror keeps its established gateway wiring: the GPT-6.2 pair carries `openai-completions` with the off-less low/medium/high/max ladder and the xhigh→max map; Fable 5.2 keeps the OpenRouter Anthropic adaptive profile; the Gemini trio keeps `thinkingFormat: openrouter` and the three-level ladder; `mistralai/mistral-large-4-0` reports 1,048,576 context and a 262,144 output cap that belongs only to the gateway. `anthropic/claude-mythos-5.2` returned 404 on OpenRouter and is not added. No paid invocation was performed. |
| Generic fallbacks | New fallbacks for `gpt-6.2-astra`, `gpt-6.2-sol`, `claude-fable-5-2`, `claude-mythos-5-2`, `gemini-4-carbon`, `gemini-4-hydrogen`, `gemini-4-neon` and `mistral-large-4` carry the descriptive subset only — no `api`, thinking ladder, compat or service-tier fields, matching the Terra and Argon fallback precedent. |

### Boundaries recorded but not expressed as fields

- GPT-6.2 rejects `reasoning.effort: none`, so the API and OAuth entries carry
  no off choice — an intentional absence, not a missing field.
- Three GPT-6.2 runtime notes stay out of the catalog: an additional Ultrafast
  service tier, the fact that editing the input prefix of a Responses
  conversation drops prior reasoning items, and a change in where
  `instructions` is applied. None alters a request shape the client sends.
- Fable 5.2 enforces a prompt-prefix check on every account and binds returned
  thinking blocks to the model and the account. That is runtime behaviour, not
  a request-shape change, so no `requiresCapabilities` is declared — but a
  client that rewrites history and replays the thinking blocks will get a 400
  and needs a client-side review.
- Gemini 4 Hydrogen and Neon also document an `xhigh` thinking level, an
  Interactions API surface and a long-decode output mode; all three wait for
  client support, so this batch records only the three shared levels and the
  65,536 synchronous cap.
- Mistral Large 4 always reasons and accepts low/medium/high effort with a
  high default. The ladder is documented here but not written into the entry,
  because the client's Mistral surface has not been verified to send it.

### Deprecation notices recorded this batch

Recorded for awareness only; no entry is removed in this batch.

- OpenAI retires `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3` and
  `o3-pro` on December 11, 2026.
- Anthropic retires `claude-opus-4-5` on January 22, 2027, and removes the
  Opus 4.8 fast-mode preview on November 30, 2026.
- Google auto-routes `gemini-2.5-pro` to Gemini 3.8 Flash and
  `gemini-2.5-flash` to Gemini 3.5 Flash-Lite starting December 1, 2026.

### Domestic providers

Same review window, domestic-side additions. Ling 3.1 Flash, the MiMo Token
Plan backfill and every OpenRouter mirror below were verified against the
linked public pages on November 25, 2026; no paid invocation was performed.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| DashScope `qwen4-max` | Official ID `qwen4-max`, released November 16, 2026. 1,000,000 context, 131,072 maximum output, text/image/video input, hybrid thinking via `enable_thinking`. [Model reference](https://help.aliyun.com/en/model-studio/qwen4-max). |
| DashScope `antdigital/Ling-3.1-flash` | Official ID `antdigital/Ling-3.1-flash`, released October 29, 2026, Beijing region only. 1,048,576 context, 262,144 maximum output (identical in thinking mode), text input only, `enable_thinking`. [Model reference](https://help.aliyun.com/zh/model-studio/ling-3-1-flash-by-antdigital). |
| Token Plan `qwen4-max` | Same entry added to the subscription partition; the plan model list keeps the per-model table. [Token Plan overview](https://help.aliyun.com/zh/model-studio/token-plan-personal-overview). |
| Zhipu Coding `glm-5.4` | Official ID `glm-5.4`, released November 23, 2026, Coding Plan only — the public API waits for a security review, so the `zhipu` partition intentionally has no entry. 1M context (1,000,000 by the existing convention), 131,072 output, text/image/video input, low/high/max efforts, max default. [Model guide](https://docs.z.ai/guides/llm/glm-5.4), [Coding Plan](https://docs.bigmodel.cn/cn/coding-plan/overview). |
| MiniMax `MiniMax-M3.1-Flash` (+ Token Plan) | Official ID `MiniMax-M3.1-Flash`, released October 19, 2026. Multimodal (text/image/video in), thinking always on. Context keeps the curated 500,000 usability ceiling that M3 established — the vendor advertises a 1M maximum. No documented output cap, so `maxOutput` is unset on both partitions. [Text generation guide](https://platform.minimax.io/docs/guides/text-generation), [model FAQ](https://platform.minimax.io/docs/faq/models). |
| MiMo Token Plan v2.6 trio | The Token Plan page now lists `mimo-v2.6-pro`, `mimo-v2.6-flash` and — on Pro and Max tiers — `mimo-v2.6-pro-ultraspeed`. The entries inherit the descriptive fields of the matching `mimo` partition records; no protocol field is copied. [Token Plan](https://mimo.mi.com/docs/zh-CN/price/token-plan). |
| OpenRouter mirrors | `qwen/qwen4-max` (1,000,000 / 131,072, image+video), `minimax/minimax-m3.1-flash` (1,048,576, image+video), `moonshotai/kimi-k3.1-pro` (1,048,576, image+video), `deepseek/deepseek-v4.1-flash-1017` (1,048,576, image) and `inclusionai/ling-3.1-flash` (1,048,576 / 262,144, text only) all verified live on the [endpoints API](https://openrouter.ai/api/v1/models). The Minimax and MoonshotAI mirrors carry no `maxOutput` because per-endpoint caps differ and the native entries document none. The DeepSeek mirror carries none either: its endpoints report 131,072 and 393,216 `max_completion_tokens`, so the native 384,000 is not copied onto the gateway. |
| Generic fallbacks | `qwen4-max`, `glm-5.4` and `MiniMax-M3.1-Flash` fallbacks mirror the descriptive subset of the nearest native entry; the MiniMax one keeps the curated 500,000 ceiling and no output cap. |

Boundaries recorded but not expressed as fields:

- `qwen4-max` documents `reasoning_effort` values low/high/xhigh and — since
  `qwen4-max-preview` — counts `max_tokens` against thinking plus answer
  tokens together. Neither changes the fields this batch writes; the entry
  keeps the established `enable_thinking` quirk.
- GLM-5.4 is Coding-Plan-only. The official guidance suggests a 512,000
  client-side window, but this batch keeps the partition's 1,000,000
  convention; with thinking switched off the model is forced to low effort.
- MiniMax M3.1 Flash always thinks and accepts five effort levels with a
  `max` default; the ladder is recorded here, not in the entry.

Changes registered for awareness only — nothing removed or rewritten:

- MiniMax retired the M2.5/M2.7 families on November 18, 2026 and renamed
  the subscription to M Plan.
- MiMo v2.5 stopped serving on October 21, 2026.
- DeepSeek `deepseek-chat` and `deepseek-reasoner` are disabled;
  `deepseek-flash` now serves V4.1-Flash-1017, and the announced V4 Pro
  redirect never happened.
- Kimi deprecated a batch of older platform models; `kimi-for-coding` now
  runs K2.8 Preview underneath, so its catalog metadata is stale pending a
  separate review.

### Curated defaults

Direct successors replace their predecessors in the three-model lists:
`defaults.openai` leads with `gpt-6.2-sol`, `openai-codex-oauth` leads with
`gpt-6.2-astra` and `gpt-6.2-sol` ahead of `gpt-6.1-terra`, `anthropic` swaps
`claude-fable-5-1` for `claude-fable-5-2`, and `openrouter` swaps
`openai/gpt-6.1-sol` for `openai/gpt-6.2-sol`. On the domestic side,
`dashscope` swaps `qwen3.8-max` for `qwen4-max`, `dashscope-token-plan`
points at `qwen4-max` alone now that `qwen3.8-max-preview` left the plan,
`zhipu-coding` leads with `glm-5.4` (glm-5.2 officially routes to 5.3),
`minimax` recommends `MiniMax-M3.1-Flash` ahead of `MiniMax-M3` after the
M2.7 retirement, `minimax-token-plan` narrows to `MiniMax-M3.1-Flash` as the
plan's only text model, and `mimo-token-plan` gains its first curated list
from the three confirmed v2.6 entries. The superseded entries stay in
`providers/`; gemini and mistral lists are unchanged.

## November 25, 2026 gap fill

Reviewed November 25, 2026. Backfill pass over domestic and gateway gaps,
plus one owner decision recorded below. Each numbered subsection is its own
commit.

| Item | Confirmed metadata and source |
| --- | --- |
| Codex OAuth `gpt-6.2-astra` context | Owner decision: `context` is now a curated 500,000 — the Codex public default window is 272,000 and the product can be raised toward 1M, matching the Terra convention (800,000) rather than the raw default. |
| `kimi-coding` `kimi-for-coding` refresh | The [official model table](https://www.kimi.com/code/docs/kimi-code/models.html) now identifies `kimi-for-coding` as K2.8 Preview: context up to 1,048,576, image and video input, top-level `reasoning_effort` of low/high/max with a `max` default, and thinking-off routed to the non-thinking K2.8 variant rather than rejected. `context` is corrected to 1,048,576, `defaultThinkingLevel` to `max`, `video` added, `thinkingLevels` keeps `off` because off still resolves to a served model, the K2-era `thinking`-object compat profile is removed (the documented wire parameter is `reasoning_effort`, the same shape as `k3`), and the undocumented `maxOutput` 32,768 is dropped. `visionCapabilities` is retained. No capability requirement is added: the no-compat K3 shape already ships ungated on this partition. |
| `kimi-coding` `kimi-for-coding-highspeed` (+ fallback) | New ID on the same page: K2.7 Code Highspeed, 262,144 context, image and video input, thinking always on and not adjustable (off requests route to the non-thinking K2.8 variant; no effort ladder is accepted), Pro tier and above. `reasoning` only, no levels. Same page as above. |
| DashScope `qwen3.7-max` / `qwen3.7-plus` / `qwen3.7-flash` (+ fallbacks) | Official IDs verified on the model detail pages ([max](https://help.aliyun.com/zh/model-studio/qwen3-7-max), [plus](https://help.aliyun.com/zh/model-studio/qwen3-7-plus), [flash](https://help.aliyun.com/zh/model-studio/qwen3-7-flash)). All three: 1,000,000 context, 131,072 max output, `enable_thinking` hybrid thinking. Max is text-only (it equals the 2026-05-20 snapshot; the 2026-06-08 snapshot adds image/text/video but is not the rolling ID), Plus and Flash take image/text/video. The research note predicting a 65,536 flash cap was wrong: the official page states 131,072, matching max and plus. |
| Token Plan Qwen additions | The [Token Plan model table](https://help.aliyun.com/zh/model-studio/token-plan-personal-overview) lists `qwen4-max` (already added), `qwen4-max-preview`, `qwen3.8-max`, `qwen3.8-flash`, `qwen3.7-max`, `qwen3.7-plus`, `qwen3.6-flash` and `auto`. The five missing chat IDs are added with the qwen4-max authoring shape; `qwen3.6-flash` uses the official 1,000,000/65,536 — which exposes that the older `dashscope` API entry (131,072/8,192) is stale and left for a separate review, since this batch only edits `kimi-for-coding`. `qwen4-max-preview` is skipped: its preview window ends 2026-11-25 10:00 UTC+8 and the model goes offline. `auto` is a routing alias, not a model. The DeepSeek (`deepseek-v4.1-flash`, `-1017`, `deepseek-v4-pro`, `-0813`, `deepseek-v4-flash-0731`), GLM (`glm-5.3`, `glm-5.2`) and media/image/audio rows are registered but not added per scope. |
| Coding Plan `qwen3.7-plus` | The [Coding Plan model list](https://help.aliyun.com/zh/model-studio/coding-plan) names `qwen3.7-plus` (image understanding) as its only qwen3.7/3.8 text model — `qwen3.7-max` is explicitly absent. Added to `dashscope-coding` with the same shape; `qwen3.6-plus`, `qwen3.5-plus`, `glm-5` and `MiniMax-M2.5` are out of this batch's scope. |
| OpenRouter Qwen 3.7 mirrors | `qwen/qwen3.7-max` (1,000,000/131,072, text only), `qwen/qwen3.7-plus` (1,000,000/131,072, the endpoint reports text+image only so `video` is not claimed), `qwen/qwen3.7-flash` (1,000,000/65,536 per the Alibaba endpoint — the 65,536 cap belongs to the gateway while the native page states 131,072). All verified on the [endpoints API](https://openrouter.ai/api/v1/models). |
| StepFun `step-5-preview` / `step-3.7-flash` (+ fallbacks) | [Step 5 Preview](https://platform.stepfun.com/docs/zh/guides/models/step-5-preview): 1M context (1,000,000 by the official integer), 64k max output, text/image/video input, `reasoning_effort` low/medium/high — the ladder is documented but not written because the client's StepFun adapter's effort wiring is unverified. [Step 3.7 Flash](https://platform.stepfun.ai/docs/en/guides/models/step-3.7-flash): 256K context (262,144), image/video input, no documented output cap, same three efforts left unwritten. `defaults.stepfun` leads with `step-5-preview`. The Step Plan subscription surface is registered but no partition is created in this batch. |
| OpenRouter backfill mirrors | Verified live on the endpoints API: `anthropic/claude-sonnet-5.5` and `anthropic/claude-fable-5.1` carry the Opus 5.5 mirror wiring (`xhigh`, `openrouter-anthropic-adaptive`) at 1,000,000/128,000. `moonshotai/kimi-k3` (1,048,576, image+video), `deepseek/deepseek-v4.1-flash` (1,048,576, image) and `z-ai/glm-5.3-prime` (1,000,000/131,072, text only, single endpoint) are descriptive mirrors; kimi-k3 and deepseek-v4.1-flash record no `maxOutput` because per-endpoint caps differ. |
| Native + mirrored `gemini-3.6-flash` / `gemini-3.5-flash-lite` (+ fallbacks) | Official model pages ([3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash), [3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite)): 1,048,576 input, 65,536 output, text/image/video/audio (+PDF) input, thinking supported. Native entries copy the `gemini-3.8-flash` shape with the low/medium/high ladder and a medium default; OpenRouter mirrors copy the `google/gemini-4-argon` wiring and match the endpoints API on context and output. |
| Mistral `mistral-medium-3-5` | [Official page](https://docs.mistral.ai/models/mistral-medium-3-5): dense 128B merged model, 256k context (262,144), image input, per-request `reasoning_effort`. Written descriptive-plus-reasoning with no level ladder, matching `mistral-small-4`; the official page names no output cap, so none is recorded. The page marks the model deprecated in favor of Mistral Large 4. |
| Agnes `agnes-2.5-flash` (+ fallback) | [Official catalog](https://github.com/AgnesAI-Labs/AgnesAI-Models/blob/main/MODEL_CATALOG.md): "512K" context, "65.5K" reference output limit, text+image, reasoning and tool calling over the same OpenAI-compatible surface as `agnes-2.0-flash`. Written as 524,288/65,536 with the 2.0 toolUse block verbatim; `defaults.agnes` now leads with it. |
| ERNIE `ernie-5.5-flash-preview` (+ fallback) | [Qianfan model list](https://cloud.baidu.com/doc/qianfan-docs/s/7m95lyy43) (updated 2026-11-11): context, max input and max output are all 1M — written as 1,048,576/1,048,576. Reasoning is always on at a fixed high effort, so `reasoning` is recorded with no ladder; no image input is listed. |
| Volcengine Ark dated IDs | All six verified on the official [Ark model list](https://ark.volcengine.com/region:cn-beijing/docs/model-list) (refreshed 2026-11-24): `kimi-k3-1-pro-261024` (1,048,576 / 1,048,576 max answer, image), `deepseek-v4-1-flash-261017` (1,048,576 / 393,216, image+video per its [model page](https://docs.volcengine.com/docs/ark/deepseek-v4-1-flash)), `deepseek-v4-pro-ga-260813` (1,048,576 / 393,216, text), `glm-5-3-flash-260828` (1,048,576 / 131,072, image), `glm-5-2-260617` (1,048,576 / 131,072, text) and `doubao-seed-2-1-lite-260915` (1,048,576 / 262,144, image+video like its Pro sibling). All carry deep thinking, so `reasoning` only — no per-model ladders. `defaults.volcengine` is unchanged. |

## October 26, 2026 addition: GPT-6.1 Terra

Reviewed October 27, 2026. This batch adds GPT-6.1 Terra to the OpenAI API,
the OpenRouter gateway and the Codex OAuth partition, adds the generic
fallback, and makes it the first entry of the Codex OAuth curated list. No
other model entry, and no other curated list, changes.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| OpenAI `gpt-6.1-terra` | Official ID `gpt-6.1-terra`, released October 26, 2026. 1,050,000 context, 128,000 maximum output, text/image input, text output. `reasoning.effort` accepts none (off), low, medium (default), high, xhigh and max; unlike GPT-6.1 Sol, the reference states that `none` is supported, so this entry keeps an off choice mapped to `none` alongside the legacy xhigh→max map. Tools use the Responses API, and Fast is a service tier on the same model ID. [Model reference](https://developers.openai.com/api/docs/models/gpt-6.1-terra). |
| OpenRouter `openai/gpt-6.1-terra` | Verified against the public endpoints API on October 27: 1,050,000 context, 128,000 `max_completion_tokens`, text/image input and accepted reasoning effort. The mirror keeps the GPT-6 Sol router wiring (`openai-completions`) and the off/low/medium/high/max ladder with off→none and the legacy xhigh→max map. No native service tiers, Responses wiring or Codex metadata are copied onto the gateway, and no paid invocation was made. [Endpoints API](https://openrouter.ai/api/v1/models/openai/gpt-6.1-terra/endpoints). |
| Codex OAuth `gpt-6.1-terra` | Separate subscription surface. Terra is announced for Codex in the desktop app and CLI ([models](https://learn.chatgpt.com/docs/models), [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)). The entry records the name, 800,000 context, image and reasoning input, and `api: openai-codex-responses` only. The 800,000 context is a curated owner decision for this partition, not an official maximum. |
| Generic `gpt-6.1-terra` fallback | Descriptive subset only: name, 1,050,000 context, 128,000 output, image and reasoning. No `api`, thinking, service-tier or window fields. |

### Why the OAuth entry carries no output, effort or speed fields

This batch did not run an authenticated discovery call, so the Codex OAuth
surface of Terra is not described by any public `context_window`,
`max_context_window`, `minimal_client_version`, effort or speed document. Rather
than copy the API numbers to the subscription surface, the entry leaves
`maxOutput`, `maxContext`, `thinkingLevels`, `thinkingLevelMap`,
`defaultThinkingLevel` and `serviceTiers` unset. Those fields stay unset until a
source-backed discovery read exists for this partition — the same standard that
keeps `gpt-6.1-sol` off the surface. Account access remains an entitlement the
catalog cannot state.

### Release compatibility

The entry declares no `requiresCapabilities`: every field it uses (`api` values
`openai-responses`, `openai-completions`, `openai-codex-responses`, the off and
xhigh thinking levels, and the xhigh→max map) is already carried by the GPT-6
Sol entries, so no new client capability is introduced and the entry appears in
both the v2 artifact and the v1 projection.

`defaults.openai` is unchanged. `defaults.openai-codex-oauth` is now
`gpt-6.1-terra`, `gpt-6-sol`, `gpt-6-luna`: Terra leads the three-model
recommendation and GPT-6 Astra leaves it, while the Astra provider entry on that
partition is preserved and remains reachable through discovery. The list stays
within the three-model cap, and every listed id exists in `providers/`.


## October 14, 2026 additions: Gemini 4 Argon and curated initial default lists

Reviewed October 14, 2026. This batch adds two provider entries for Gemini 4
Argon and replaces every curated `defaults` list with a recommendation of at
most three models. It does not re-assert that any provider is globally
current. Provenance is split below: only what is marked "public source
reviewed this batch" was checked against official public documentation in this
pass; everything else reuses the verified records already collected in this
file or the provider partitions, or is an explicit empty list awaiting
verification.

### Gemini 4 Argon (public source reviewed this batch)

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Native Google `gemini-4-argon` | Official ID `gemini-4-argon`, stable. Input text/image/video/audio/PDF, output text. One unified window of 1,048,576 tokens shared by input, thinking and output, so `context` records the unified limit. The default synchronous output cap is 65,536 tokens; a single response can exceed it only through long decode (background execution with `max_output_tokens` above 65,536), a continuation mode that is not recorded as `maxOutput`. Thinking uses `thinking_level` with documented `low`, `medium` (default) and `high`, and no off choice. Recorded as `compat.thinkingFormat: "google-thinking-level"` — an authoring string the existing schema already permits. The current client carries the matching native low/medium/high conversion, so the earlier client-build dependency for this entry is satisfied; older clients still do not act on the new format. No grounding coordinates are recorded because the model page does not confirm them. [Model page](https://ai.google.dev/gemini-api/docs/models/gemini-4-argon), [latest model](https://ai.google.dev/gemini-api/docs/latest-model?hl=en), [thinking](https://ai.google.dev/gemini-api/docs/thinking), [long decode](https://ai.google.dev/gemini-api/docs/long-decode). |
| OpenRouter `google/gemini-4-argon` | The public model API lists `google/gemini-4-argon` with `context_length` 1,048,576 and `max_completion_tokens` 65,536, text/image/audio/video/file input and text output. The gateway entry mirrors only the descriptive subset and the three thinking levels; its `compat.thinkingFormat` is `openrouter` and its `api` is `openai-completions`. The native `google-thinking-level` format is not copied onto the gateway and the native request parameters are not sent through it. No price fields and no paid invocation were used. [Public model API](https://openrouter.ai/api/v1/models). |

The generic `fallbacks` entry for native `gemini-4-argon` was added on October
25. It copies only the descriptive subset — name, 1,048,576 context, 65,536
output, text/image/video/audio input and reasoning — and carries no thinking
protocol. The native entry, the OpenRouter mirror's 65,536 completion cap, and
`defaults.gemini` are unchanged. A gateway-reported 943,718 completion figure is
not adopted: it differs from the existing synchronous output cap, and an
aggregate cap alone is not sufficient evidence for raising the documented
synchronous output limit.

### Release compatibility

Native `gemini-4-argon` is back in `defaults.gemini` ahead of
`gemini-3.8-flash`, matching the client's bundled baseline order. The current
client already carries the native low/medium/high thinking-level conversion, so
the earlier client-support gate is satisfied; the recommendation stays within
the three-model cap. The separately verified OpenRouter mirror retains its
existing gateway protocol and shortlist.

The `anthropic-adaptive` Haiku 5.5 entry is now carried by the v2 artifact with
an explicit `requiresCapabilities: ["anthropic-adaptive"]` gate, and is absent
from the v1 projection; that supersedes the earlier "wait for a client build"
note. See the capability-gating section above.

This release distributes data only. It does not ship client changes to
connection-time model selection, OAuth discovery, or saved model lists. A
short `defaults` array does not by itself cap models added through a client's
separate endpoint-discovery path. Account access and protocol support still
need to be checked for the actual client and provider surface.

### Curated initial default lists

The `defaults` block is now a curated recommendation of at most three models
per provider, not a provider directory. Full candidate discovery is preserved
by the complete `providers/` tree and the discoverable providers; no provider
or model entry was removed in this batch.

Public sources reviewed this batch for the recommendations (this is not a
claim that each listed model is the account-wide latest):

- OpenAI — [models](https://developers.openai.com/api/docs/models): GPT-6 Astra is the current flagship, then GPT-6.1 Sol and GPT-6 Luna. Codex OAuth surface — [models](https://learn.chatgpt.com/docs/models): GPT-6.1 Sol, GPT-6 Sol and GPT-6 Luna, with GPT-5.5 retiring from Codex on October 14, 2026. GPT-6.1 Sol is not added to the Codex OAuth partition because its `context_window` / `max_context_window` / `minimal_client_version` have no public source yet.
- Anthropic — [models overview](https://platform.claude.com/docs/en/about-claude/models/overview): the current line is Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5. The recommendation now includes Sonnet 5.5 (added October 25, 2026) because it reuses the native Anthropic adaptive contract already carried for Sonnet 5. Haiku 5.5 is published only in v2 with the `anthropic-adaptive` capability requirement; it remains absent from curated defaults and from v1.
- DeepSeek — [models and pricing](https://api-docs.deepseek.com/quick_start/pricing/): `deepseek-flash` serves DeepSeek-V4.1-Flash and `deepseek-v4-pro` serves V4-Pro-0813; the legacy `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` names are retired.
- xAI — [release notes](https://docs.x.ai/developers/release-notes): Grok 4.7 (September 21), Grok 4.6 (August 12), Grok 4.5 (July 8).
- Alibaba DashScope — [models](https://help.aliyun.com/en/model-studio/models): Qwen3.8 Max, Qwen3.8 Flash and Qwen3.8 Omni Flash.
- Xiaomi MiMo — [model releases](https://mimo.mi.com/docs/zh-CN/updates/model): the V2.6 series (September 22); [deprecations](https://mimo.mi.com/docs/zh-CN/updates/deprecate): `mimo-v2.5-pro` and `mimo-v2.5` stop accepting requests on October 21, 2026.
- Moonshot / Kimi — [model list](https://platform.kimi.ai/docs/models): current models are Kimi K3, Kimi K2.7 Code and Kimi K2.6; Kimi K2.5, the Moonshot V1 series and the Kimi K2 series are discontinued.
- Zhipu — [GLM-5.3](https://docs.z.ai/guides/llm/glm-5.3) and [Coding Plan model switching](https://docs.z.ai/devpack/latest-model): GLM-5.3 and GLM-5.3-Flash are available on the Coding Plan for all tiers. The API shortlist also includes `glm-5.3-flashx`, already verified in the September 22 entry below; that entry's explicit Coding Plan exclusion is preserved, so FlashX is not copied to the subscription shortlist.
- MiniMax — [model invocation](https://platform.minimax.io/docs/guides/text-generation): MiniMax-M3 and M2.7 are current; MiniMax-M3.1-Flash-Preview is subscription-only and is not added.
- Groq — [supported models](https://console.groq.com/docs/models): production models include OpenAI GPT-OSS 120B/20B, Llama 3.3 70B and Llama 3.1 8B.

Lists not re-checked against official pages in this batch reuse the records
above or the provider partitions and must not be read as a fresh
verification: agnes, baichuan, baidu-cloud, dashscope-coding,
dashscope-token-plan, hunyuan, kimi-coding, mistral, modelscope, opencode-go,
perplexity, stepfun, volcengine, volcengine-coding.

Empty recommendations and their reasons:

- fireworks — the current official chat leaders (GLM 5.3, Kimi K3, Qwen 3.8 Max, Ember-1) have no adopted full serving ID or protocol evidence in this batch; older entries are not padded in.
- infini — no sufficient official model-list check this batch.
- siliconflow — the current official leaders (Kimi K3, GLM-5.3, DeepSeek-V4.1-Flash, Hy4-preview) are not present with adopted serving IDs; older entries are not padded in.
- together — the current official leaders (Kimi K3, GLM-5.3, Qwen3.8-2.4T-A95B) are not present with adopted serving IDs; older entries are not padded in.
- mimo-token-plan — the Token Plan partition carries only the V2.5 series, which stops serving October 21, 2026, and no V2.6 plan membership is verified yet.
- ollama — availability is determined by the user's local pulls; the connection keeps the on-device discovery directory and adds no curated cloud list.

`xai-oauth` has no verified partition or recommendation; no OAuth partition is
created from the xAI API models. This catalog does not choose models for that
surface; each client retains its own OAuth selection policy.

## October 25, 2026 addition: Claude Sonnet 5.5 and Haiku 5.5

Reviewed October 25, 2026. This batch adds provider entries and generic
descriptive fallbacks for Claude Sonnet 5.5 and Claude Haiku 5.5. The Anthropic
curated default replaces Sonnet 5 with Sonnet 5.5; Haiku 5.5 is not added to any
curated list. It does not change any other model entry.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Claude Sonnet 5.5 | Official ID `claude-sonnet-5-5`, released September 28, 2026. 1M context, 128K output, text/image input, adaptive thinking on by default, five efforts low/medium/high/xhigh/max, and `high` as the API default. Requests that set `thinking: {"type": "disabled"}` return a 400 error; `between_tools` is the lowest up-front-thinking setting at high effort or below and is not an effort level, so the catalog keeps no off choice and does not add a between_tools level. The entry retains the legacy xhigh→max map alongside the full effort ladder so older clients keep their previous mapping while new clients can distinguish xhigh from max. No grounding coordinates are recorded because image input alone does not confirm them. [Model overview](https://platform.claude.com/docs/en/models/sonnet-5-5/overview), [Effort](https://platform.claude.com/docs/en/build-with-claude/effort), [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking). |
| Claude Haiku 5.5 | Official ID `claude-haiku-5-5`, released October 7, 2026. 1M context, 128K output, text/image input, adaptive thinking with effort, five efforts low/medium/high/xhigh/max, `medium` as the API default, and an `off` choice at high effort or below. The entry keeps the full ladder including off and the legacy xhigh→max map, and declares the new `anthropic-adaptive` reasoning profile so a matching client can send adaptive thinking with effort while still honoring the off choice. No grounding coordinates are recorded because image input alone does not confirm them. [Model overview](https://platform.claude.com/docs/en/models/haiku-5-5/overview), [Effort](https://platform.claude.com/docs/en/build-with-claude/effort), [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking). |

### The anthropic-adaptive profile requires a matching client

A client must implement `anthropic-adaptive` to send Haiku 5.5's adaptive
thinking requests while allowing thinking to be disabled. An older budget-based
adapter is not sufficient. The v2 entry therefore declares that capability;
a v2 reader lacking it must mark the model unavailable. The entry and its
fallback are excluded from v1 and from curated defaults. This allows the
catalog release to ship independently of a client release.
`anthropic-adaptive` must not replace or weaken `anthropic-adaptive-only`:
Fable, Mythos, Opus 5.5 and Sonnet 5.5 keep their always-on contract.

## October 25, 2026 additions: Kimi K3.1 Pro

Reviewed October 25, 2026. This batch adds native Moonshot API entries and
generic descriptive fallbacks for Kimi K3.1 Pro and Kimi K3.1 Pro Highspeed. It
does not change `defaults.moonshot` or create an OpenRouter mirror. The
separately verified Kimi Coding subscription surface is recorded in the next
section.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Kimi K3.1 Pro | Official ID `kimi-k3.1-pro`. 1,048,576 context; `max_completion_tokens` defaults to 131,072 and can be set up to 1,048,576, so `maxOutput` records the maximum settable value, not the default. Text/image/video input, text output. Thinking is always on and uses the top-level `reasoning_effort` field with `low`, `high`, `max`, and `max` as the default; there is no off choice. The entry keeps those three native efforts and the legacy xhigh→max map. No `compat` profile is added: K3.1 replaces K2's thinking object, and the K2 configuration must not be copied. The Argon long-decode exception is not applied here; 1,048,576 is the documented per-request settable ceiling. [Quickstart](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart), [Reasoning effort](https://platform.kimi.ai/docs/guide/use-reasoning-effort), [Model list](https://platform.kimi.ai/docs/models). |
| Kimi K3.1 Pro Highspeed | Official ID `kimi-k3.1-pro-highspeed`, documented as the high-speed variant with the same intelligence and about 2-3× speed. The catalog applies the same 1,048,576 / 1,048,576 limits and `low`/`high`/`max` ladder; no separate limits are inferred. [Quickstart](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart), [Model list](https://platform.kimi.ai/docs/models). |

### Client prerequisites before Kimi K3.1 recommendation

`defaults.moonshot` remains `kimi-k2.6`. K3.1 Pro uses top-level
`reasoning_effort`, not K2's `thinking` object, and fixes `temperature` at 1.0;
clients omit that sampling parameter. Complete assistant messages, including
`reasoning_content` and `tool_calls`, must be preserved on replay. These native
entries and their fallbacks declare `kimi-k31-native-openai` in v2 and are
excluded from v1. They can be published independently of a client release,
but a v2 reader must not enable them unless it implements the required contract.

No OpenRouter mirror is included in this native-API change. The OpenRouter Pro
ID has been observed, but its gateway effort contract differs from the native
API and is not adopted here. The separately verified Kimi Coding subscription
metadata is recorded in the next section.

## October 25, 2026 additions: Kimi Coding subscription models

Reviewed October 25, 2026 against the official [Kimi Code model configuration](https://www.kimi.com/code/docs/kimi-code/models.html).
This batch adds `k3.1-pro` and `k3.1-pro-highspeed` to the `kimi-coding`
partition and corrects the effort metadata for the existing `k3` and `k3-256k`
entries. It does not change `defaults.kimi-coding` or add other provider
partitions.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| `k3.1-pro` | Subscription ID `k3.1-pro`. Maximum context 1,048,576, plan-dependent: available on Plus and above on new plans (Moderato and above on legacy plans), with 1M context at Pro / Allegretto and above. Text/image/video input, text output. Thinking is always on with `reasoning_effort` low/high/max and a `high` default; this differs from the Moonshot API default `max`. `off` is not exposed because Kimi Code rejects a thinking-off request for K3.1 Pro with HTTP 400. The page documents no separate maximum output, so `maxOutput` is omitted. No `compat` profile is added. [Model configuration](https://www.kimi.com/code/docs/kimi-code/models.html). |
| `k3.1-pro-highspeed` | Subscription ID `k3.1-pro-highspeed`, the same intelligence as K3.1 Pro at about 2-3× speed. Same 1M plan-dependent context, text/image/video input, and low/high/max ladder with a `high` default. Available on Pro and above on new plans (Allegretto and above on legacy plans). No separate output limit is documented, so `maxOutput` is omitted. No `compat` profile is added. [Model configuration](https://www.kimi.com/code/docs/kimi-code/models.html). |
| `k3` / `k3-256k` correction | Both entries now expose the native `low`/`high`/`max` ladder instead of `medium`/`high`/`max`, and `thinkingLevelMap.medium` now maps to `high` instead of `low`. `k3` now defaults to `high` instead of `max`, and gains video input; `k3-256k` remains image-only. Their contexts stay 1,048,576 and 262,144, both plan-dependent in the same way as the subscription. `off` stays unavailable: Kimi Code routes a thinking-off request for K3 to K2.8 Preview without thinking, a different model rather than a native off state. Other legacy mappings and the historical `kimi-for-coding` entry are unchanged. [Model configuration](https://www.kimi.com/code/docs/kimi-code/models.html). |

Subscription availability is an account entitlement, not a catalog guarantee.
The Kimi Code default effort for K3.1 Pro and K3 is `high`, unlike the Moonshot
API default `max`; this partition records the subscription default. No separate
output limit is documented for the K3.1 Pro entries, so `maxOutput` is not
invented.

## September 30, 2026 additions

| Provider/model | Confirmed metadata and source |
| --- | --- |
| OpenAI GPT-6.1 Sol | Official ID `gpt-6.1-sol`, released September 30. 1,050,000 context, 128,000 maximum output, text/image input, text output. `reasoning.effort` accepts low, medium (default), high, xhigh, and max on the Responses API, and the reference explicitly states that `none` and `minimal` are not supported, so the entry exposes low/medium/high/xhigh/max with no off choice and medium as default. Tools use the Responses API; Chat Completions is documented without tool calling. Fast is a service tier on the same model ID, and EU data residency excludes Fast. [Model reference](https://developers.openai.com/api/docs/models/gpt-6.1-sol). |
| OpenRouter GPT-6.1 Sol mirror | Verified `openai/gpt-6.1-sol` against the public model API on September 30: 1,050,000 context, 128,000 completion cap, image input. The mirror retains the GPT-6 Sol router wiring with `openai-completions`, but the off choice is dropped because the underlying model rejects `none`. Native Responses and Codex wiring are not copied onto the gateway entry. [Public model API](https://openrouter.ai/api/v1/models). |
| Codex OAuth GPT-6.1 Sol | Not added. GPT-6.1 Sol is available in Codex in the desktop app and CLI ([model guide](https://learn.chatgpt.com/docs/models)), but no public source — the openai/codex repository or official documentation — states this partition's `context_window`, `max_context_window`, or `minimal_client_version`. The Codex catalog is delivered by the authenticated discovery endpoint, not a checked-in static list, so the entry waits on a verification call with an authenticated client before it is added. |

An `openai/gpt-6.1-sol-pro` ID is observable on the OpenRouter public model API
but has no official documentation. It is not added; the observation is recorded
here so a later review can decide whether to promote it.

## September 30, 2026 default-list gap backfill

The application's built-in default lists referenced these provider/model pairs
before the catalog carried them. Each entry records only officially documented
numbers; a pair without a published specification stays name-only.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Anthropic `claude-haiku-3-5-20241022` | The same model as the existing `claude-3-5-haiku` alias: 200,000 context, 8,192 output, image input. [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview). |
| Baidu `ernie-4.5-turbo-vl-32k` | Visual-understanding ERNIE 4.5 Turbo VL: 32K context, 12,288 output, image input. [Model list](https://intl.cloud.baidu.com/en/doc/qianfan/s/7m95lyy43-intl-en). |
| Baidu `ernie-4.0-turbo-128k` | 128K context, 4,096 output. [Large-model API](https://ai.baidu.com/ai-doc/AISTUDIO/rm344erns). |
| DashScope coding `qwen3-coder-plus` / `qwen3-coder-flash` | 1,000,000 context, 65,536 output, text only. [Plus](https://help.aliyun.com/en/model-studio/qwen3-coder-plus), [Flash](https://help.aliyun.com/en/model-studio/qwen3-coder-flash). |
| DashScope coding `qwen3-coder-next` | 262,144 context, 65,536 output. [Model page](https://help.aliyun.com/en/model-studio/qwen3-coder-next). |
| Fireworks `accounts/fireworks/models/llama-v3p3-70b-instruct` | 131,072 context; function calling and image input are both documented as unsupported, so no output cap or modalities are recorded. [Model page](https://fireworks.ai/models/fireworks/llama-v3p3-70b-instruct). |
| Fireworks `accounts/fireworks/models/deepseek-r1` | 163,840 context, 32,768 generation cap, reasoning, no image input. [Model page](https://fireworks.ai/models/fireworks/deepseek-r1). |
| Groq `mixtral-8x7b-32768` | Retired March 20, 2025; only the ID's documented 32,768-token window is recorded, with no output cap. [Deprecations](https://console.groq.com/docs/deprecations). |
| Hunyuan `hunyuan-large-latest` | The current official model list no longer specifies this API ID; name-only. [Hunyuan overview](https://cloud.tencent.com/document/product/1729/104753). |
| Infini `deepseek-r1`, `deepseek-v3-0324` | The platform does not publish per-model serving limits; name-only. |
| ModelScope `Qwen/Qwen3-235B-A22B` | Qwen3 hybrid model: 128K context (131,072), 32,768 output, text input, reasoning. [Qwen3 release](https://qwenlm.github.io/zh/blog/qwen3/). |
| SiliconFlow `deepseek-ai/DeepSeek-V3-0324`, `Qwen/Qwen3-8B`, `THUDM/GLM-4-9B-0414`, `Pro/deepseek-ai/DeepSeek-R1` | Context windows 163,840 / 131,072 / 32,768 / 163,840 taken from the provider's model pages. Those pages report an output ceiling identical to the context window; as with the existing DeepSeek-V3.2 entry, that duplicate figure is not copied and output stays unspecified. [Model catalog](https://www.siliconflow.com/zh/models). |
| StepFun `step-1-flash` | No current official specification for this ID; name-only. |
| Volcengine `doubao-seed-code` | 256K context with visual understanding; no documented output cap. [Model list](https://www.volcengine.com/docs/82379/1553586). |
| Zhipu `glm-4-air` | GLM-4-Air-250414: 128K context, 16K output. [GLM-4 guide](https://docs.bigmodel.cn/cn/guide/models/text/glm-4). |
| MiniMax / MiMo Token Plan partitions | New `minimax-token-plan` (8 IDs) and `mimo-token-plan` (9 IDs) subscription surfaces. Each entry keeps its display name and inherits only the descriptive fields (context, max output, modality, reasoning) of the matching base-partition entry; no protocol field is added. [MiniMax Token Plan](https://platform.minimax.io/subscribe/token-plan), [MiMo Token Plan](https://mimo.mi.com/docs/zh-CN/price/token-plan). |

Subscription partitions may carry metadata, not just a display name: the
existing `dashscope-token-plan` `qwen3.8-max-preview` entry already ships a full
entry with context, output, modality, reasoning and its thinking ladder. For the
MiniMax and MiMo Token Plan partitions only descriptive fields are inherited,
for a second reason: a provider partition shadows the generic fallback, so a
name-only entry would silently drop the context, output, modality and reasoning
metadata that the fallback supplied before the partition existed. Inheriting the
descriptive subset restores that watermark and lets the curated 500,000 context
ceiling of MiniMax M3 propagate to the subscription surface. Wire contracts stay
with the provider plugin — no subscription-specific source justifies copying an
API thinking ladder onto these entries.

## September 24, 2026 additions

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Codex OAuth GPT-6 Sol / Luna | The September 23 batch added both IDs only to the OpenAI API surface; this batch adds them to `openai-codex-oauth` after verifying the live Codex model-discovery endpoint (`GET /backend-api/codex/models`, reviewed September 24). The endpoint filters by the caller's `client_version` against each model's own `minimal_client_version` (both models require 0.155.0), so stale clients silently see an older subset. Both models report `context_window` 272,000 and `max_context_window` 872,000, text/image input, five efforts low through max (Luna has no ultra), a medium default, and the Fast speed tier. Following the current convention for this partition's new entries, `context` records the declared maximum window (872,000) rather than the smaller product default, and `maxContext` is therefore omitted; the GPT-6 Astra entry retains its earlier default-window plus `maxContext` form. Ultra is a Codex orchestration mode and is not advertised as an effort. `maxOutput` is not reported by the endpoint; 128,000 follows the partition's existing entries and the API surface. `gpt-reserve` and `codex-auto-review` are `visibility: hide` internal models and are not added. [ChatGPT model guide](https://learn.chatgpt.com/docs/models). |

OpenAI announces that GPT-5.5 retires from ChatGPT, ChatGPT Work, and Codex
on October 14, 2026 (the API surface is unaffected). The Codex OAuth entries
for `gpt-5.5` remain until then; removal from this partition will drive the
corresponding client list cleanup. [Retirement notice](https://learn.chatgpt.com/docs/models).

## September 23, 2026 additions

These additions preserve the existing schema and historical entries. Provider
availability and limits are reviewed separately from subscription entitlements.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Claude Opus 5.5 | Official ID `claude-opus-5-5`, released September 22. 1M context, 128K output (300K under the Batch API extended-output beta), text/image input, text output. Adaptive thinking is always on with no off choice, and the documented default effort is `medium`, unlike Fable 5.1's `high`. The entry keeps the five documented efforts low through max with the legacy xhigh mapping. The Opus 5 grounding coordinates are not carried over because the Opus 5.5 documentation does not confirm them, and image input alone does not establish grounding. Opus 5.5 Fast mode reached general availability on October 15, 2026 with no beta header required; the catalog still records no service tier. [Model overview](https://platform.claude.com/docs/en/models/opus-5-5/overview), [models comparison](https://platform.claude.com/docs/en/models/overview). |
| OpenAI GPT-6 Sol / Luna | Official IDs `gpt-6-sol` and `gpt-6-luna`, released September 22. 1,050,000 context and 128,000 output, text/image input, text output. Both document `reasoning.effort` values none, low, medium (default), high, xhigh, and max on the Responses API, so the entries expose off/low/medium/high/xhigh/max with off mapped to none and medium as default. Fast mode is documented at 2x the applicable rate on the same model ID, recorded as the standard/fast service tiers. No Codex OAuth entitlement is inferred from API availability in this batch; the Codex surface is verified and added separately in the September 24 batch. [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol), [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna). |
| OpenRouter mirrors | Verified `anthropic/claude-opus-5.5`, `openai/gpt-6-sol`, and `openai/gpt-6-luna` against the [public model API](https://openrouter.ai/api/v1/models) on September 23; all three report the native context and 128,000 completion caps with text/image input. The Opus 5.5 mirror retains the established OpenRouter Anthropic adaptive wiring used by Claude Opus 5, and the GPT-6 mirrors retain the GPT-5.6 router wiring with `openai-completions`; native Responses and Anthropic wire contracts are not copied onto gateway entries. |

Grok 4.7 was already recorded in the September 22 batch and is unchanged here.
The September 3 GPT-6 Astra entry is likewise unchanged; its documented effort
ladder starts at low, so it does not gain the off choice that Sol and Luna
explicitly document.

## September 22, 2026 additions

These additions preserve the existing schema and historical entries. Provider
availability and limits are reviewed separately from subscription entitlements.

| Provider/model | Confirmed metadata and source |
| --- | --- |
| Xiaomi MiMo V2.6 | Official IDs `mimo-v2.6-pro`, `mimo-v2.6-flash`, and `mimo-v2.6-pro-ultraspeed`, released September 22 in the Chinese announcement. 1M context and 128K output; text/image/audio/video input, text output, reasoning and function calling. The existing Xiaomi binary token convention is retained as 1,048,576 / 131,072 and is corroborated by OpenRouter's numeric records. UltraSpeed is a separately documented API ID, with customized access on the official platform; inclusion does not imply account entitlement. [Release log](https://mimo.mi.com/docs/zh-CN/updates/model), [model specifications](https://mimo.mi.com/docs/zh-CN/quick-start/summary/model), [announcement](https://mimo.mi.com/docs/zh-CN/news/latest/v2-6). No grounding coordinates or unverified effort controls are inferred from the multimodal capabilities. |
| xAI Grok 4.7 | Official ID `grok-4.7`, released September 21. 500,000 context, text/image input, text output; low/medium/high/xhigh efforts, high default. The official API declares no independent text-output limit, so `maxOutput` is omitted rather than invented. Grok 4.7 Fast is restricted to Cursor and Grok Build, not the public xAI API; no Fast model ID or service tier is added. Responses always returns encrypted reasoning, which callers must preserve unchanged; this data-only update does not implement a new replay protocol. [Model overview](https://docs.x.ai/developers/grok-4-7), [release notes](https://docs.x.ai/developers/release-notes). |
| GLM 5.3 FlashX | Official ID `glm-5.3-flashx`. Text/image/video input, text output, 1M context and 128K output, with the same text parameters as GLM 5.3. The existing official-provider convention remains 1,000,000 / 131,072. Thinking cannot be disabled; low/high/max choices retain the existing GLM Flash contract and recommended max. The official guide explicitly excludes FlashX from Coding Plan, so only the API surface is added. [Chinese model guide](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash), [English model guide](https://docs.z.ai/guides/vlm/glm-5.3-flash). |
| Qwen 3.8 Omni Flash | Official ID `qwen3.8-omni-flash`, with 1M context (the existing DashScope convention is 1,000,000), 131,072 output, text/image/audio/video input and text output. Supports function calling and reasoning. Its documented Chat Completions control is top-level `reasoning_effort`: low/medium/xhigh, default xhigh; minimal aliases low, high/max alias xhigh, and none disables thinking. The catalog exposes off/low/medium/high and explicitly maps high to the native xhigh, with high as the matching default; off maps to none. This preserves the supported schema's default-level vocabulary without inventing a new effort. `compat.supportsReasoningEffort` is explicit; no older Omni `enable_thinking` quirk is copied. The existing client still uses its provider adapter for video and the off switch; no paid API invocation was performed. No Coding Plan, Token Plan or Realtime entitlement is inferred. [Model specifications](https://help.aliyun.com/en/model-studio/qwen3-8-omni-flash), [thinking and invocation guide](https://help.aliyun.com/zh/model-studio/qwen-omni). |
| Doubao Seed 2.1 Pro 260915 | Exact snapshot `doubao-seed-2-1-pro-260915`, with 1024K context and 256K answer limit (1,048,576 / 262,144), multimodal understanding, reasoning and tool calling. The official model detail identifies it as the same model as the September 9 update of Seed Evolving. The dated snapshot is added only to the pay-as-you-go API; no new subscription snapshot ID is inferred. [Model list](https://www.volcengine.com/docs/82379/1593703), [model detail](https://ark.volcengine.com/region:cn-beijing/model/detail?name=doubao-seed-2-1-pro). GUI task support alone is not used to declare a coordinate format. |
| GPT Image 2.5 Sunburst / Flare | Official IDs `gpt-image-2.5-sunburst` and `gpt-image-2.5-flare`, released September 8. Both accept text/image input and generate/edit images through the Image API or the Responses image-generation tool. They are registered as `type: image`, not chat models. Their low/medium/high/xhigh/max/auto quality options are image quality, not a chat thinking ladder; no token context/output limits are guessed. No Codex OAuth entitlement is inferred. [Sunburst](https://developers.openai.com/api/docs/models/gpt-image-2.5-sunburst), [Flare](https://developers.openai.com/api/docs/models/gpt-image-2.5-flare), [release notes](https://developers.openai.com/api/docs/changelog). |
| OpenRouter mirrors | Separately verified `xiaomi/mimo-v2.6-pro`, `xiaomi/mimo-v2.6-flash`, `xiaomi/mimo-v2.6-pro-ultraspeed`, `x-ai/grok-4.7`, and `z-ai/glm-5.3-flashx` against the [public model API](https://openrouter.ai/api/v1/models) on September 22. MiMo entries report 1,048,576 / 131,072 with text/image/audio/video input. Grok reports 500,000 / 450,000 with image input; that output cap belongs only to OpenRouter. FlashX reports 1,048,576 / 131,072 with image/video input. Do not copy raw-provider wire settings onto these gateway entries. |

Xiaomi announces that `mimo-v2.5-pro` and `mimo-v2.5` stop accepting requests
on October 21, 2026 at 10:00 Beijing time, with no automatic replacement.
Their historical entries remain addressable for existing configurations;
applications must select a supported replacement before shutdown.
[Shutdown notice](https://mimo.mi.com/docs/zh-CN/updates/deprecate).

Realtime voice models, restricted-access research models, and unrelated
third-party routing models are not added in this batch. Generic fallbacks
for the new IDs contain descriptive capabilities only, never provider-specific
reasoning, API selection or subscription settings.

## Boundaries requiring runtime support

Kimi K3 and K2.7 Code are listed by the [official model directory](https://platform.kimi.ai/docs/models). K3 replaces K2's thinking object with top-level reasoning_effort and requires preserved reasoning_content; [reasoning reference](https://platform.kimi.ai/docs/guide/use-reasoning-effort). Do not copy K2 compatibility settings onto K3. Model-directory availability alone is not proof of Hana request compatibility.

Existing historical entries remain addressable for old configurations. Check
the upstream-sync exclusions before changing existing metadata: some limits
are deliberately conservative based on practical usability. The historical
baseline fixture stays frozen; its field-level check allows only the exact,
source-backed Kimi K3 corrections listed in the test, not silent drift.

The official DeepSeek API temporarily routes `deepseek-v4-flash` and
`deepseek-v4-flash-vision-exp` to V4.1 Flash. Use `deepseek-flash` for its
current capabilities; the historical V4 entries remain unchanged for baseline
compatibility and do not describe the new alias targets. The announced V4 Pro
redirect starts September 14, 2026 at 12:00 Beijing time and is not yet in
effect at this review. This update does not change third-party provider IDs
or infer native grounding support from image input.
