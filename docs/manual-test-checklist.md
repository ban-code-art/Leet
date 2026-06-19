# 手动验收清单 / Manual Test Checklist

算法可视化力扣插件（MVP）。每次发布前在 Chrome 或 Edge 中执行。

## 准备 / Setup

1. 运行命令验证（应全部通过）：
   ```powershell
   npm run typecheck
   npm run test
   npm run build
   ```
2. 打开 `chrome://extensions`，开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择项目的 `dist` 目录。
4. 确认扩展已加载且无错误（`dist/pyodide/` 中应存在 `pyodide.asm.wasm` 等文件）。

## 核心流程 / Core Flow

- [ ] 打开 `https://leetcode.cn/problems/two-sum/`，右下角出现「算法演示」入口按钮。
- [ ] 点击按钮，右侧浮层打开，且不破坏力扣页面样式（Shadow DOM 隔离生效）。
- [ ] 状态栏显示题号、标题、语言、模式、算法类型、模板状态与「AI off」。
- [ ] 动画自动播放，可暂停、上一步、下一步、重置、调速。
- [ ] 到达最后一步时自动停止在最后一帧。
- [ ] 重置后回到第 1 步且为暂停状态。
- [ ] 代码面板显示当前题目代码，变量面板随步骤更新，复杂度面板显示时间/空间复杂度。
- [ ] 点击全屏按钮，打开 `fullscreen.html`，组件以更大舞台复用。

## 语言 / Languages

- [ ] 将编辑器语言切换为 JavaScript，重新打开浮层可读取到当前代码。
- [ ] 将编辑器语言切换为 Python，浮层可识别语言为 python。
- [ ] （接入实时追踪后）Python 首次运行时浮层显示「加载运行时」状态，不阻塞模板动画。

## 模板覆盖 / Template Coverage

逐一访问以下 MVP 题目，确认动画可播放且无空白：

- [ ] two-sum
- [ ] container-with-most-water
- [ ] longest-substring-without-repeating-characters
- [ ] valid-parentheses
- [ ] reverse-linked-list
- [ ] binary-tree-level-order-traversal
- [ ] permutations
- [ ] longest-increasing-subsequence
- [ ] number-of-islands
- [ ] merge-k-sorted-lists

## 降级与错误 / Degradation

- [ ] 访问非 MVP 题目（如 `https://leetcode.cn/problems/add-two-numbers/`），浮层显示「暂不支持该题」提示且不空白。
- [ ] 在非题目页打开扩展上下文，浮层显示「页面识别失败」提示。
- [ ] 断网后离线模板动画仍可正常播放（核心动画不依赖网络）。
- [ ] AI 未配置时，状态栏显示「AI off」，且不发起任何外部请求（在 Network 面板确认）。
- [ ] 代码追踪失败时回退到模板动画，并显示「代码追踪失败 / 使用模板动画」提示。

## 隐私 / Privacy

- [ ] 默认状态下未声明任何 host 权限，未请求网络。
- [ ] 仅当用户手动开启 AI 并授权对应 endpoint 时，才发起 AI 请求。
- [ ] 未显式开启「发送代码」时，AI 请求体中不包含用户代码。

## 记录 / Notes

- 验证日期：
- 验证人：
- Chrome/Edge 版本：
- 发现的问题：
