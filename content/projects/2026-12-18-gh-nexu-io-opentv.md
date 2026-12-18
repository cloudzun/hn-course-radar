---
title: "OpenTV：基于Coding Agent驱动的开源AI短剧与动态漫创作工作流"
date: 2026-12-18T08:13:20+08:00
draft: false
description: "对标Higgsfield与LibTV的开源本地优先短剧生产平台，集成多智能体与无限画布工作流"
categories: ["项目案例", "AI与Agent"]
tags: ["GitHub 国内生态", "TypeScript", "AI Video", "DeepSeek", "Claude Code", "MCP", "Short Drama"]
collections: ["AI Agent 工程"]
params:
  item_id: "gh:nexu-io/opentv"
  sources: ["GitHub 国内生态"]
  region: "cn"
  project_url: "https://github.com/nexu-io/opentv"
  github_repo: "https://github.com/nexu-io/opentv"
  reproducibility: 4
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "3-5 天"
  tech_stack: ["TypeScript", "DeepSeek", "Claude Code"]
  source_type: "GitHub 国内生态"
  slug_id: "2026-12-18-gh-nexu-io-opentv"
---
> **一句话定位**：对标Higgsfield与LibTV的开源本地优先短剧生产平台，集成多智能体与无限画布工作流

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub 国内生态` |
| **原项目地址** | [github.com](https://github.com/nexu-io/opentv) |
| **GitHub 仓库** | [nexu-io/opentv](https://github.com/nexu-io/opentv) (⭐ 1023) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 3-5 天 |
| **核心技术栈** | `TypeScript` · `DeepSeek` · `Claude Code` |

## ✨ 项目亮点

OpenTV 是一款开源、本地优先的 AI 短剧和动态漫生成平台，旨在作为 Higgsfield 和 LibTV 的低成本开源替代方案。它提供 200 余个爆款短剧模版与一键混剪工作流，支持面向 ReelShort、DramaBox、TikTok 以及国内的红果短剧等平台进行工业化内容生产。该项目的核心特色是原生支持 BYOA（Bring Your Own Agent），允许开发者使用 Claude Code、DeepSeek 等 20 多种编码 Agent 驱动剧本拆解、无限画布 DAG 流程调度、关键帧绘制、唇形同步与 FFmpeg 后期合成，将 AI 视频制作成本降至商业方案的十分之一。

## 🛠️ 技术栈与实现拆解

项目基于 Node.js (22.19+) 与 TypeScript 构建，前端交互采用支持无限画布（Infinite Canvas）的 DAG 编排视图；底座打通 MCP（Model Context Protocol）协议与本地 Coding Agent 交互体系，深度适配 Claude Code、Codex 及 DeepSeek 工具链；后端整合多模态大模型进行剧本分镜解析与提示词工程，并调用本地/云端低成本多模态模型实现生图、视频扩散生成、音唇同步，最终依托 FFmpeg 完成自动化剪辑与封装渲染。

## 🔥 社区热议与出圈原因

当下短剧出海与短视频漫剧正处于商业变现爆发期，但行业普遍面临商业 AI 视频工具生成成本高昂、流程割裂的问题。OpenTV 精准击中了创作者对极低生产成本（宣称降至十分之一）和本地化可控工作流的需求。此外，它巧妙利用 Coding Agent 驱动编排工作流，不仅契合了开源极客的使用习惯，还切准了 ReelShort 与红果短剧等高热度产业场景，从而在 GitHub 上迅速破千星。

## 🎓 课程改造与本土化二创点子 (Remix Ideas)

1. 红果短剧自动化脚本出海套件：接入 DeepSeek-V3/R1 进行中文爆款网文与短剧剧本的结构化分镜拆解，结合国产视频模型生成 9:16 竖屏视频，自动生成中英文双语字幕和口型同步，构建低成本出海内容流水线。
2. 飞书/企微多模态漫剧协同系统：将 OpenTV 的工作流调度节点封装为飞书审批与自动化机器人，脚本作者在飞书提交分镜文档后自动触发 Agent 执行画布渲染，生成预览片段回传至群聊供人工打回或确认。
3. 高校/职校影视动画实训实验平台：结合开源部署方案与本地量化大模型，剥离高成本商业 API，搭建一套面向数字媒体艺术专业学生的 0 成本短视频剧本生成与 AI 动态漫剪辑教学实训工作台。

## 📚 课程适配建议

- **适合学员**：全栈工程师、AI 应用架构师、短剧/漫剧内容创作者以及探索 Agent 工业级落地的多媒体开发者

**核心学习收获**：

- 掌握基于 MCP 协议与 Coding Agent（Claude Code/DeepSeek）驱动复杂工程任务的交互模式
- 理解多媒体生产流水线中的无限画布与 DAG 节点编排设计与状态管理机制
- 学习如何串联大语言模型分镜解析、生图模型、视频模型及 FFmpeg 完成端到端自动化视音频渲染管线
