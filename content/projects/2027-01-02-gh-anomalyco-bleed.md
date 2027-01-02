---
title: "Bleed: 面向人机协同的 Local-First 浏览器端图形与着色器设计工具"
date: 2027-01-02T10:39:45+08:00
draft: false
description: "整合排版、修图、实时着色器与代码的全能 Canvas，支持人类与 AI 智能体通过 MCP 协同创作。"
categories: ["项目案例", "Edge全栈微产品"]
tags: ["GitHub", "WebAssembly", "WebGPU", "MCP", "Local-First", "Design-Tool", "Agent-Collaboration"]
collections: ["Edge 全栈微产品"]
params:
  item_id: "gh:anomalyco/bleed"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/anomalyco/bleed"
  github_repo: "https://github.com/anomalyco/bleed"
  course_fit: 4
  cool_factor: 5
  reproducibility: 4
  teaching_value: 4
  course_anchor: "AI Coding 阶段二 SPEC + 质量门禁"
  capability_flags: ["mcp"]
  og_image: ""
  archived_legacy: false
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["WebAssembly", "WebGPU", "MCP", "Local-First"]
  source_type: "GitHub"
  slug_id: "2027-01-02-gh-anomalyco-bleed"
---
> **一句话定位**：整合排版、修图、实时着色器与代码的全能 Canvas，支持人类与 AI 智能体通过 MCP 协同创作。

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/anomalyco/bleed) |
| **GitHub 仓库** | [anomalyco/bleed](https://github.com/anomalyco/bleed) (⭐ 2136) |
| **课程契合** | ⭐⭐⭐⭐ (4/5) |
| **创意前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐ (4/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `WebAssembly` · `WebGPU` · `MCP` · `Local-First` |

## 🎯 适配课程与模块锚点

- **建议入课位置**：**AI Coding 阶段二 SPEC + 质量门禁**
- **适合学员**：全栈开发工程师、AI 智能体架构师、图形与交互设计工具开发者

## ✨ 项目概览与核心技术

Bleed 是一款运行在浏览器端且具备原生桌面版本的免登录设计工具，主打 **Local-First** 架构，文件保存在本地或浏览器存储中。项目采用自研语言编译为 WebAssembly 与 WebGPU 驱动，集成了矢量设计、非破坏性修图、实时 WGSL 着色器开发与代码画布功能。其关键特色在于内置对 Agent 的支持（提供 llms.txt 与 MCP 能力特征），使人类与 AI 能够无缝在同一个画布上实时协同操作与生成设计资产。

核心采用自研系统编程语言（~88% 代码），编译为 WebAssembly 运行于浏览器端，并支持编译为 macOS/Windows/Linux 原生桌面程序；图形渲染与计算深度依托 WebGPU 及 WGSL 实时着色器；数据层采用 Local-First 策略（本地文件系统访问、.bleed 文件及 IndexedDB 浏览器存储）；协同层依托 MCP (Model Context Protocol) 暴露操作契约供外部 AI Agent 驱动。

## 🧪 可复用 Skill / MCP 与实验设计

本实验可拆解为「**Agent 自动化设计与视觉生成实验**」。输入资料：提供产品线线框图规范 JSON 与品牌调色板。关键步骤：1. 通过 MCP 协议建立 Agent 与 Bleed 画布的控制连接；2. 指令驱动 Agent 执行网格布局组装、矢量图形生成与非破坏性着色器参数绑定；3. 触发本地 GPU 渲染并导出静态资产。验收标准：Agent 能无差错调用 MCP 协议在 30 秒内生成符合约束的卡片布局，且画布可被人工无缝二次微调；离线 Plan B 方案可采用预录制的 MCP JSON-RPC 消息对 mock-canvas 进行离线回放演练。

## ⚡ 周末 CF + Vibe Coding 复刻路径

通过 **Cloudflare Pages** 托管静态 WebAssembly 与 Web 客户端构建产物，将设计项目元数据与协作记录存入 **Cloudflare D1**。利用 Workers 实现 Agent 与客户端之间的轻量级 WebSocket 协作信令网关，并在前端集成 WebAssembly 运行时，利用 Vibe Coding 快速为中文设计团队构建无需复杂后端的无服务器协同设计沙箱。

## 🛡️ 门槛与企业安全红线

运行环境需要支持 WebGPU 与 WebAssembly 的现代浏览器（如 Chromium 最新内核）或安装原生客户端。红线管控方面，由于工具原生坚持 Local-First，天然隔绝云端数据泄露风险；但在 Agent 注入阶段，需设立 **HITL 人工确认门禁**，对 Agent 执行的大规模图层覆盖、本地文件批量重写操作进行审查；符合 80/15/5 治理结构，80% 常规图层由 Agent 自动排版，15% 关键视觉参数由人工微调，5% 文件导出与资产发布必须人工终审。

## 📚 拓展灵感与学习收获

**延伸选题**：

1. 基于 MCP 的电商海报自动化批处理流水线：Agent 结合文案生成批量调整画布布局与图片滤镜并自动化导出
2. 实时 WGSL 着色器教学课件：通过代码与画布同屏，为图形学课程打造免配置的 GPU Shader 互动实训环境
3. Local-First 团队设计云同步套件：结合 Cloudflare Workers KV/D1 实现基于加密差异包的点对点团队同步插件

**核心学习收获**：

- 掌握 WebAssembly 与 WebGPU 在现代高性能前端工具中的结合与工程落地
- 理解 Local-First 架构下设计工具的数据存储、文件格式与状态管理机制
- 掌握通过 MCP (Model Context Protocol) 让 AI Agent 介入复杂图形画布的编排范式
