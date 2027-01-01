---
title: "代码智能体 Harness 基准评测看板"
date: 2027-01-01T12:35:39+08:00
draft: false
description: "统一基准下横评主流 Coding Agent 运行框架与模型的效能评测看板"
categories: ["项目案例", "FDE与企业交付"]
tags: ["HF Spaces", "FDE", "Agent评测", "Docker", "Harness", "AI-Coding", "Python", "Hugging Face Spaces"]
collections: ["FDE 企业智能体交付"]
params:
  item_id: "hf:harness-hub/harness-leaderboard"
  sources: ["HF Spaces"]
  region: "global"
  project_url: "https://huggingface.co/spaces/harness-hub/harness-leaderboard"
  github_repo: ""
  course_fit: 5
  cool_factor: 4
  reproducibility: 4
  teaching_value: 5
  course_anchor: "FDE Ch12 真 HITL 中断恢复与评测沙盒"
  capability_flags: []
  og_image: ""
  archived_legacy: false
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["Python", "Docker", "Hugging Face Spaces"]
  source_type: "HF Spaces"
  slug_id: "2027-01-01-hf-harness-hub-harness-leaderboard"
---
> **一句话定位**：统一基准下横评主流 Coding Agent 运行框架与模型的效能评测看板

| 维度 | 信息 |
|------|------|
| **发现来源** | `HF Spaces` |
| **原项目地址** | [huggingface.co](https://huggingface.co/spaces/harness-hub/harness-leaderboard) |
| **课程契合** | ⭐⭐⭐⭐⭐ (5/5) |
| **创意前瞻** | ⭐⭐⭐⭐ (4/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `Python` · `Docker` · `Hugging Face Spaces` |

## 🎯 适配课程与模块锚点

- **建议入课位置**：**FDE Ch12 真 HITL 中断恢复与评测沙盒**
- **适合学员**：FDE 智能体架构师、大模型评测工程师、AI Coding 工具链技术负责人

## ✨ 项目概览与核心技术

该项目由 Joel Niklaus 创建，专门评估在固定开源模型及推理强度的控制变量场景下，不同 **Coding-Agent Harness**（如 Claude Code、OpenHands SDK、Cline、goose、mini-swe-agent 等）在真实编码基准上的效能差异。评测基于 Harbor 框架，并以 Terminal-Bench 与 DeepSWE 作为自动化验证测试集，帮助企业在落地智能体前量化选型 Harness 脚手架与模型协同效能。

前端与看板展示层托管于 **Hugging Face Spaces (Docker)**；模型推理层依托 **HF Inference Providers router** 与外部自建 GPU 节点分发；评测基准运行调度基于 **Harbor 框架** 执行 Terminal-Bench 2.1 与 DeepSWE v1.1 自动化测试；基础技术栈包含 **Python**、**Docker**、HF OAuth 鉴权及 RESTful API 服务。

## 🧪 可复用 Skill / MCP 与实验设计

可抽离为「企业级 Coding Agent 脚手架基准横评实验」闭环。输入资料：指定 1 个开源小模型与标准化 Terminal-Bench 离线任务集（5-10 道典型环境调试题）。关键步骤：配置 2 种不同 Harness（如 goose 与 mini-swe-agent），在固定推理参数下各跑 3 次自动化修复，抓取运行时执行日志与耗时。可量化验收标准：输出 Pass@1 成功率、单任务平均 Token 消耗与置信区间表格；离线 Plan B：直接导入项目公开的 JSON/CSV 静态跑分数据，在本地用 Python/Streamlit 快速复现可视化看板。

## ⚡ 周末 CF + Vibe Coding 复刻路径

使用 **Cloudflare Pages** 搭配现代前端搭建极简中文评测看板，底层评测指标与模型元数据存储于 **Cloudflare D1** 关系型数据库。通过 **Cloudflare Workers** 封装开放 API，实现轻量级榜单检索与用户自定义 Harness 跑分录入，利用 **Vibe Coding** 极速迭代交互图表。

## 🛡️ 门槛与企业安全红线

运行评测需配备可调用目标模型的 API Key 或本地 GPU 算力，且评测涉及执行终端命令，必须配置严密的沙盒容器隔离环境以防代码注入逃逸。注意 **PII/DLP 数据防泄漏**，评测输入严禁夹带企业内部凭证与专有业务代码；遵循 **80/15/5 治理分级**，80% 常规测试自动化执行，15% 边缘或高费调用需 **HITL 人工审核授权**，5% 系统核心敏感配置严格禁止暴露给 Harness。

## 📚 拓展灵感与学习收获

**延伸选题**：

1. 构建适配国内企业内网与私有化模型的 Harness 选型沙盘，加入国产模型专属评测维度
2. 扩展出低代码评测工作流，自动在 GitHub Actions 中抓取 PR 并在多个 Harness 之间跑对比验证
3. 打造基于 MCP 协议的动态 Harness 性能采集器，实时上报编码智能体运行中的断言失败率

**核心学习收获**：

- 掌握控制变量评测 Coding Agent Harness 框架与模型的科学方法论
- 学会基于 Harbor 与 Docker 沙盒搭建企业级基准自动化测试流水线
- 理解不同智能体交互协议（Tool Calling / CLI / SDK）在执行真实任务时的效能边界与损耗
