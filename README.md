# 算法可视化力扣插件 / Algorithm Visualizer for LeetCode CN

一个面向 `leetcode.cn/problems/*` 的 Chrome/Edge Manifest V3 浏览器插件，把经典算法题转化为可交互的分步动画。MVP 支持 JavaScript 与 Python，采用「题目模板主导 + 轻量代码追踪增强」架构：动画质量由内置模板保证，代码追踪只是增强，失败时自动回退。默认完全离线，不上传任何用户数据；AI 文案增强为可选项，需用户手动开启。

A Manifest V3 browser extension for `leetcode.cn/problems/*` that turns classic algorithm problems into interactive, step-by-step animations. Template-led with best-effort code tracing, offline-first, with optional opt-in AI explanations.

## 功能 / Features

- 力扣题目页右下角注入「算法演示」入口，使用 Shadow DOM 隔离，不污染页面样式。
- 右侧浮层与全屏页：动画舞台、播放控制（自动/暂停/上一步/下一步/调速/重置）、代码面板、变量面板、复杂度面板。
- 10 道 MVP 代表题的高质量分步动画。
- JavaScript（Web Worker）与 Python（Pyodide，离线打包）代码追踪，带超时与输出限制，失败回退模板动画。
- 明确的降级提示：页面识别失败、暂不支持、追踪失败、运行时加载失败、AI 不可用都有可读提示，绝不空白。
- 可选 AI 解释：默认关闭，API Key 仅存于扩展存储，未显式授权不发请求、不发送代码。

## 支持的题目 / Supported Problems (MVP)

| # | Slug | 算法类型 |
| --- | --- | --- |
| 1 | `two-sum` | Hash Table |
| 11 | `container-with-most-water` | Two Pointers |
| 3 | `longest-substring-without-repeating-characters` | Sliding Window |
| 20 | `valid-parentheses` | Stack |
| 206 | `reverse-linked-list` | Linked List |
| 102 | `binary-tree-level-order-traversal` | BFS |
| 46 | `permutations` | Backtracking |
| 300 | `longest-increasing-subsequence` | Dynamic Programming |
| 200 | `number-of-islands` | Graph Traversal |
| 23 | `merge-k-sorted-lists` | Heap |

非 MVP 题目会显示「暂不支持该题」并保留通用提示，不影响插件其余部分。

## 技术栈 / Tech Stack

TypeScript · Vite · React · Vitest (jsdom + Testing Library) · Web Worker · Pyodide · acorn + magic-string（JS 代码插桩）。

## 开发 / Development

```powershell
npm install
npm run dev         # Vite 开发服务器（用于调试全屏页 / 组件）
npm run typecheck   # tsc --noEmit
npm run test        # vitest run
npm run build       # tsc --noEmit && vite build -> dist/
```

## 构建与加载扩展 / Build & Load the Extension

1. 构建：
   ```powershell
   npm run build
   ```
   产物输出到 `dist/`，包含 `manifest.json`、`assets/`（content、background、全屏页）与离线打包的 `pyodide/`。
2. 打开 `chrome://extensions`（Edge 为 `edge://extensions`），开启「开发者模式 / Developer mode」。
3. 点击「加载已解压的扩展程序 / Load unpacked」，选择 `dist` 目录。
4. 打开任意受支持的题目页，例如 `https://leetcode.cn/problems/two-sum/`，点击右下角「算法演示」。

详细手动验收步骤见 [docs/manual-test-checklist.md](docs/manual-test-checklist.md)。

## 隐私 / Privacy

- **离线优先**：核心动画完全在本地运行，断网可用，不上传题目、代码或执行数据。
- **最小权限**：`manifest.json` 仅声明 `storage` 权限；AI endpoint 的 host 权限为 `optional_host_permissions`，仅在用户开启 AI 并授权时按需请求。
- **用户代码隔离**：JS/Python 代码在 Worker 中执行，不接触页面 Cookie、LocalStorage 或扩展 API。
- **AI 默认关闭**：API Key 仅保存在扩展存储；未开启「发送代码」时，AI 请求不包含用户代码。

## AI 设置 / AI Setting

AI 解释为可选增强：

- 默认 `enabled: false`，使用离线模板解释文案。
- 开启后需配置 OpenAI 兼容的 `endpoint`、`model` 与 `apiKey`（保存在扩展存储）。
- 后台 Service Worker 负责实际 API 调用与 `chrome.permissions.request` 授权流程，内容脚本不直接联网。
- 任何 AI 失败（未启用、缺 Key、网络错误、响应非法）都会回退到离线解释，不影响动画。

## 架构 / Architecture

- `src/content` — 力扣页面适配（`leetcodeAdapter`）、Shadow DOM 挂载、内容入口。
- `src/registry` — Hot100 MVP 元数据与支持状态的唯一真相来源。
- `src/templates` — 10 个题目模板与中央模板索引（`templateRegistry`）。
- `src/engine` — 模板步骤 + 追踪事件合并为 `AnimationStep[]`，步数限制。
- `src/tracer` — JS Worker 追踪（acorn 插桩）、Pyodide Worker 追踪、控制器（超时/降级）。
- `src/ui` — 浮层外壳、播放控制、各面板。
- `src/ai` — 可选 AI 设置与解释器。
- `src/background` — Service Worker：AI 代理与 host 权限流程。
- `src/shared` — 稳定契约类型与降级模型。

稳定契约 `ProblemContext` / `TraceEvent` / `AnimationStep` 见 `src/shared/types.ts`。

## 许可 / License

见仓库根目录（如未提供则为私有项目）。
