---
title: "AI 与课程项目雷达: 2026-12-31"
date: 2026-12-31T14:53:55+08:00
draft: false
description: "今日前沿探索在轻量 Edge 与前沿交互沙盒上展现出极高的完成度"
categories: ["每日雷达"]
tags: ["JavaScript", "Three.js", "Cloudflare Workers", "Serverless", "Claude Code", "project-radar"]
---

**生成时间**: 2026-12-31 14:53:55 (UTC+8)  
**信息源覆盖**: GitHub 创意与AI应用 · Hacker News (Show HN) · Hugging Face Spaces · Lobste.rs · 量子位  
**AI 编排**: Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW)

## 📝 今日看点

今日前沿探索在轻量 Edge 与前沿交互沙盒上展现出极高的完成度。单文件架构的 WARP.yaml 巧妙借力 Cloudflare Workers 交付全功能订阅面板，将边缘计算的微产品潜力推向极致；wobble-fx 与 PawMuse 则以 WebGL 粒子解构和活体键鼠联动，分别打造出精巧的特效教学沙盒与沉浸式 3D 桌面伴宠空间。与此同时，Agent 生态正加速向底层执行与创意交互渗透：fcode 用原生 Rust 构筑了兼具 TUI 与沙盒隔离的高性能编码底座，而 Cinematic Scroll 则让智能体化身动效导演，一键生成电影级交互网页。从边缘轻量分发到智能体深度驱使的立体交互，软硬件与模型的协同范式正变得前所未有的生动。

<!--more-->

## 🎨 创意仿真、可视化与交互课件

### 1. [wobble-fx：基于 Three.js 的游戏特效交互式解构实验室](/projects/2026-12-31-gh-dxu-wobble-fx/)

**来源**: `GitHub` · **合集**: 「创意仿真与可视化」 · **评分**: 酷炫 5/5 · 可复刻 5/5 · 教学 5/5 · 进阶（3-5 小时）  
**链接**: [完整拆解 →](/projects/2026-12-31-gh-dxu-wobble-fx/) · [项目主页 (github.com)](https://github.com/dxu/wobble-fx)

wobble-fx 是由开发者 @wobsobby 开源的游戏视觉特效解构项目。它将传统复杂的着色器效果拆分为可独立交互的 Web 实验（Labs），包括真实水体（Realistic Water）、金门大桥烟花（Fireworks）、带足迹与闪烁质感的积雪（Snow）以及多种艺术风格化水流（Stylized Water）。项目零构建依赖，仅需静态服务器即可在支持 WebGL 2 的浏览器中运行，且代码组织独立，非常适合作为视觉特效学习与 AI 编程复刻的沙盒标杆。

**核心技术栈**：`JavaScript` · `Three.js` · `WebGL`  
**实验拓展灵感**：**CF + Vibe Coding 极简复刻**：利用 Cloudflare Pages 部署静态站点，配合 Vite + Three.js 重构为统一的中文交互式着色器调参平台；结合 Cloudflare KV 存储用户自定义的 Shader 参数预设，实现免后端的‘3D 特效调色板’分享工坊，2–4 小时内即可快速上线。

---

## ⚡ 前沿 Agent、MCP 与 AI 应用范式

### 2. [Cinematic Scroll：面向 AI 编码智能体的电影级滚动动效 Skill 库](/projects/2026-12-31-gh-motionsites-ai-cinematic-scroll/)

**来源**: `GitHub` · **合集**: 「Agent/MCP 实战范式」 · **评分**: 酷炫 5/5 · 可复刻 5/5 · 教学 5/5 · 进阶（2-4 小时）  
**链接**: [完整拆解 →](/projects/2026-12-31-gh-motionsites-ai-cinematic-scroll/) · [项目主页 (github.com)](https://github.com/Motionsites-AI/cinematic-scroll)

Cinematic Scroll Websites 是由 MotionSites 开源的 AI 智能体 Skill 资源库，适配 Claude Code、Codex 及 Cursor 等主流编程智能体。该项目将滚轮操作转化为视觉叙事的播放键，提供了 10 套精心设计的电影级滚动网页范例与完整构建提示词（Build Prompts）。从汉堡分解分层、光纤形变叙事到咖啡旋转俯冲，项目纯靠前端代码与滚动驱动动画实现无缝正反向播放，为 AI 辅助开发高视觉品质交互网页提供了即插即用的规范化技能体系。

**核心技术栈**：`JavaScript` · `HTML` · `Claude Code`  
**实验拓展灵感**：CF + Vibe Coding 极简复刻：使用 Cloudflare Pages 静态托管重构前端，将项目中的汉堡分解或茶叶研磨动效转译为 Vite + Tailwind CSS + 原生 Canvas/CSS 驱动交互；搭配 Cloudflare Workers 充当 AI 叙事生成后端，用户输入产品特点后由 Workers 结合 Skill 模板实时输出单文件电影级落地页，2-4 小时内完成可一键分享的中文版动效生成器。

---

### 3. [fcode：原生 Rust 驱动的本地优先 AI 编程智能体 Harness](/projects/2026-12-31-gh-ftooling-fcode/)

**来源**: `GitHub` · **合集**: 「Agent/MCP 实战范式」 · **评分**: 酷炫 4/5 · 可复刻 3/5 · 教学 4/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-31-gh-ftooling-fcode/) · [项目主页 (github.com)](https://github.com/ftooling/fcode)

ftooling/fcode 是一个采用原生 Rust 构建的本地优先（Local-First）编程智能体套件。它为开发者提供了统一的多端交互体验，既可以通过终端 CLI 和 Ratatui 打造的高性能 TUI 交互，也能通过轻量级 Tauri v2 桌面应用操作，还支持无缝衔接编辑器。项目原生集成操作系统级沙盒隔离能力（如 Linux Landlock），并支持 MCP 与 ACP（Agent Client Protocol）协议，具备集群协作（/swarm）运行潜能，保证代码执行安全与数据本地留存。

**核心技术栈**：`Rust` · `Tauri` · `MCP` · `TUI`  
**实验拓展灵感**：**CF + Vibe Coding 极简复刻**：在 2–4 小时内使用 Vite + TypeScript 搭建类 fcode Web 版控制台，前端使用 xterm.js 模拟终端与 diff 视图，后端通过 Cloudflare Workers 提供 API 路由与 LLM 流式中转，利用 Cloudflare D1 存储会话历史与任务日志，打造轻量级在线 Agent Playground。

---

## 🚀 轻量 Edge 全栈与个人微产品

### 4. [WARP.yaml：基于 Cloudflare Workers 的全功能 WARP 订阅分发与管理面板](/projects/2026-12-31-gh-cmtoolbox-warp-yaml/)

**来源**: `GitHub` · **合集**: 「Edge 全栈微产品」 · **评分**: 酷炫 5/5 · 可复刻 5/5 · 教学 5/5 · 进阶（2-4 小时）  
**链接**: [完整拆解 →](/projects/2026-12-31-gh-cmtoolbox-warp-yaml/) · [项目主页 (github.com)](https://github.com/CMToolbox/WARP.yaml)

这是一个运行在 Cloudflare Workers 和 Pages 上的 Serverless 订阅生成器与管理后台。项目基于单文件架构，整合了 Cloudflare WARP 自动凭证注册、AmneziaWG 与 MASQUE 协议支持，并联动 VPN Gate 住宅落地节点，能直接下发适配 Mihomo、Clash Meta 与 Shadowrocket 的标准 YAML 订阅配置，同时内置可视化管理面板、防爆破登录锁与深色主题。

**核心技术栈**：`JavaScript` · `Cloudflare Workers` · `Serverless`  
**实验拓展灵感**：CF + Vibe Coding 极简复刻：使用 Vite + TypeScript + Hono 构建微前端管理面板，后端通过 Cloudflare Workers 搭配 D1 替代 KV 来持久化多租户配置，在 2-4 小时内快速搭建出支持中文与国旗排序的自定义订阅转化代理站。

---

### 5. [PawMuse 爪语：键鼠联动 3D AI 桌面伴宠与虚拟同居空间](/projects/2026-12-31-gh-connorailaurent-pawmuse/)

**来源**: `GitHub` · **合集**: 「Edge 全栈微产品」 · **评分**: 酷炫 5/5 · 可复刻 4/5 · 教学 4/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-31-gh-connorailaurent-pawmuse/) · [项目主页 (github.com)](https://github.com/ConnorAILaurent/PawMuse)

PawMuse 爪语是一款专注于情绪陪伴与轻量生产力伴侣的跨平台桌面桌宠系统。产品融合了 40 款 3D/2D 活体宠物模型与 47 首钢琴互动乐曲，桌宠不仅能实时跟随鼠标视线、同步敲击键盘，还搭载了 318px 紧凑磨砂悬浮操控坞、信使递信交互、原生神经人声提醒以及可容纳 4 人的真 3D 同居小屋。项目践行 0 字节本地隐私策略（Local-First），覆盖 macOS、Windows 与现代 Web 端，为桌面伴侣类微产品树立了极佳的动效与交互范式。

**核心技术栈**：`Web` · `TypeScript` · `Local-First`  
**实验拓展灵感**：**CF + Vibe Coding 极简复刻**：使用 Vite + Three.js/Canvas 抽取单只核心桌宠，利用 Cloudflare Pages 托管静态 3D 资产与音频，并结合 Cloudflare Workers + D1 打造轻量级信使留言板，实现浏览器端打开即用的键鼠注视跟随与每日便签伴侣。

---

## ⚡ 更多潜力项目速览

- **udaytran6/vir2-world-impact — Tracks and visualizes multi-sector sustainability impact across supply chains, facilities**（`GitHub`）— 多部门供应链与设施的可持续性影响追踪和空间可视化工具。（教学 3/5 · 可复刻 3/5）· [github.com](https://github.com/udaytran6/vir2-world-impact)
- **jidouqie/goldcage — GoldCage 金丝笼：免费、源码公开的 Claude 隔离桌面（Docker + XFCE + Selkies）。全部流量走代理、每台身份随机、一机多开。作者 jidouqie**（`GitHub`）— 免费、开源的 Claude 隔离桌面，基于 Docker + XFCE + Selkies 实现流量代理与一机多开。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/jidouqie/goldcage)
- **LiteLoaderCC/LiteloaderCC — 轻量简洁的Claude Code桌面端插件框架，内置反检测插件。Fuck Claude! (╬▔皿▔)╯**（`GitHub`）— 轻量简洁的 Claude Code 桌面端插件框架，内置反检测插件。（教学 3/5 · 可复刻 3/5）· [github.com](https://github.com/LiteLoaderCC/LiteloaderCC)
- **RitOnchain/opentick — Open-source TradingView alternative in one native binary, written in Anthropic's Rattle. 1**（`GitHub`）— 单文件原生二进制的开源 TradingView 替代品，极致轻量，零依赖无需注册。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/RitOnchain/opentick)
- **Itskorrah/system-lens — Understand, control and optimise your Windows PC. A free, open-source, local-first desktop**（`GitHub`）— 面向 Windows 系统的开源本地优先桌面优化应用，执行前提供详尽解释与变更预览。（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/Itskorrah/system-lens)
- **Motionsites-AI/walk-in-skill — Walk-In Skill: make your AI agent build websites people walk into. A free skill for Claude**（`GitHub`）— 让 AI Agent 构建用户可以走进去的 3D 沉浸式网页的 Claude Code 技能包。（教学 5/5 · 可复刻 5/5）· [github.com](https://github.com/Motionsites-AI/walk-in-skill)

---

## 📊 本期采集与成本统计

| 指标 | 数值 |
|------|------|
| 多源有效候选（去重后） | 11 项 |
| 识别为具体项目 | 11 项 |
| 深度拆解入库 | 5 项 |
| 采集通道概况 | HN:10 · GitHub:21 · HF Spaces:5 · Lobste.rs:5 · 量子位:1 |
| 驱动模型 | Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW) |
| Gemini Token 与成本 | 总计 20,142 tokens (输入 13532 / 输出 6610 / 思考 0) · 预估 $0.0307 |

*本报告由 HuaQloud AI 与课程项目雷达自动跨源扫描、拆解并生成 (Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW))*
