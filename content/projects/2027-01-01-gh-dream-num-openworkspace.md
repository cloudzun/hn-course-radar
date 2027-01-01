---
title: "OpenWorkspace: 面向企业与 AI Agent 的全功能开源协同工作空间"
date: 2027-01-01T12:15:23+08:00
draft: false
description: "把文档、网盘、即时通信、会议与邮件统一接入共享上下文与本体知识图谱的开源 Agentic 办公套件"
categories: ["项目案例", "WorkBuddy与办公提效"]
tags: ["GitHub", "OpenWorkspace", "MCP", "TypeScript", "LLMOps", "AIOps", "Agentic Workspace", "AI Ops"]
collections: ["WorkBuddy 办公提效"]
params:
  capability_flags: ["mcp"]
  course_fit: 5
  archived_legacy: false
  item_id: "gh:dream-num/openworkspace"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/dream-num/openworkspace"
  github_repo: "https://github.com/dream-num/openworkspace"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["TypeScript", "AI Ops", "Google Workspace", "LLMOps"]
  source_type: "GitHub"
  slug_id: "2027-01-01-gh-dream-num-openworkspace"
---
> **一句话定位**：把文档、网盘、即时通信、会议与邮件统一接入共享上下文与本体知识图谱的开源 Agentic 办公套件

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/dream-num/openworkspace) |
| **GitHub 仓库** | [dream-num/openworkspace](https://github.com/dream-num/openworkspace) (⭐ 2670) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `TypeScript` · `AI Ops` · `Google Workspace` · `LLMOps` |

## ✨ 项目亮点

dream-num/openworkspace 是一个专为组织与 AI Agent 协同设计的开源工作空间平台。该项目将 Office 办公套件、Drive 文件网盘、Chat 即时通信、Meet 音视频会议、Mail 邮件与 Calendar 日历整合在同一界面下，使人类团队与 AI 智能体能够在自建基础设施上基于共享的上下文与统一权限模型共同协作。系统通过构建业务本体（Ontology）与知识图谱，打破多应用间的信息孤岛，让 AI 能够直接穿透跨模块业务实体完成协同调度与任务自动化。

## 🛠️ 技术栈与实现拆解

项目基于 TypeScript 和 Node.js（支持 Node.js >=24.7）构建，采用模块化全栈架构。数据层支持 SQLite 与 PostgreSQL 存储组织事实数据与知识图谱关系。协议层深度集成 MCP（Model Context Protocol）、A2A（Agent-to-Agent）以及 AG-UI 协议，同时提供 CLI 工具。前端 workbench 聚合跨应用视图，后端通过统一的身份认证模型、本体定义与上下文管道连接 Office、Drive、Chat、Meet 等服务单元。

## 🔥 社区热议与出圈原因

主流协同软件（如 Google Workspace、Microsoft 365）在人类协作层面成熟，但对 AI Agent 而言存在严重的上下文割裂与 API 权限壁垒。OpenWorkspace 抓住了 **Agent-Native Workspace** 的趋势痛点，通过原生内置知识图谱和统一上下文模型，允许 Agent 像真实员工一样跨应用读取文档、回复聊天、接入会议并执行自动化，同时支持私有化部署和 Apache-2.0 开源，满足企业对数据主权与前沿 LLMOps/AIOps 落地的高标准需求。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. **FDE / AI Coding / WorkBuddy 课程案例化**：将 OpenWorkspace 的 MCP 与 A2A 协议层抽取为学员实战沙盒，编写 SKILL.md 指引学员开发一个可同时跨 Chat、Mail 与 Drive 调度的'虚拟项目经理 Agent'，演练 Agentic 办公系统的上下文权限控制与状态流转。
2. **CF + Vibe Coding 轻量复刻**：使用 Cloudflare Workers + D1 数据库搭配 Tailwind CSS 打造一个轻量化'个人 Agent 工作台'，用 Workers 部署轻量 MCP 聚合接口，将个人便签、日历与任务抽象为微型知识本体并在边缘侧极速运行。
3. **办公/企业场景工作流叠加**：利用 OpenWorkspace 的 CLI 和 MCP 接口，与飞书或企微工作流打通，搭建跨办公生态的 WorkBuddy Connector，实现外部即时通知拉取 OpenWorkspace 知识图谱事实、执行自动化报表并触发决策闸门核准。

## 📚 课程适配建议

- **适合学员**：全栈工程师、企业 AI 架构师、LLMOps/AIOps 开发者以及希望打造智能协同套件的独立创造者

**核心学习收获**：

- 掌握 MCP 与 A2A 协议在复杂办公多应用场景下的统一接入与调用机制
- 理解如何为 AI 协作系统设计共享上下文模型与业务本体（Ontology）知识图谱
- 学习构建同时服务于人类 UI 交互与 Agent 自动化执行的全栈 Agentic 系统架构
