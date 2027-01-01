---
title: "CorpDock (企坞)：轻量开源企业级 AI Agent 交付工作台"
date: 2027-01-01T12:15:23+08:00
draft: false
description: "2C4G 单机秒级拉起的轻量企业 AI 工作台，无缝打通飞书、钉钉与企微生态及本地沙箱审批流"
categories: ["项目案例", "FDE与企业交付"]
tags: ["GitHub", "Enterprise AI", "Agent Workbench", "Golang", "Docker", "Feishu", "HITL", "TypeScript"]
collections: ["FDE 企业智能体交付"]
params:
  capability_flags: ["eval"]
  course_fit: 5
  archived_legacy: false
  item_id: "gh:corpdock-ai/corpdock"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/corpdock-ai/corpdock"
  github_repo: "https://github.com/corpdock-ai/corpdock"
  cool_factor: 5
  reproducibility: 5
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["TypeScript", "Golang", "Docker", "Feishu", "DingTalk", "Ollama"]
  source_type: "GitHub"
  slug_id: "2027-01-01-gh-corpdock-ai-corpdock"
---
> **一句话定位**：2C4G 单机秒级拉起的轻量企业 AI 工作台，无缝打通飞书、钉钉与企微生态及本地沙箱审批流

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/corpdock-ai/corpdock) |
| **GitHub 仓库** | [corpdock-ai/corpdock](https://github.com/corpdock-ai/corpdock) (⭐ 1030) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `TypeScript` · `Golang` · `Docker` · `Feishu` · `DingTalk` · `Ollama` |

## ✨ 项目亮点

CorpDock（企坞）是面向中小企业量身打造的开源自托管 AI Agent 工作台。针对企业落地大模型普遍面临的算力高门槛、多办公软件割裂和安全管控难题，项目采用 **极简轻量化容器设计**（6 容器静态内存仅 730 MiB），支持单机 2C4G 运行并可集成 Ollama 本地模型。平台原生接入 **飞书、钉钉、企业微信** 三端群聊生态，提供知识库检索、断网沙箱、通用 HITL（人机协同审批）以及 79% 高命中率的 KV 缓存优化，为私有化企业级 Agent 交付提供了开箱即用的工业级样板。

## 🛠️ 技术栈与实现拆解

前端基于 **React 19** 与 **Ant Design v6** 构建企业经营驾驶舱与可视化管理后台；后端核心服务采用 **Go (Golang)** 实现高并发 Agent 调度与协议网关；底层数据持久化与向量检索依托 **PostgreSQL 17 + pgvector**；基础设施使用 **Docker Compose** 实现一键编排；在模型与生态接入层，提供多模型适配器（支持 DeepSeek、Ollama 等）、MCP 扩展协议集成、以及钉钉/飞书/企微 Webhook 消息与审批流中间件。

## 🔥 社区热议与出圈原因

直击中小企业 Agent 私有化部署中'资源重、成本高、对接难'的痛点。仅需 **2C4G 超低门槛配置** 即可私有化落地，免去了企业采购昂贵 GPU 节点的顾虑；同时无缝覆盖国内主流办公 IM（飞书、钉钉、企微），免去重复造轮子的对接成本。配合完备的内置评测集与即开即用的单机 Docker 交付形态，成为了兼顾安全隐私与快速 POC 验证的企业交付利器。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 在 FDE / AI Coding 课程中，以 CorpDock 为基座开发'企业智能报销与审批 Agent'实战沙盒，学员通过编写自定义 SKILL.md 插件与 HITL 审批策略，练习在离线沙箱中调试真实的企业业务流程。
2. 基于 Cloudflare Workers + D1 + Workers AI / Pages 进行边缘架构轻量复刻，重构一套无服务器版本的'微型企业 Bot 路由网关'，在边缘节点实现飞书/企微 Webhook 验签、KV 缓存与轻量对话调度。
3. 将系统中的 HITL 人机审批流与飞书审批/企微待办深度集成，结合 MCP 协议打通企业 ERP/CRM 数据接口，构建从'群内 @ 提问 -> 调取业务数据 -> 触发企业审批卡片 -> 执行写入'的全链路评测闸门。

## 📚 课程适配建议

- **适合学员**：FDE 现场交付工程师、企业 AI 架构师、全栈开发者以及探索企业内部 Agent 落地的团队技术负责人

**核心学习收获**：

- 掌握轻量级企业私有化 AI Agent 工作台的容器编排与全栈架构设计（Go + React 19 + pgvector）
- 学会飞书、钉钉、企业微信三端统一消息事件接入与人机协同审批（HITL）流控实现
- 理解企业知识库与本地断网沙箱的安全隔离机制，掌握 KV 缓存与本地模型（Ollama/DeepSeek）的集成优化
