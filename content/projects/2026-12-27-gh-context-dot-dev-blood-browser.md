---
title: "Blood Browser：从零自研的 26MB 极简无头浏览器"
date: 2026-12-27T09:26:20+08:00
draft: false
description: "彻底摒弃 Chromium 依赖，用 Blood 语言从零构建的单文件极简无头浏览器及 CDP 自动化引擎"
categories: ["项目案例", "系统与架构"]
tags: ["GitHub", "HeadlessBrowser", "CDP", "Playwright", "MCP", "BrowserEngine", "WebScraping", "JavaScript"]
collections: ["历史极客归档"]
params:
  capability_flags: ["mcp"]
  course_fit: 2
  archived_legacy: true
  item_id: "gh:context-dot-dev/blood-browser"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/context-dot-dev/blood-browser"
  github_repo: "https://github.com/context-dot-dev/blood-browser"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["JavaScript", "CDP", "Playwright", "MCP"]
  source_type: "GitHub"
  slug_id: "2026-12-27-gh-context-dot-dev-blood-browser"
---
> **一句话定位**：彻底摒弃 Chromium 依赖，用 Blood 语言从零构建的单文件极简无头浏览器及 CDP 自动化引擎

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/context-dot-dev/blood-browser) |
| **GitHub 仓库** | [context-dot-dev/blood-browser](https://github.com/context-dot-dev/blood-browser) (⭐ 2123) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `JavaScript` · `CDP` · `Playwright` · `MCP` |

## ✨ 项目亮点

Blood Browser 是一个完全不依赖 Chromium 的轻量级单文件无头浏览器。它从零开始用 Blood 语言编写，打包体积仅 26 MB。该项目专为网页抓取与自动化场景设计，不仅原生支持 HTML 解析、Markdown 提取和网页截图，还完整兼容 Playwright、Puppeteer、Selenium 等主流自动化框架所依赖的 CDP 协议，并内建对 MCP 的集成支持。

## 🛠️ 技术栈与实现拆解

该项目核心采用新兴的 **Blood** 语言构建，摆脱了传统无头浏览器对数十至数百兆 Chromium/Blink 引擎的沉重依赖。整体架构将渲染/布局最小内核、网页快照生成、Markdown 内容转换与网络通信打包为单文件执行体。对外暴露标准的 **CDP（Chrome DevTools Protocol）** 接口以兼容已有的自动化生态（如 Playwright 和 Puppeteer），并提供对 **MCP（Model Context Protocol）** 的原生协议适配，专为 Agent 网页感知场景优化。

## 🔥 社区热议与出圈原因

现代自动化与爬虫开发长期受困于 Chromium 庞大的体积、漫长的冷启动时间以及沉重的内存资源消耗。Blood Browser 以仅仅 26MB 的单文件体积、完全不含 Chromium 的零起步自研架构，以及开箱兼容主流生态和 MCP 协议的特性，精准击中了开发者对超轻量级无头浏览器与 AI Agent 网页交互载体的迫切需求。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 最小原型复刻：抽离 CDP 协议通信与极简 HTML/Markdown 转换链路，编写一个 2-4 小时即可跑通的轻量级 CDP 虚拟服务端，支持通过 Playwright 发送指令并提取网页文本内容。
2. 前沿跨界进阶：将 Blood Browser 作为 Agent 本地运行时的专用执行节点，结合 MCP 协议与本地小语言模型，实现完全运行在边缘设备上的低功耗、低时延自主 Web 浏览与摘要 Agent。
3. 真实场景延伸：部署在无冷启动延迟的 Serverless/FaaS 环境中，替代传统数十兆至百兆镜像的抓取服务，构建低成本的大规模网页 Markdown 数据集自动化提取流水线。

## 📚 课程适配建议

- **适合学员**：底层系统工程师、爬虫与自动化测试专家、AI Agent 基础设施研发者以及对浏览器引擎原理感兴趣的极客

**核心学习收获**：

- 深入理解无头浏览器核心工作机制与 CDP 协议通信原理
- 掌握摆脱重量级 Blink/Chromium 依赖构建轻量解析与自动化工具链的设计思路
- 掌握将无头浏览器桥接到 MCP 协议以赋能 Agent 外部感知的方法
