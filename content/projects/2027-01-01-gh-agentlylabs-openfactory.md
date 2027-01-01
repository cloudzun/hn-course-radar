---
title: "OpenFactory：多Agent软件制造工厂与多模型协同终端"
date: 2027-01-01T12:15:23+08:00
draft: false
description: "统一连接Claude Code、Codex等已有订阅，实现一个AI写代码、另一个AI做审查的流水线软件工厂"
categories: ["项目案例", "AI Coding与Skill工程"]
tags: ["GitHub", "Claude Code", "Codex", "Coding Agents", "Software Factory", "JavaScript", "CLI", "Agents"]
collections: ["AI Coding 工程实战"]
params:
  capability_flags: ["skill"]
  course_fit: 5
  archived_legacy: false
  item_id: "gh:AgentlyLabs/OpenFactory"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/AgentlyLabs/OpenFactory"
  github_repo: "https://github.com/AgentlyLabs/OpenFactory"
  cool_factor: 5
  reproducibility: 5
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["JavaScript", "Claude Code", "Codex", "Agents"]
  source_type: "GitHub"
  slug_id: "2027-01-01-gh-agentlylabs-openfactory"
---
> **一句话定位**：统一连接Claude Code、Codex等已有订阅，实现一个AI写代码、另一个AI做审查的流水线软件工厂

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/AgentlyLabs/OpenFactory) |
| **GitHub 仓库** | [AgentlyLabs/OpenFactory](https://github.com/AgentlyLabs/OpenFactory) (⭐ 1520) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `JavaScript` · `Claude Code` · `Codex` · `Agents` |

## ✨ 项目亮点

OpenFactory 是由 AgentlyLabs 开源的 AI 软件工厂开放标准工具。它能够整合开发者已经付费的各种 AI 订阅计划（如 Claude Code、Codex、Grok 等），在单一终端中统一管理用量配额、调度多个 Coding Agent。项目提出标准流水线理念：将研发拆分为 Find、Build、Check 与 Ship 模块，让一个 AI 专注开发，另一个 AI 进行 Code Review，并运行自动化测试，最后交由人类开发者决策裁决。

## 🛠️ 技术栈与实现拆解

该项目完全采用纯 JavaScript 编写，且实现了零外部运行时依赖（No dependencies）。架构上以终端 CLI 工具为中心，自动探查本机已安装的 AI Coding 工具并在缺失时引导调用原厂安装器。底层基于标准的文件夹规格（Folder Spec）定义工厂模块，统一串联终端内不同 Agent 的输入输出上下文管道，涵盖账户配额监控、任务流调度与流水线转接。

## 🔥 社区热议与出圈原因

击中了当前开发者同时订阅多个 AI 工具（如 Claude Code 与 OpenAI）却各自为战、配额浪费且难以配合的痛点。OpenFactory 零依赖、开箱即用，提出了极为具象的'AI流水线工厂'概念，让'AI写代码、另一AI做审计、人来把关'的协同范式具象化，视觉设计与交互极具未来感。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. FDE / AI Coding / WorkBuddy 课程案例化：将其流水线规范拆解为教学实验，引导学员基于 SKILL.md 编写多智能体规约，在终端演练'Claude Code 生成业务逻辑 + Codex 自动编写对抗性单元测试'的标准工单闭环。
2. CF + Vibe Coding 轻量复刻：使用 Cloudflare Pages + Workers + D1 构建中文可视化 Web 看板，结合现代 Web 终端组件模拟 OpenFactory 的配额监控与流水线流转，利用 D1 存储流水线任务状态与审核记录。
3. 办公/企业场景工作流叠加：结合飞书或企微 Webhook 与 MCP 评测闸门，将流水线中的 Review 环节挂接到企业即时通讯群，在关键代码合并时触发双模型交叉审计，未通过则自动阻断部署并推送告警。

## 📚 课程适配建议

- **适合学员**：全栈工程师、AI Native 研发工程师、技术团队负责人以及探索多 Agent 协同的代码极客

**核心学习收获**：

- 掌握多 AI Coding 命令行工具的统一整合与会话管道串联技巧
- 理解零依赖 CLI 架构与以文件夹规范（Spec）定义工程流水线的设计思路
- 掌握双模型协同校验模式（一个构建、一个审查、人类裁决）的落地实施规范
