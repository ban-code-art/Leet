# 算法可视化力扣插件实现计划

日期：2026-06-18

## Goal

基于已批准的设计文档，实现一个面向 `leetcode.cn/problems/*` 的 Chrome/Edge Manifest V3 浏览器插件。MVP 支持 JavaScript 与 Python，采用“题目模板主导 + 轻量代码追踪增强”的架构，先完成 10 道代表题的高质量算法动画、代码高亮、变量面板、复杂度分析、降级策略和可选 AI 解释增强。

## Architecture

插件由以下边界清晰的模块组成：

- `leetcode-adapter`：内容脚本中的力扣页面适配层，只负责读取题目上下文。
- `problem-registry`：Hot100 元数据与 MVP 题目模板索引。
- `code-tracer`：JS Worker 与 Pyodide Worker 生成轻量 `TraceEvent[]`。
- `animation-engine`：将模板步骤和追踪事件合并为 `AnimationStep[]`。
- `viewer-ui`：右侧浮层、全屏页、动画舞台、播放控制器、代码与变量面板。
- `ai-explainer`：默认关闭的 AI 文案增强层，不参与核心动画生成。

## Tech Stack

- Chrome Extension Manifest V3
- TypeScript
- Vite
- React
- Vitest + jsdom + Testing Library
- Web Worker
- Pyodide npm 包，作为扩展资源离线打包
- DOM/SVG 为主，Canvas 只用于复杂网格或图动画

## Baseline/Authority Refs

- 产品设计文档：[docs/superpowers/specs/2026-06-18-algorithm-visualizer-plugin-design.md](../../superpowers/specs/2026-06-18-algorithm-visualizer-plugin-design.md)
- Aegis 基线治理：[docs/aegis/BASELINE-GOVERNANCE.md](../BASELINE-GOVERNANCE.md)
- Chrome 内容脚本官方文档：https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
- Chrome Service Worker 官方文档：https://developer.chrome.com/docs/extensions/develop/concepts/service-workers
- Chrome 权限声明官方文档：https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions
- Pyodide Web Worker 官方文档：https://pyodide.org/en/stable/usage/webworker.html

## Compatibility Boundary

- 插件只匹配 `https://leetcode.cn/problems/*`，不默认支持国际站。
- 默认离线运行，不上传用户代码、题目信息或执行数据。
- AI API 增强必须由用户手动配置并开启，失败时不影响离线动画。
- 内容脚本运行在隔离世界，不依赖或污染力扣页面全局变量。
- 用户代码执行必须在 Worker 或 sandbox iframe 中隔离，不能访问页面 Cookie、LocalStorage、网络请求或高权限扩展 API。
- 题目模板是动画质量的主来源；追踪失败时回退模板动画。
- MVP 范围固定为 10 道代表题，不把 Hot100 全量实现纳入第一轮交付。

## Verification

计划执行完成时至少通过以下验证：

```powershell
npm run typecheck
npm run test
npm run build
```

手动验收还需要在 Chrome/Edge 中加载 `dist` 扩展，在 `leetcode.cn/problems/two-sum/` 等 MVP 题目页确认：

- 入口按钮出现。
- 右侧浮层能打开。
- 当前题目、语言、代码和示例输入能读取。
- 模板动画能播放、暂停、上一步、下一步、调速。
- JS 与 Python 都能进入演示流程。
- Python 首次加载 Pyodide 时有明确加载状态。
- AI 增强关闭时不发起外部 API 请求。
- 不支持题目或追踪失败时有明确降级提示。

## Scope Check

### Facts

- 当前项目目录为空源码项目，仅已有设计文档和 Aegis 文档。
- 当前目录不是 Git 仓库，`git rev-parse --is-inside-work-tree` 失败。
- 目标是浏览器插件，不是独立 Web 应用或 VS Code 插件。
- MVP 支持 JavaScript 与 Python。
- 第一版只适配 `leetcode.cn`。

### Assumptions

- 执行阶段允许使用 npm 安装前端依赖。
- 执行阶段可以初始化 Git 仓库，或由用户提供已有仓库。
- UI 使用 React 是可接受的，因为右侧浮层和全屏页会有较多状态同步。
- 题目模板由本项目维护，不依赖在线题库实时导入。

### Unknowns

- 力扣当前代码编辑器 DOM 结构可能随站点更新变化，需要实际页面验证。
- Pyodide 打包体积和 Chrome 扩展加载性能需要实测。
- AI API 最终使用哪个供应商或 OpenAI-compatible endpoint，需要执行阶段按用户配置决定。

### Ripple Signal Triage

- Owner scope：从页面适配扩展到模板、追踪、动画和 UI 四个核心模块。
- Downstream scope：`AnimationStep` 类型会影响模板、播放器、AI 文案和测试快照。
- Contract scope：`ProblemContext`、`TraceEvent`、`AnimationStep` 是稳定契约，变更必须同步测试。
- Source-of-truth scope：设计文档是产品范围依据，`problem-registry` 是题目支持状态依据。
- Verification scope：不能只跑单元测试，必须包含扩展加载和力扣页面手动验证。

## File Map

执行计划会创建以下文件结构：

```text
package.json
package-lock.json
tsconfig.json
vite.config.ts
vitest.config.ts
index.html
fullscreen.html
public/
  manifest.json
  icons/
src/
  background/
    serviceWorker.ts
  content/
    contentApp.tsx
    leetcodeAdapter.ts
    mountOverlay.ts
  fullscreen/
    FullscreenApp.tsx
    main.tsx
  ui/
    AppShell.tsx
    AnimationStage.tsx
    CodePanel.tsx
    ComplexityPanel.tsx
    PlaybackControls.tsx
    StatusBar.tsx
    VariablePanel.tsx
    viewer.css
  shared/
    types.ts
    errors.ts
    messageContracts.ts
  registry/
    problemRegistry.ts
    hot100Mvp.ts
  templates/
    templateTypes.ts
    twoSum.ts
    containerWithMostWater.ts
    longestSubstringWithoutRepeatingCharacters.ts
    validParentheses.ts
    reverseLinkedList.ts
    binaryTreeLevelOrderTraversal.ts
    permutations.ts
    longestIncreasingSubsequence.ts
    numberOfIslands.ts
    mergeKSortedLists.ts
  engine/
    animationEngine.ts
    stepLimiter.ts
  tracer/
    jsTracer.worker.ts
    pyodideTracer.worker.ts
    traceController.ts
    traceGuards.ts
  ai/
    aiExplainer.ts
    aiSettings.ts
  tests/
    fixtures/
      leetcodeTwoSumPage.html
      mvpInputs.ts
    content/
      leetcodeAdapter.test.ts
    registry/
      problemRegistry.test.ts
    templates/
      mvpTemplates.test.ts
    engine/
      animationEngine.test.ts
    tracer/
      traceController.test.ts
    ui/
      playbackControls.test.tsx
```

## Stable Contracts

The implementation must keep these shared types stable unless the design document is revised:

```ts
export type SupportedLanguage = "javascript" | "python"

export type ProblemContext = {
  problemId: string
  slug: string
  title: string
  language: SupportedLanguage
  code: string
  sampleInput: string
  templateId?: string
}

export type TraceEvent = {
  type: "function_call" | "loop" | "variable_change" | "return" | "custom"
  line?: number
  variables: Record<string, unknown>
  payload?: unknown
}

export type AnimationAction =
  | "highlight"
  | "move_pointer"
  | "push_stack"
  | "pop_stack"
  | "link_node"
  | "fill_cell"
  | "visit_node"

export type AnimationStep = {
  id: string
  title: string
  explanation: string
  codeLine?: number
  visualState: unknown
  variables: Record<string, unknown>
  action: AnimationAction
}
```

## Task 0: Repository and Dependency Baseline

Files:

- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `vitest.config.ts`
- `public/manifest.json`
- `src/shared/types.ts`

Why:

Create a reproducible TypeScript extension baseline before any feature work.

Impact/Compatibility:

No runtime behavior yet. This establishes build, test, and extension packaging contracts.

Verification:

```powershell
npm run typecheck
npm run test
npm run build
```

Expected:

- `typecheck` exits 0.
- `test` exits 0 with at least one baseline contract test.
- `build` exits 0 and creates `dist/manifest.json`.

Steps:

- [ ] Write test: create `src/shared/types.test.ts` with compile-level examples for `ProblemContext`, `TraceEvent`, and `AnimationStep`.
- [ ] Verify RED: run `npm run test`; expected failure because project scripts and types do not exist yet.
- [ ] Minimal code: initialize npm project, install dependencies, create TypeScript/Vite/Vitest config, create MV3 manifest, and add `src/shared/types.ts`.
- [ ] Verify GREEN: run `npm run typecheck`, `npm run test`, and `npm run build`.
- [ ] Commit/checkpoint: if this directory is a Git repo, run `git add package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts public src && git commit -m "chore: initialize extension project"`; if not, record that Git initialization is required before commits.

Exact dependency command for execution:

```powershell
npm init -y
npm install react react-dom lucide-react pyodide
npm install -D typescript vite vitest jsdom @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @types/react @types/react-dom @types/chrome vite-plugin-static-copy
```

## Task 1: Page Adapter and Content-Script Entry

Files:

- `src/content/leetcodeAdapter.ts`
- `src/content/mountOverlay.ts`
- `src/content/contentApp.tsx`
- `src/shared/messageContracts.ts`
- `tests/fixtures/leetcodeTwoSumPage.html`
- `tests/content/leetcodeAdapter.test.ts`
- `public/manifest.json`

Why:

The plugin must reliably read the current `leetcode.cn` problem context before any animation can be generated.

Impact/Compatibility:

All force-specific DOM assumptions stay inside `leetcodeAdapter.ts`. Other modules consume only `ProblemContext`.

Verification:

```powershell
npm run test -- tests/content/leetcodeAdapter.test.ts
npm run build
```

Expected:

- Adapter test extracts slug `two-sum`, problem id `1`, Chinese title if present, current language, code, and sample input from fixture.
- Build includes a content script matched to `https://leetcode.cn/problems/*`.

Steps:

- [ ] Write test: create fixture HTML that includes a problem URL, title area, mock Monaco editor text, language selector text, and sample input block.
- [ ] Verify RED: run adapter test and confirm it fails because `leetcodeAdapter.ts` does not exist.
- [ ] Minimal code: implement `readProblemContext(document, location)` and `mountOverlayRoot()` with defensive selectors and null-safe fallbacks.
- [ ] Verify GREEN: run adapter test and build.
- [ ] Commit/checkpoint: `git add src/content src/shared tests/content tests/fixtures public/manifest.json && git commit -m "feat: read leetcode problem context"` when Git is available.

Adapter acceptance details:

- The adapter must parse slug from `location.pathname`.
- If code editor text cannot be read, return a typed adapter error instead of throwing an uncaught exception.
- If language cannot be read, default to unsupported state rather than pretending to support it.
- The content script must inject a Shadow DOM overlay root to avoid CSS conflicts with力扣页面.

## Task 2: Problem Registry and MVP Template Contracts

Files:

- `src/registry/problemRegistry.ts`
- `src/registry/hot100Mvp.ts`
- `src/templates/templateTypes.ts`
- `tests/registry/problemRegistry.test.ts`

Why:

The registry is the source of truth for what the plugin supports. It prevents UI, engine, and templates from hard-coding题目信息.

Impact/Compatibility:

Changing template IDs or slug mapping affects all downstream animation generation. Tests must lock these mappings.

Verification:

```powershell
npm run test -- tests/registry/problemRegistry.test.ts
npm run typecheck
```

Expected:

- 10 MVP slugs are registered.
- Every registry item has slug, problem id, title, algorithm type, template id, supported languages, and complexity summary.
- Unsupported slug returns a typed unsupported result.

Steps:

- [ ] Write test: assert exact MVP slugs and template IDs.
- [ ] Verify RED: registry test fails before registry exists.
- [ ] Minimal code: implement registry and template contract interfaces.
- [ ] Verify GREEN: registry tests and typecheck pass.
- [ ] Commit/checkpoint: `git add src/registry src/templates tests/registry && git commit -m "feat: add mvp problem registry"` when Git is available.

MVP registry entries:

```text
two-sum
container-with-most-water
longest-substring-without-repeating-characters
valid-parentheses
reverse-linked-list
binary-tree-level-order-traversal
permutations
longest-increasing-subsequence
number-of-islands
merge-k-sorted-lists
```

## Task 3: Animation Engine Core

Files:

- `src/engine/animationEngine.ts`
- `src/engine/stepLimiter.ts`
- `src/templates/twoSum.ts`
- `src/templates/reverseLinkedList.ts`
- `src/templates/numberOfIslands.ts`
- `tests/engine/animationEngine.test.ts`
- `tests/templates/mvpTemplates.test.ts`
- `tests/fixtures/mvpInputs.ts`

Why:

The engine must turn templates and trace events into a stable `AnimationStep[]` contract before UI work grows around it.

Impact/Compatibility:

`AnimationStep[]` is consumed by the player, AI explainer, tests, and full-screen page. Breaking this shape is a contract change.

Verification:

```powershell
npm run test -- tests/engine/animationEngine.test.ts tests/templates/mvpTemplates.test.ts
npm run typecheck
```

Expected:

- Two Sum, Reverse Linked List, and Number of Islands each generate deterministic steps for fixed sample inputs.
- Step count is limited to the configured maximum.
- Each step has `id`, `title`, `explanation`, `variables`, `visualState`, and `action`.

Steps:

- [ ] Write test: create fixture inputs for the first 3 templates and snapshot the important step fields.
- [ ] Verify RED: tests fail because engine and templates do not exist.
- [ ] Minimal code: implement template interface, first 3 templates, `mergeTemplateWithTrace`, and step limiting.
- [ ] Verify GREEN: engine and template tests pass.
- [ ] Commit/checkpoint: `git add src/engine src/templates tests/engine tests/templates tests/fixtures && git commit -m "feat: add animation engine and first templates"` when Git is available.

Template requirements:

- Two Sum must visualize array scan, hash insert, complement lookup, and match.
- Reverse Linked List must visualize `prev`, `curr`, `next` and link rewiring.
- Number of Islands must visualize grid visit, island counter, and DFS/BFS spread.

## Task 4: Viewer UI Shell and Playback Controls

Files:

- `src/ui/AppShell.tsx`
- `src/ui/StatusBar.tsx`
- `src/ui/AnimationStage.tsx`
- `src/ui/PlaybackControls.tsx`
- `src/ui/CodePanel.tsx`
- `src/ui/VariablePanel.tsx`
- `src/ui/ComplexityPanel.tsx`
- `src/ui/viewer.css`
- `src/content/contentApp.tsx`
- `src/fullscreen/FullscreenApp.tsx`
- `src/fullscreen/main.tsx`
- `fullscreen.html`
- `tests/ui/playbackControls.test.tsx`

Why:

Users need the agreed right-side overlay and full-screen learning surface with story playback and step debugging.

Impact/Compatibility:

UI consumes `AnimationStep[]`; it must not know template internals. Overlay CSS must be scoped and must not affect力扣页面.

Verification:

```powershell
npm run test -- tests/ui/playbackControls.test.tsx
npm run build
```

Expected:

- Playback controls render Auto/Pause, previous, next, speed control, reset, and full-screen action.
- Disabled states are correct at first and last step.
- Build produces content and full-screen extension assets.

Steps:

- [ ] Write test: render `PlaybackControls` with 3 fake steps and assert state transitions.
- [ ] Verify RED: UI test fails because controls do not exist.
- [ ] Minimal code: build reusable viewer shell, playback reducer, overlay panel, and full-screen entry.
- [ ] Verify GREEN: UI test and build pass.
- [ ] Commit/checkpoint: `git add src/ui src/content src/fullscreen fullscreen.html && git commit -m "feat: add viewer shell and playback controls"` when Git is available.

UI requirements:

- Default mode is automatic story playback.
- User can pause and move one step backward or forward.
- Right overlay must show status, animation, code, variables, explanation, and complexity.
- Full-screen page must reuse the same viewer components with a larger stage.

## Task 5: JavaScript Trace Worker and Integration

Files:

- `src/tracer/jsTracer.worker.ts`
- `src/tracer/traceController.ts`
- `src/tracer/traceGuards.ts`
- `tests/tracer/traceController.test.ts`
- `src/engine/animationEngine.ts`

Why:

JS tracing creates the connection between the user's current code and the template animation without turning the plugin into a full debugger.

Impact/Compatibility:

Tracing is best-effort. It must fail closed and never block template playback.

Verification:

```powershell
npm run test -- tests/tracer/traceController.test.ts
npm run typecheck
```

Expected:

- Simple JS function execution produces function call, loop, variable change, and return events.
- Infinite-loop guard returns a typed timeout failure.
- Engine still returns template animation if trace fails.

Steps:

- [ ] Write test: feed a small JS Two Sum solution into trace controller with sample input and assert trace event categories.
- [ ] Verify RED: tracer test fails because controller does not exist.
- [ ] Minimal code: implement Worker message protocol, execution timeout, output limit, and fallback result shape.
- [ ] Verify GREEN: tracer tests and typecheck pass.
- [ ] Commit/checkpoint: `git add src/tracer src/engine tests/tracer && git commit -m "feat: add javascript trace worker"` when Git is available.

Security requirements:

- Worker must receive code and input as data.
- Worker must not expose extension APIs to user code.
- Trace controller must cap runtime and serialized result size.

## Task 6: Python Pyodide Worker

Files:

- `src/tracer/pyodideTracer.worker.ts`
- `src/tracer/traceController.ts`
- `vite.config.ts`
- `tests/tracer/traceController.test.ts`

Why:

Python support is a product requirement. Pyodide preserves the default offline privacy model.

Impact/Compatibility:

Pyodide is large and must be lazy-loaded. If Pyodide fails, the UI must still show template animation.

Verification:

```powershell
npm run test -- tests/tracer/traceController.test.ts
npm run build
```

Expected:

- Unit tests cover controller-level Python trace success and failure using a mock Pyodide adapter.
- Build copies required Pyodide assets into `dist`.
- UI can display a loading state while Python runtime initializes.

Steps:

- [ ] Write test: add Python trace controller tests with mocked worker responses for success, timeout, and load failure.
- [ ] Verify RED: Python tests fail before worker integration exists.
- [ ] Minimal code: implement lazy Pyodide Worker loading, runtime status events, timeout handling, and Vite static copy for Pyodide assets.
- [ ] Verify GREEN: tests and build pass.
- [ ] Commit/checkpoint: `git add src/tracer vite.config.ts tests/tracer && git commit -m "feat: add python pyodide tracer"` when Git is available.

Execution notes:

- Do not load Pyodide when the current language is JavaScript.
- Do not block overlay rendering while Pyodide loads.
- Keep Python trace failures typed as recoverable results.

## Task 7: Complete the 10 MVP Templates

Files:

- `src/templates/containerWithMostWater.ts`
- `src/templates/longestSubstringWithoutRepeatingCharacters.ts`
- `src/templates/validParentheses.ts`
- `src/templates/binaryTreeLevelOrderTraversal.ts`
- `src/templates/permutations.ts`
- `src/templates/longestIncreasingSubsequence.ts`
- `src/templates/mergeKSortedLists.ts`
- `src/registry/hot100Mvp.ts`
- `tests/templates/mvpTemplates.test.ts`
- `tests/fixtures/mvpInputs.ts`

Why:

The MVP promise is 10 representative problems across major algorithm animation types.

Impact/Compatibility:

Every new template must use the same `AnimationStep[]` contract and registry shape.

Verification:

```powershell
npm run test -- tests/templates/mvpTemplates.test.ts
npm run typecheck
```

Expected:

- All 10 templates generate at least one initial step, at least one algorithm action step, and one completion step.
- Each template includes complexity and boundary explanation.
- No template exceeds default max step count for fixture inputs.

Steps:

- [ ] Write test: expand `mvpTemplates.test.ts` to assert all 10 registry templates generate valid step sequences.
- [ ] Verify RED: tests fail for the 7 missing templates.
- [ ] Minimal code: implement the remaining 7 templates and update registry imports.
- [ ] Verify GREEN: all template tests and typecheck pass.
- [ ] Commit/checkpoint: `git add src/templates src/registry tests/templates tests/fixtures && git commit -m "feat: complete mvp animation templates"` when Git is available.

Per-template animation focus:

- Container With Most Water: pointer movement, area comparison, discarded side rationale.
- Longest Substring Without Repeating Characters: window expansion, shrink, seen map/set, best length.
- Valid Parentheses: character stream, stack push/pop, mismatch.
- Binary Tree Level Order Traversal: queue, current level boundary, output level.
- Permutations: decision tree, choose, recurse, undo.
- Longest Increasing Subsequence: DP cell update, comparison source, global best.
- Merge K Sorted Lists: min-heap candidate competition, pop, push next, result chain growth.

## Task 8: AI Settings and Optional Explainer

Files:

- `src/ai/aiSettings.ts`
- `src/ai/aiExplainer.ts`
- `src/background/serviceWorker.ts`
- `src/ui/StatusBar.tsx`
- `src/ui/ComplexityPanel.tsx`
- `public/manifest.json`
- `tests/ai/aiExplainer.test.ts`

Why:

AI enhancement is optional but part of the approved design. It must improve explanation text without becoming a runtime dependency.

Impact/Compatibility:

The core animation must remain available when AI is disabled, unauthorized, unreachable, or returns invalid data.

Verification:

```powershell
npm run test -- tests/ai/aiExplainer.test.ts
npm run build
```

Expected:

- AI disabled returns offline explanations.
- Missing API key returns typed disabled state.
- API failure returns offline explanations.
- Optional host permission flow is isolated in background/service worker logic.

Steps:

- [ ] Write test: cover disabled, missing key, successful enhancement, and API failure.
- [ ] Verify RED: AI tests fail because module does not exist.
- [ ] Minimal code: implement settings storage, API request builder, response validator, and fallback merge.
- [ ] Verify GREEN: AI tests and build pass.
- [ ] Commit/checkpoint: `git add src/ai src/background src/ui public/manifest.json tests/ai && git commit -m "feat: add optional ai explanations"` when Git is available.

Privacy requirements:

- Default AI state is disabled.
- API key stays in extension storage.
- The UI must label when AI text is active.
- Sending code requires explicit user-enabled setting.

## Task 9: Degradation, Error States, and Manual Extension QA

Files:

- `src/shared/errors.ts`
- `src/ui/StatusBar.tsx`
- `src/ui/AppShell.tsx`
- `src/content/contentApp.tsx`
- `src/tracer/traceController.ts`
- `tests/engine/animationEngine.test.ts`
- `tests/ui/playbackControls.test.tsx`
- `docs/manual-test-checklist.md`

Why:

The plugin must remain useful when page parsing, tracing, Pyodide, templates, or AI fail.

Impact/Compatibility:

Typed recoverable failures prevent blank UI and preserve the offline-first design.

Verification:

```powershell
npm run test
npm run build
```

Manual:

```text
Load dist as unpacked extension.
Open https://leetcode.cn/problems/two-sum/
Open the algorithm demo overlay.
Switch between JS and Python code samples.
Trigger unsupported slug by visiting a non-MVP problem.
Disable network and confirm offline template animation still works.
```

Expected:

- No blank panel for known failure modes.
- Unsupported template shows clear fallback.
- AI failures do not block animation.
- Python runtime failures fall back to template animation.

Steps:

- [ ] Write test: add failure scenarios for unsupported template, trace failure, AI failure, and Pyodide failure.
- [ ] Verify RED: failure tests expose missing typed UI states.
- [ ] Minimal code: implement typed errors, user-facing degradation copy, and manual test checklist.
- [ ] Verify GREEN: full tests and build pass.
- [ ] Commit/checkpoint: `git add src tests docs/manual-test-checklist.md && git commit -m "feat: harden degradation states"` when Git is available.

## Task 10: Packaging and Release Readiness

Files:

- `README.md`
- `docs/manual-test-checklist.md`
- `public/manifest.json`
- `package.json`
- `docs/aegis/baseline/2026-06-18-extension-baseline.md`

Why:

The project needs clear build, load, test, and review instructions before it is usable by another developer or tester.

Impact/Compatibility:

Documentation must match actual commands and extension permissions.

Verification:

```powershell
npm run typecheck
npm run test
npm run build
```

Expected:

- README explains install, build, load unpacked extension, supported pages, MVP题目, privacy behavior, and AI setting.
- Manifest permissions match the minimal permission strategy.
- Baseline doc records module ownership and stable contracts.

Steps:

- [ ] Write test/evidence: run all verification commands fresh and capture key output in the baseline doc.
- [ ] Verify RED: identify any missing documentation or permission mismatch before finalizing docs.
- [ ] Minimal code/docs: update README, manual checklist, manifest comments via docs, and Aegis baseline snapshot.
- [ ] Verify GREEN: run all verification commands again after docs and packaging changes.
- [ ] Commit/checkpoint: `git add README.md docs public/manifest.json package.json && git commit -m "docs: document extension baseline and qa"` when Git is available.

## Implementation Order

1. Task 0 establishes build and type contracts.
2. Task 1 proves LeetCode page context extraction.
3. Task 2 locks MVP registry ownership.
4. Task 3 proves animation contract with 3 representative templates.
5. Task 4 builds the visible user experience.
6. Task 5 adds JS trace enhancement.
7. Task 6 adds Python offline tracing.
8. Task 7 completes 10 MVP templates.
9. Task 8 adds optional AI explanation.
10. Task 9 hardens failures and manual QA.
11. Task 10 packages the project for review.

## Risks and Mitigations

- 力扣 DOM 变化：所有选择器集中在 `leetcodeAdapter.ts`，并保留 typed failure。
- Pyodide 体积大：按需加载，右侧浮层先展示模板和加载状态。
- 用户代码写法多样：追踪是增强能力，模板动画是主路径。
- AI 隐私风险：默认关闭，明确授权，失败回退离线文案。
- 动画步骤过长：`stepLimiter` 统一限制 200 到 500 步。
- 当前目录不是 Git 仓库：执行前需要初始化 Git 或将提交步骤作为检查点记录。

## Rollback Surface

- 若 Pyodide 导致包体或加载问题，保留 Python 模板动画，暂时关闭真实 Python trace。
- 若 AI API 权限过宽，保留设置 UI，但默认禁用 AI 请求并移除 host permission。
- 若某个题目模板质量不足，从 registry 中标记为 unsupported，不影响其他题目。
- 若力扣页面读取失败，显示页面适配失败，不影响全屏页或离线样例演示。

## Retirement Track

- 无旧实现需要删除。
- 当 JS/Python 追踪稳定后，早期“纯模板演示”仍保留为追踪失败 fallback。
- 当 Hot100 扩展开始后，MVP registry 不退役；它成为 Hot100 registry 的子集和回归测试集合。

## Plan Self-Review

- Spec coverage：产品目标、页面适配、右侧浮层、全屏页、MVP 10 题、JS/Python、Pyodide、AI、隐私、安全、性能、降级和测试均有任务覆盖。
- Placeholder scan：未发现未完成标记、空泛描述或待补充内容。
- Type consistency：`ProblemContext`、`TraceEvent`、`AnimationStep` 与设计文档一致。
- Compatibility：离线优先、最小权限、`leetcode.cn` 范围、模板主路径和追踪降级均已明确。
- Verification：每个任务都有 exact commands 和 expected result。
- Dual-track：无旧实现，保留 fallback 的退休边界已记录。
