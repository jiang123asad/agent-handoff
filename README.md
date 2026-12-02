# Agent Handoff

盲交接 + 两道闸的 AI 协作技能：一个 AI 执行，另一个 AI 只凭验收单和证据复核。

## 它解决什么

- 审查方看不到执行方的解释，避免被锚定
- 方案闸：执行前先审方案，1 分钟拦掉方向错误
- 结果闸：逐项证据，找不到就 `UNVERIFIABLE`
- `state.md` 说明该谁干、第几轮
- 最多两轮，第三轮由人裁决

## 支持场景

| Profile | 用途 |
|---|---|
| `paper` | 论文/报告：引文可追溯、数值可复算 |
| `code` | 代码：diff、复现、测试、失败路径 |
| `cad` | CAD：重开文件、回读质量/包围盒/干涉 |
| `doc` | 文档/表格：独立复算、交叉核对 |
| `generic` | 通用交付物：需求 1:1 对照 |

## 安装

把 `agent-handoff/` 复制到：

- 项目级：`<project>/.qoder/skills/agent-handoff/`
- 用户级：`~/.qoder/skills/agent-handoff/`

然后 `/skills reload` 或重启会话，使用 `/agent-handoff`。

## 快速开始

```bash
node agent-handoff/scripts/init-handoff.mjs --type paper --root D:\paper
```

1. 填 `_handoff/task.md`，用需求方原话。
2. 按 `agent-handoff/references/<profile>.md` 填 `_handoff/acceptance.md`。
3. 把 `_handoff/builder_prompt.txt` 给执行方；它先写 `plan.md`，停下等方案闸。
4. 方案闸：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\paper\_handoff\handoff.ps1 -Stage plan
```

5. 执行完成后，结果闸：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\paper\_handoff\handoff.ps1
```

`-Print` 可以预览提示词，不覆盖剪贴板。

## 目录

```
agent-handoff/
├── SKILL.md
├── scripts/init-handoff.mjs
├── assets/templates/    # task, acceptance, plan, state, manifest, prompts, handoff.ps1
└── references/          # paper, code, cad, doc, generic
```

## 要求

- Node.js 18+
- Windows PowerShell 5.1+（剪贴板辅助；不用剪贴板可以手动复制 `review_prompt.txt`）
- 任何能读写本地文件的 AI 工具（Qoder / Codex / WorkBuddy 等）

## 安全边界

- 不调用任何远程服务，不上传文件。
- 交接内容只在本机文件夹里。
- 审查方只读产物，只写 `review/`。

## License

未指定；默认保留所有权利。如需 MIT，请告知。
