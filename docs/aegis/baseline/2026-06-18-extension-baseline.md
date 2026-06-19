# Extension Baseline — Algorithm Visualizer Plugin

- Date: 2026-06-19
- Branch: `feature/algorithm-visualizer-plugin`
- Source of truth for product scope: [design doc](../../superpowers/specs/2026-06-18-algorithm-visualizer-plugin-design.md)
- Implementation plan: [plan](../plans/2026-06-18-algorithm-visualizer-plugin-implementation.md)

This baseline records module ownership, stable contracts, and verification evidence at the end of the MVP implementation pass.

## Module Ownership

| Module | Path | Responsibility |
| --- | --- | --- |
| leetcode-adapter | `src/content/leetcodeAdapter.ts` | Only place that reads leetcode.cn DOM; returns typed `ProblemContextResult`. |
| content entry | `src/content/contentApp.tsx`, `src/content/mountOverlay.ts` | Shadow DOM mount, launcher, viewer model, degradation notices. |
| problem-registry | `src/registry/problemRegistry.ts`, `src/registry/hot100Mvp.ts` | Source of truth for supported MVP problems and metadata. |
| templates | `src/templates/*.ts`, `src/templates/templateRegistry.ts` | 10 MVP animation templates + central index keyed by template id. |
| animation-engine | `src/engine/animationEngine.ts`, `src/engine/stepLimiter.ts` | Merge template steps with trace events; cap step count; fail-closed trace overlay. |
| tracer | `src/tracer/*` | JS Worker trace (acorn instrumentation), Pyodide Worker trace, controller with timeout + degradation. |
| viewer-ui | `src/ui/*` | Overlay shell, playback controls, stage, code/variable/complexity panels, degradation banner. |
| ai-explainer | `src/ai/aiSettings.ts`, `src/ai/aiExplainer.ts` | Optional, default-off AI enhancement; offline fallback always. |
| background | `src/background/serviceWorker.ts` | Only privileged surface: AI network call + optional host-permission grant. |
| shared | `src/shared/types.ts`, `src/shared/errors.ts`, `src/shared/messageContracts.ts` | Stable contracts + unified degradation model. |

## Stable Contracts

Defined in `src/shared/types.ts` and held stable unless the design doc is revised:

- `ProblemContext` — `{ problemId, slug, title, language, code, sampleInput, templateId? }`
- `TraceEvent` — `{ type, line?, variables, payload? }`
- `AnimationStep` — `{ id, title, explanation, codeLine?, visualState, variables, action }`
- `AnimationAction` — `highlight | move_pointer | push_stack | pop_stack | link_node | fill_cell | visit_node`

Trace contract (`src/tracer/jsTrace.ts`): `TraceFailureReason`, `TraceWorkerRequest`/`TraceWorkerResponse`, `PythonWorkerRequest`. Degradation model (`src/shared/errors.ts`): `DegradationReason`, `DegradationNotice`.

## Permission Strategy

`public/manifest.json` (MV3):

- `permissions`: `["storage"]` — only for AI settings persistence.
- `optional_host_permissions`: `["https://*/*"]` — requested at runtime per AI endpoint, never at install.
- `content_scripts.matches`: `https://leetcode.cn/problems/*` only.
- `web_accessible_resources`: fullscreen/index html + assets, scoped to leetcode.cn.

No host permissions are granted by default; the offline experience requires no network.

## Verification Evidence (2026-06-19)

```
npm run typecheck   -> tsc --noEmit, exit 0
npm run test        -> Test Files 11 passed (11); Tests 55 passed (55)
npm run build       -> tsc --noEmit && vite build, exit 0
                       [vite-plugin-static-copy] Copied 5 items (dist/pyodide/*)
                       dist/assets/content.js     ~26.9 kB
                       dist/assets/background.js   ~2.9 kB
                       dist/assets/twoSum-*.js   ~199.8 kB (React + UI chunk)
```

Manual extension QA steps: [docs/manual-test-checklist.md](../../manual-test-checklist.md).

## Known Follow-ups (post-MVP)

- Wire the live JS/Python trace into the content overlay (controller + worker exist and are tested; overlay currently plays template animation by default).
- Verify worker resource loading and Pyodide `indexURL` in a real packaged extension (content-script-created workers / web_accessible_resources nuance).
- Settings UI for AI configuration (storage layer and background flow are in place).
