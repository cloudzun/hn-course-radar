---
title: "AI 与课程项目雷达: 2026-12-18"
date: 2026-12-18T08:13:20+08:00
draft: false
description: "今日前沿实践聚焦于智能体驱动的工业级内容生产与深度工程落地"
categories: ["每日雷达"]
tags: ["TypeScript", "Claude Code", "DeepSeek", "Python", "MCP", "project-radar"]
---

**生成时间**: 2026-12-18 08:13:20 (UTC+8)  
**信息源覆盖**: GitHub 新兴高星 · Hacker News (Show HN) · Hugging Face Spaces · Lobste.rs · 开源中国 / 量子位开源项目  
**AI 编排**: Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW)

## 📝 今日看点

今日前沿实践聚焦于智能体驱动的工业级内容生产与深度工程落地。在国产与开源生态中，OpenGame 与 OpenTV 展现了 Coding Agent 赋能游戏研发与短剧动态漫制作的端到端管线，结合提示词逆向库，为数字内容创作的教学改造提供了绝佳案例。与此同时，Termexo 终端协同工具与 ApiGo 的 MCP 服务治理平台进一步降低了智能体嵌入研发底座的门槛。而 TruTuring 基于 Lean 4 的定理自主发现闭环，则标志着 AI 正式从工程辅助迈向严密的科学探索，极具科研教学与进阶实训价值。

<!--more-->

## 🤖 AI 应用、Agent 与国产开源案例

### 1. [GPT代码生成视频与提示词逆向拆解技能库](/projects/2026-12-18-gh-zhenbai123-gpt-code-video-skills/)

**来源**: `GitHub 国内生态` · **合集**: 「国内大模型生态实战」 · **评分**: 可复刻 5/5 · 教学 5/5 · 进阶（3-5 小时）  
**链接**: [完整拆解 →](/projects/2026-12-18-gh-zhenbai123-gpt-code-video-skills/) · [项目主页 (github.com)](https://github.com/zhenbai123/GPT-code-video-skills)

该项目是一套面向多大模型生态的一站式 AI 编程视频技能包（video-code-studio）。它全量收录了 662 个开源视频生成与剪辑工具，支持 GPT、Claude、豆包、千问、MiniMax 等主流国内外模型。项目核心融合了基于 rea-video 的逆向拆解与提示词反推引擎，并结合零依赖本地切镜抽帧脚本，可自动化完成元数据探查、关键帧提取、转场判别、提示词逆向反推以及纯代码级动画导演闭环。

**核心技术栈**：`Python` · `GPT` · `Claude` · `豆包` · `千问`  
**课程改造灵感**：结合**通义千问（Qwen）或 DeepSeek** 搭建本地化视频分析 Agent，读取 reverse_video_probe.py 提取的三联关键帧，自动生成符合国内电商/短视频营销风格的分镜脚本与爆款文案。

---

### 2. [OpenGame：基于AI Agent的游戏开发与多端分发工作室](/projects/2026-12-18-gh-nexu-io-opengame/)

**来源**: `GitHub 国内生态` · **合集**: 「Vibe Coding 实战案例」 · **评分**: 可复刻 4/5 · 教学 5/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-18-gh-nexu-io-opengame/) · [项目主页 (github.com)](https://github.com/nexu-io/opengame)

OpenGame 是一个面向独立开发者和工作室的开源超级游戏 Agent 框架。它通过标准化 Agent 技能与 MCP 协议，将 **DeepSeek (DSH)**、**Claude Code** 和 **Codex** 等 20+ 款编程智能体转变为全栈游戏研发引擎。该项目内置了 25+ 套可即时二创的玩法模板，能够驱动 Unity、Unreal Engine 进行 3D 场景开发及 9:16 小游戏制作，并一键打包分发至微信小游戏、抖音、TapTap、Telegram 等主流平台与可玩广告网络。

**核心技术栈**：`TypeScript` · `Unity` · `Unreal` · `Claude Code` · `DeepSeek`  
**课程改造灵感**：**微信/抖音爆款小游戏极速二创流**：接入 DeepSeek-V3/R1 本地推理，结合 OpenGame 模板批量生成具有国风叙事或解密机制的 9:16 微信与抖音小游戏工程。

---

### 3. [OpenTV：基于Coding Agent驱动的开源AI短剧与动态漫创作工作流](/projects/2026-12-18-gh-nexu-io-opentv/)

**来源**: `GitHub 国内生态` · **合集**: 「AI Agent 工程」 · **评分**: 可复刻 4/5 · 教学 5/5 · 进阶（3-5 天）  
**链接**: [完整拆解 →](/projects/2026-12-18-gh-nexu-io-opentv/) · [项目主页 (github.com)](https://github.com/nexu-io/opentv)

OpenTV 是一款开源、本地优先的 AI 短剧和动态漫生成平台，旨在作为 Higgsfield 和 LibTV 的低成本开源替代方案。它提供 200 余个爆款短剧模版与一键混剪工作流，支持面向 ReelShort、DramaBox、TikTok 以及国内的红果短剧等平台进行工业化内容生产。该项目的核心特色是原生支持 BYOA（Bring Your Own Agent），允许开发者使用 Claude Code、DeepSeek 等 20 多种编码 Agent 驱动剧本拆解、无限画布 DAG 流程调度、关键帧绘制、唇形同步与 FFmpeg 后期合成，将 AI 视频制作成本降至商业方案的十分之一。

**核心技术栈**：`TypeScript` · `DeepSeek` · `Claude Code`  
**课程改造灵感**：红果短剧自动化脚本出海套件：接入 DeepSeek-V3/R1 进行中文爆款网文与短剧剧本的结构化分镜拆解，结合国产视频模型生成 9:16 竖屏视频，自动生成中英文双语字幕和口型同步，构建低成本出海内容流水线。

---

### 4. [Termexo：支持多 AI 助手协同与跨仓库审查的跨平台终端工作台](/projects/2026-12-18-cn-termexo-0-25-0/)

**来源**: `开源中国` · **合集**: 「Vibe Coding 实战案例」 · **评分**: 可复刻 4/5 · 教学 5/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-18-cn-termexo-0-25-0/) · [项目主页 (oschina.net)](https://www.oschina.net/news/504371)

Termexo 是一款采用 MIT 许可证的跨平台 AI 编程终端工作台。它支持开发者在同一界面内并排调度运行 Codex CLI、Claude Code 以及常规 Shell 终端，具备实时任务状态跟踪、断点会话恢复和移动端接管终端等特性。在最新版本中，其 Git 审查窗口支持独立跨仓库切换，允许在不中断前端助手执行的前提下审查后端代码变更与差异，大幅提升了 Vibe Coding 模式下的多任务与多端协作体验。

**核心技术栈**：`TypeScript` · `CLI` · `Codex` · `Claude Code`  
**课程改造灵感**：**集成 DeepSeek/Qwen 终端代码助手**：将默认的海外 CLI 替换或扩展为接入国产大模型（如 DeepSeek-Coder 或 Qwen-Coder）的交互式 CLI 智能体，并针对国内开发网络环境进行优化。

---

### 5. [ApiGo：AI驱动的企业级低代码API与MCP服务治理平台](/projects/2026-12-18-cn-apigo-v5-6-2/)

**来源**: `开源中国` · **合集**: 「国内大模型生态实战」 · **评分**: 可复刻 4/5 · 教学 5/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-18-cn-apigo-v5-6-2/) · [项目主页 (oschina.net)](https://www.oschina.net/news/504368)

ApiGo 是一款面向企业级开发场景的 **低代码 API 开发与治理平台**。该平台深度整合了 AI 技术，允许开发者和企业用户通过自然语言交互直接驱动数据建模，自动将异构数据库中的数据资产封装为标准的 REST API 以及 **MCP（Model Context Protocol）服务**。系统支持全生命周期的 API 智能管理，涵盖从设计、生成、调试到运维监控的完整闭环，并无缝对接千问办公、豆包、WorkBuddy 等国内主流 AI 办公智能体生态。

**核心技术栈**：`低代码` · `API` · `MCP` · `多数据源`  
**课程改造灵感**：**国产信创数据库与政务知识库打通**：基于人大金仓（Kingbase）等信创数据库，配置为政务办公系统的专用 MCP 服务节点，结合本地部署的 Qwen 或 DeepSeek 模型，实现政务数据的对话式穿透查询与统计导出。

---

### 6. [TruTuring / Lean4Human：基于形式化验证的 24 小时 AI 自主科研与定理发现系统](/projects/2026-12-18-cn-ai-ai/)

**来源**: `量子位` · **合集**: 「AI Agent 工程」 · **评分**: 可复刻 4/5 · 教学 5/5 · 挑战（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-18-cn-ai-ai/) · [项目主页 (qbitai.com)](https://www.qbitai.com/2026/12/517821.html) · [GitHub (23⭐)](https://github.com/the-omega-institute/trureturing)

TruTuring 是由 The Omega Institute 开源的 AI 科学探索与自动化推理库（对外亦以 Lean4Human 形式开放社区协作）。该项目直面大语言模型在严密科研推理中容易出现“幻觉”或“悄悄改弱条件”的核心痛点，通过将大模型拆解为多智能体（Agent）驱动的任务生成与试错引擎，并以 **Lean 4 交互式定理证明器** 作为绝对客观的校验闸门。系统在几个月内攻克并证伪了数千个数学与量子物理学术难题，实现了从问题切分、自动证明搜索到形式化逻辑复核的全自动闭环。

**核心技术栈**：`Lean 4` · `Python` · `Automated Reasoning`  
**课程改造灵感**：**DeepSeek-R1 / Qwen 驱动的本土化形式化推理 Agent**：将底层的 Claude/Codex 替换为国产深度推理模型（如 DeepSeek-R1、Qwen-Math），结合 Lean 4 编译器搭建针对国内高校数学与物理竞赛题目的自动化形式化解题流。

---

## ⚡ 更多潜力项目速览

- **QwenLM/Qwen-SVG**（`GitHub 国内生态`）— 通义千问旗下的 SVG 生成与优化项目。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/QwenLM/Qwen-SVG)
- **icodehq/icode-dive — Open-source alternative to OpenAI Skydive: voice-first, local-first computer-use harness w**（`GitHub 国内生态`）— 语音优先的开源 Computer-Use 桌面端自动化 harness 工具。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/icodehq/icode-dive)
- **walidboulanouar/freefall — The #1 open-source alternative to OpenAI Skydive. Talk, it clicks. Voice + screen agent fo**（`GitHub`）— 热门的开源 Computer-Use 桌面端语音加屏幕控制 Agent。（教学 5/5 · 可复刻 4/5）· [github.com](https://github.com/walidboulanouar/freefall)
- **sai2fast/zword — The reverse engineering engine built for AI agents. Decompile whole binaries in seconds; e**（`GitHub`）— 专为 AI Agent 构建的二进制逆向工程与反编译引擎。（教学 4/5 · 可复刻 3/5）· [github.com](https://github.com/sai2fast/zword)
- **future-agi/omega — Next-generation open-source framework for long-running, self-improving autonomous AI agent**（`GitHub`）— 面向长期运行与自我改进的自主 AI 代理及多智能体框架。（教学 5/5 · 可复刻 4/5）· [github.com](https://github.com/future-agi/omega)
- **mikutyan4/P-Accept — Calibrated paper acceptance probability & positioning for top AI conferences (ICLR, NeurIP**（`GitHub`）— AI 顶会论文接收概率校准与盲审定位预测工具。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/mikutyan4/P-Accept)
- **cayden970207/nb3-pixel-character-craft — Open-source Nano Banana 3 Agent Skill for true-pixel 2D game character sprites: 12 studio**（`GitHub`）— 真像素 2D 游戏角色精灵及骨骼动画生成的 Agent 技能包。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/cayden970207/nb3-pixel-character-craft)
- **anomalyco/baku — Agent-first headless Blender: warm daemon, CLI + MCP, the bpy API in JavaScript (Psychoscr**（`GitHub`）— 面向 Agent 的无头 Blender 渲染服务，支持 JS/TS 脚本控制。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/anomalyco/baku)
- **QwinkleTee/fastsh — Fast native Windows 10/11 command runner, smart web distiller, and MCP server in a standal**（`GitHub`）— 集成了原生 Windows 命令运行、智能网页提取与 MCP 服务器的 Rust 单文件工具。（教学 4/5 · 可复刻 5/5）· [github.com](https://github.com/QwinkleTee/fastsh)
- **lymvista/DeskDive — Open-source ~17 MB Rust alternative to OpenAI Skydive for Linux, Windows & macOS. 6 ms ca**（`GitHub`）— 开源的轻量级 Rust 桌面智能体与屏幕捕获替代方案，支持多模型和 stdio MCP。（教学 5/5 · 可复刻 4/5）· [github.com](https://github.com/lymvista/DeskDive)
- **gogoymh/ontology-anything — Turn any data (text, PDF, Office, HWP, images, audio, video) into a verified, schema-groun**（`GitHub`）— 将任意多模态数据转换为带溯源的知识图谱和验证本体的 Rust 引擎。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/gogoymh/ontology-anything)
- **harness-hub/harness-leaderboard (Hugging Face docker)**（`HF Spaces`）— Hugging Face 上的模型竞技场或评测排行榜应用。（教学 3/5 · 可复刻 3/5）· [huggingface.co](https://huggingface.co/spaces/harness-hub/harness-leaderboard)
- **hugging-apps/bfs-best-face-swap (Hugging Face gradio)**（`HF Spaces`）— 基于 Qwen-Image-2.1 与 LoRA 的高质量人脸替换应用。（教学 4/5 · 可复刻 4/5）· [huggingface.co](https://huggingface.co/spaces/hugging-apps/bfs-best-face-swap)
- **MiniMaxAI/minimax-h3-image (Hugging Face gradio)**（`HF Spaces`）— 基于 MiniMax H3 模型的文生图与多图编辑 Gradio 应用。（教学 4/5 · 可复刻 4/5）· [huggingface.co](https://huggingface.co/spaces/MiniMaxAI/minimax-h3-image)
- **Lakonik/pi-H3 (Hugging Face gradio)**（`HF Spaces`）— 基于 MiniMax-H3 的视频或多模态生成交互应用。（教学 4/5 · 可复刻 4/5）· [huggingface.co](https://huggingface.co/spaces/Lakonik/pi-H3)
- **全双工实时交互系统 MOSS-Live 1.1 上线**（`开源中国`）— 模思智能全双工实时语音交互系统 MOSS-Live 1.1。（教学 4/5 · 可复刻 3/5）· [oschina.net](https://www.oschina.net/news/504373)
- **FolderDiff v1.8.0 发布：增强扫描可靠性，新增变更包与 rclone 清单**（`开源中国`）— Windows 文件夹快照与差异对比工具，支持变更包与 rclone 清单生成。（教学 3/5 · 可复刻 4/5）· [oschina.net](https://www.oschina.net/news/504367)
- **DeepSeek开源昇腾推理代码之后，轮到用国产大模型反过来优化国产芯片**（`量子位`）— 利用Coding Agent在真实硬件上编写、压测并优化GPU Kernel（教学 5/5 · 可复刻 4/5）· [qbitai.com](https://www.qbitai.com/2026/12/517805.html)
- **Show HN: Kitten Red – compression ratios close to zlib -9, LZ4-like decode speed**（`Hacker News`）— 高压缩率、SIMD友好的字节对齐压缩库（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/FedNazar/KittenRed) · [HN](https://news.ycombinator.com/item?id=50944081)
- **ACE-Music/ACE-Music-V1-Flash (Hugging Face gradio)**（`HF Spaces`）— 基于Gradio的实时流式音乐与歌词生成Demo（教学 4/5 · 可复刻 5/5）· [huggingface.co](https://huggingface.co/spaces/ACE-Music/ACE-Music-V1-Flash)
- **How WinHelp files work**（`Lobste.rs`）— 用纯Rust实现的WinHelp文件阅读器（教学 3/5 · 可复刻 4/5）· [quin.fyi](https://quin.fyi/posts/how-winhelp-files-work.html)
- **Termina: a lightweight Warp-style terminal**（`Lobste.rs`）— 用Lyra语言编写的轻量化Warp风格终端（教学 3/5 · 可复刻 3/5）· [lyra-website.avrame.workers.dev](https://lyra-website.avrame.workers.dev/blog/termina/)

---

## 📊 本期采集与成本统计

| 指标 | 数值 |
|------|------|
| 多源有效候选（去重后） | 33 项 |
| 识别为具体项目 | 28 项 |
| 深度拆解入库 | 6 项 |
| 采集通道概况 | HN:11 · GitHub:14 · HF Spaces:5 · Lobste.rs:3 · 开源中国:6 · 量子位:4 |
| 驱动模型 | Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW) |
| Gemini Token 与成本 | 总计 29,458 tokens (输入 19007 / 输出 10451 / 思考 0) · 预估 $0.0430 |

*本报告由 HuaQloud AI 与课程项目雷达自动跨源扫描、拆解并生成 (Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW))*
