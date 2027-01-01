---
title: "Fili与RSI4S-Bench：主动式科研智能体与自进化基准"
date: 2026-12-25T10:29:46+08:00
draft: false
description: "串联干湿实验闭环的主动式科研Agent，首创AI4S递归自我改进评测基准"
categories: ["项目案例", "AI与Agent"]
tags: ["量子位", "AI4S", "Agent", "Recursive Self-Improvement", "Scientific Computing", "Python", "Benchmark", "LLM"]
collections: ["历史极客归档"]
params:
  capability_flags: ["eval"]
  course_fit: 2
  archived_legacy: true
  item_id: "qb:82471ce7"
  sources: ["量子位"]
  region: "cn"
  project_url: "https://www.qbitai.com/2026/12/519301.html"
  github_repo: "https://github.com/PKU-YuanGroup/RSI4S"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["Python", "LLM", "Agent", "AI4S"]
  source_type: "量子位"
  slug_id: "2026-12-25-cn-ai4s-personal-agent-fili"
---
> **一句话定位**：串联干湿实验闭环的主动式科研Agent，首创AI4S递归自我改进评测基准

| 维度 | 信息 |
|------|------|
| **发现来源** | `量子位` |
| **原项目地址** | [qbitai.com](https://www.qbitai.com/2026/12/519301.html) |
| **GitHub 仓库** | [PKU-YuanGroup/RSI4S](https://github.com/PKU-YuanGroup/RSI4S) (⭐ 38) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `Python` · `LLM` · `Agent` · `AI4S` |

## ✨ 项目亮点

由北京大学深圳研究生院袁粒团队与元空智能联合打造的科研智能体系统 Fili 及其评测基准 RSI4S-Bench。项目突破了传统问答型助手的被动形态，提出了具备**主动记忆唤醒与任务驱动**的 Personal Agent 范式。结合自研 E2Sci 基础设施，智能体不仅能自动监控文献、管理科研进度、在科学计算沙箱中调度 HPC 与专业科学软件，还能跨越物理壁垒调度实验台，打通'计算仿真-实验验证-数据回流'的干湿实验闭环。同时，开源的 RSI4S-Bench 包含 5 大科学领域的 48 个多轮研究环境，针对 L3-L5 自主等级首次系统化量化了科研智能体的**递归自我改进（RSI）**能力与自我代码重写边界。

## 🛠️ 技术栈与实现拆解

系统采用分层协作架构：上层为主动交互与记忆层 **Fili Agent**，负责长周期科研上下文沉淀、主动提醒与任务意图生成；中层为科研基础设施 **E2Sci**，提供隔离的**科学计算沙箱**，实现环境一致性跟踪、HPC/GPU 算力集群调度以及与物理自动化实验台的设备接口协议映射；底层评测层为 **RSI4S-Bench**，基于 Python 3.11 构建，预置 48 个涵盖材料、化学、生命科学等领域的 4 小时预算闭环测试用例，采用双 Agent 监督/执行机制，支持对 LLM（如 Gemini-4-Argon、Qwen4-Max 等）在方法优化与元级自身程序重写（Meta self-modification）能力上的自动化量化对比。

## 🔥 社区热议与出圈原因

该项目击中了科研工作者长期的核心痛点，即**AI4S从干实验到湿实验脱节**以及**助手缺乏长期连续主观能动性**的问题。它不仅展示了主动催进度、自动核对指标口径、发起实验与仿真闭环的真实落地场景，更在技术上率先开源了针对**递归自我改进（Recursive Self-Improvement）**的科学基准 RSI4S-Bench，用实验数据客观揭示了当前顶尖大模型在'自我重写元程序'层面的实际能力上限，在 Agent 系统设计与 AI4S 学术界引发了高度关注。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. **极简核心复刻（2-4小时）**：抽离项目中最核心的'反馈-重写循环'，基于 Python 构建一个极简蛋白质逆折叠或分子特征优化的双 Agent 迭代沙箱。一个 Agent 编写并调整几何特征编码算法，另一个 Agent 执行评测并在残基恢复率（Residue Recovery）停滞时生成错误诊断，驱动主 Agent 动态修改自身 prompt 或调优脚本，跑通 3 轮自我递归进化的最小闭环原型。
2. **前沿跨界进阶**：结合 **MCP (Model Context Protocol)** 协议与本地小模型，将实验台设备和计算集群抽象为标准 MCP Server。由本地部署的轻量 Agent 负责常驻监控与科研长记忆检索，遇重度模拟时通过 MCP 动态向云端 HPC 或 E2Sci 平台提交并行计算任务，并在实验数据偏离预期时自动调用多模态模型对仪器亮度曲线或电泳图谱进行对齐核验。
3. **真实场景延伸**：落地到高校课题组的'全天候科研数字助教'。将其接入实验室 Git 仓库、电子实验记录本（ELN）与组会日志系统，当监测到新预印本论文发布时，主动比对课题组上季度因特定瓶颈而挂起的实验参数，生成包含'历史瓶颈比对、复现计算脚本草稿、差异指标预警'的组会研讨简报。

## 📚 课程适配建议

- **适合学员**：AI4S研究员、LLM Agent系统架构师、计算化学/生物信息学工程师、希望落地自主闭环实验的高校科研团队

**核心学习收获**：

- 深入理解主动式科研 Agent（Personal Agent）的长程记忆管理与自主任务触发机制
- 掌握连接干实验（HPC计算沙箱）与湿实验（自动化实验设备）的数据回流与指标对齐架构
- 掌握递归自我改进（Recursive Self-Improvement, RSI）的评测设计方法与 L3/L4/L5 级别划分标准
- 学会搭建并运行 RSI4S-Bench，评估大语言模型在多轮科学探索中的自我反思与代码重写边界
