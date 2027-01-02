---
title: "WatchLog：基于 eBPF 与 MCP 协议的云原生可观测与智能排障 Agent"
date: 2027-01-02T10:39:45+08:00
draft: false
description: "集成 eBPF 服务拓扑与 MCP 协议的开源容器与主机智能监控安全平台"
categories: ["项目案例", "AI Coding与Skill工程"]
tags: ["GitHub", "Kubernetes", "eBPF", "MCP", "DevOps", "AI运维", "TypeScript"]
collections: ["AI Coding 工程实战"]
params:
  item_id: "gh:watchlog-light/watchlog"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/watchlog-light/watchlog"
  github_repo: "https://github.com/watchlog-light/watchlog"
  course_fit: 4
  cool_factor: 4
  reproducibility: 3
  teaching_value: 4
  course_anchor: "FDE Ch12 真 HITL 中断恢复与评测沙盒"
  capability_flags: ["mcp", "k8s"]
  og_image: ""
  archived_legacy: false
  difficulty: "进阶"
  estimated_hours: "2-4 小时"
  tech_stack: ["TypeScript", "eBPF", "Kubernetes", "MCP"]
  source_type: "GitHub"
  slug_id: "2027-01-02-gh-watchlog-light-watchlog"
---
> **一句话定位**：集成 eBPF 服务拓扑与 MCP 协议的开源容器与主机智能监控安全平台

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/watchlog-light/watchlog) |
| **GitHub 仓库** | [watchlog-light/watchlog](https://github.com/watchlog-light/watchlog) (⭐ 44) |
| **课程契合** | ⭐⭐⭐⭐ (4/5) |
| **创意前瞻** | ⭐⭐⭐⭐ (4/5) |
| **可复刻性** | ⭐⭐⭐ (3/5) |
| **教学价值** | ⭐⭐⭐⭐ (4/5) |
| **难度与课时** | 进阶 · 预计 2-4 小时 |
| **核心技术栈** | `TypeScript` · `eBPF` · `Kubernetes` · `MCP` |

## 🎯 适配课程与模块锚点

- **建议入课位置**：**FDE Ch12 真 HITL 中断恢复与评测沙盒**
- **适合学员**：云原生 DevOps 工程师、企业级 FDE AI 架构师、对 AI 智能运维（AIOps）感兴趣的开发者

## ✨ 项目概览与核心技术

WatchLog 是一款面向 Kubernetes、Docker 和 Linux 服务器的开源监控与安全系统。项目通过单 Agent 架构结合 **eBPF 服务拓扑映射**，实时呈现运行负载、故障根因分析以及暴露攻击面。系统原生支持 **MCP (Model Context Protocol) Server**，使 LLM 能直接查询集群拓扑、日志指标与异常诊断上下文，打通了从底层内核可观测性到上层 AI 排障闭环的关键链路。

核心采用 TypeScript 与现代 Web 前端构建，结合 Linux 内核级 **eBPF** 技术捕获网络调用与服务依赖图谱；后端提供事件分析与告警引擎，支持通过 Helm 部署于 Kubernetes 1.26+ 集群或 Docker Compose 运行；对外暴露 **MCP Server** 接口供 AI 客户端统一检索运行拓扑与排障建议。

## 🧪 可复用 Skill / MCP 与实验设计

抽离为**集群智能诊断 MCP 实验室**。输入资料：K8s/Docker 模拟故障现场（如 Pod 崩溃与跨节点调用异常）与 WatchLog MCP Endpoint。关键步骤：1. 在 K8s 沙盒中部署 WatchLog 并配置 MCP 协议监听；2. Cursor/Claude 挂载 WatchLog MCP 查询拓扑与异常指标；3. AI Agent 自动生成带根因证据的排障脚本并申请人工授权。验收标准：能够在 3 分钟内精准定位故障容器，并产出包含回滚命令的规范 Markdown 报告。离线 Plan B：使用官方 Demo 站点公开数据或预录 JSON 链路事件作为 Mock MCP Server 进行离线推演。

## ⚡ 周末 CF + Vibe Coding 复刻路径

使用 **Cloudflare Workers + D1 + Tailwind CSS** 快速搭建轻量级 **AI SRE 诊断控制台**。利用 D1 存储各边缘节点或集群推送的心跳与异常日志摘要，Workers 暴露轻量 SSE 接口并实现标准 MCP 端点；前端页面基于 Vibe Coding 呈现可视化拓扑状态卡片，学生可通过 LLM 一键调用 Workers 上的诊断 Skill 分析集群健康度。

## 🛡️ 门槛与企业安全红线

运行需要 Linux 内核支持 eBPF、Kubernetes 1.26+ 或 Docker Compose v2，必须配置具有集群安全读取权限的 RBAC。**安全与数据红线**：严禁将包含真实业务请求体、密码/Token 环境变量的原始 eBPF 捕获包上传至公网 LLM；涉及容器启停、版本回滚等写操作必须设立 **HITL 人工确认门禁**，按照 80% 自动化监测查询、15% 辅助排障建议、5% 高危处置手工审批的分级原则治理。

## 📚 拓展灵感与学习收获

**延伸选题**：

1. 基于 MCP 的 CI/CD 蓝绿发布异常自动止血机器人
2. 结合 Cloudflare Workers 收集轻量告警并由 AI 输出中文巡检日报
3. 面向企业内网只读态的 eBPF 攻击面暴露即时审计 Skill

**核心学习收获**：

- 理解 eBPF 内核级可观测性与服务拓扑生成原理
- 掌握将基础设施监控数据封装为标准 MCP Server 的实践方法
- 掌握具备安全审计与 HITL 介入机制的 AI 辅助运维工作流
