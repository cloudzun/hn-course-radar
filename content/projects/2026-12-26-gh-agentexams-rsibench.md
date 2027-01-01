---
title: "RSIBench：让 AI Agent 递归自我进化运行框架的评测基准"
date: 2026-12-26T10:16:50+08:00
draft: false
description: "评测大语言模型在权重冻结的前提下，能否通过重构自身的 Harness 代码实现真正的递归自我进化与能力泛化。"
categories: ["项目案例", "AI与Agent"]
tags: ["HF Papers", "Agent", "RSI", "Benchmarking", "Python", "Self-Improvement", "AI Benchmarking", "Recursive Self-Improvement"]
collections: ["历史极客归档"]
params:
  capability_flags: ["eval"]
  course_fit: 2
  archived_legacy: true
  item_id: "gh:AgentExams/RSIBench"
  sources: ["HF Papers"]
  region: "global"
  project_url: "https://github.com/AgentExams/RSIBench"
  github_repo: "https://github.com/AgentExams/RSIBench"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["Python", "AI Benchmarking", "Recursive Self-Improvement"]
  source_type: "HF Papers"
  slug_id: "2026-12-26-gh-agentexams-rsibench"
---
> **一句话定位**：评测大语言模型在权重冻结的前提下，能否通过重构自身的 Harness 代码实现真正的递归自我进化与能力泛化。

| 维度 | 信息 |
|------|------|
| **发现来源** | `HF Papers` |
| **原项目地址** | [github.com](https://github.com/AgentExams/RSIBench) |
| **社区讨论** | [查看讨论](https://huggingface.co/papers/2612.41450) (101 分 · 💬 2 条) |
| **GitHub 仓库** | [AgentExams/RSIBench](https://github.com/AgentExams/RSIBench) (⭐ 19) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `Python` · `AI Benchmarking` · `Recursive Self-Improvement` |

## ✨ 项目亮点

RSIBench 是一个前沿基准测试套件，旨在验证大模型 Agent 在模型权重固定的约束下，能否通过分析自身运行轨迹（Trajectories）来自主重构其驱动框架（Harness，如上下文装配、工具调用与反馈闭环逻辑）。系统采用容器隔离的验证器与严格的训练集/留出测试集（Held-out tasks）设计，当修改后的 Harness 在训练任务上提升性能时即被采纳，并在留出集上评估名为 **RSI lift** 的泛化增益，探索 Agent 递归自我改进（Recursive Self-Improvement）的可行边界。

## 🛠️ 技术栈与实现拆解

项目基于 Python 构建，结合 **uv** 进行依赖与环境管理。评测架构由容器隔离的验证环境、底层任务包管理器（基于 Harbor-Local、EdgeBench 等标准源）以及真实 CLI 编码 Agent（如 Pi、claude-code、codex 等 Harness）组成。数据流遵循 **执行-复盘-重构-验证-留出集评测** 的闭环迭代流，采用严格的固定分割集（Frozen Splits）防止测试集污染。

## 🔥 社区热议与出圈原因

递归自我改进（RSI）长期停留在科幻或纯理论阶段，而 RSIBench 将其落地为具象的软件工程演进：**不调模型权重，只让 Agent 修改包裹自己的代码驱动器**。它首次系统性衡量了现代前沿模型（如 Claude Opus）在该范式下展现出的正向泛化性能（+8.33% 提升），为大模型外生架构自动化设计与元 Agent（Meta-Agent）研究提供了扎实的实验基座。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 构建一个基于单个简易 Python 脚本的 2-4 小时最小核心闭环：给 Agent 提供一个仅有 50 行代码的极简 Harness（包含 System Prompt、重试机制和执行工具），让 Agent 解题后自动检查执行日志并尝试重写该脚本，若在 3 道基础题测试通过则替换旧代码。
2. 将自重构范式与 MCP (Model Context Protocol) 及动态 Tool-use 进阶整合：让 Agent 在排错过程中动态编写、测试并热加载全新的 MCP 模块或运行时工具，使 Harness 具备工具接口级别的动态自我扩容能力。
3. 面向真实工程效能场景开发 Harness 演化器：让代码生成 Agent 根据团队私有代码仓的 CI 报错模式和上下文习惯，自主微调公司专用的 Agent CLI 运行逻辑，实现符合特定团队规范的自适应工程助手。

## 📚 课程适配建议

- **适合学员**：Agent 架构师、大模型评测与对齐研究员、前沿代码智能（Code Agent）开发者以及对递归自我改进感兴趣的极客。

**核心学习收获**：

- 深入掌握 Agent Harness 的核心机理及其如何约束与放大 LLM 的能力上限
- 理解递归自我改进（RSI）的评测闭环设计与防数据过拟合的留出集（Held-out）验证策略
- 掌握利用容器隔离技术搭建安全可靠的 Agent 动态代码执行与基准测试流水线
