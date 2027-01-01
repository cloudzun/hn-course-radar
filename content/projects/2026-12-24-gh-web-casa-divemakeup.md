---
title: "Dive Makeup：纯 Go 打造的极轻量开源桌面 AI 伴侣与屏幕交互 Agent"
date: 2026-12-24T10:30:48+08:00
draft: false
description: "抛弃臃肿 Electron，仅占用约 30MB 内存的 Go 语言跨平台桌面级 Computer Use 与语音交互伴侣"
categories: ["项目案例", "WorkBuddy与办公提效"]
tags: ["GitHub", "Go", "Computer Use", "Desktop Agent", "MCP", "Voice AI", "WebRTC", "Voice"]
collections: ["WorkBuddy 办公提效"]
params:
  capability_flags: ["mcp"]
  course_fit: 4
  archived_legacy: false
  item_id: "gh:web-casa/divemakeup"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/web-casa/divemakeup"
  github_repo: "https://github.com/web-casa/divemakeup"
  cool_factor: 4
  reproducibility: 5
  teaching_value: 4
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["Go", "MCP", "WebRTC", "Voice"]
  source_type: "GitHub"
  slug_id: "2026-12-24-gh-web-casa-divemakeup"
---
> **一句话定位**：抛弃臃肿 Electron，仅占用约 30MB 内存的 Go 语言跨平台桌面级 Computer Use 与语音交互伴侣

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/web-casa/divemakeup) |
| **GitHub 仓库** | [web-casa/divemakeup](https://github.com/web-casa/divemakeup) (⭐ 1394) |
| **酷炫前瞻** | ⭐⭐⭐⭐ (4/5) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐ (4/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `Go` · `MCP` · `WebRTC` · `Voice` |

## ✨ 项目亮点

Dive Makeup 是一款定位为开源跨平台视觉桌面 AI 导师与可控 Computer Use 伴侣的工具，被视为对标 OpenAI 桌面交互体验的轻量级开源替代方案。项目完全使用纯 Go 语言配合原生 GPU 渲染构建，摒弃了资源开销巨大的 Electron 架构，运行内存仅约 30MB。它默认以只读安全模式运行，支持跨平台（macOS 14+、Windows 与 Linux）的实时语音交互、穿透式屏幕高亮标注、BYOK 自带密钥（支持 Qwen、Gemini Live、OpenAI、Ollama）以及扩展性极强的 MCP（Model Context Protocol）工具生态。

## 🛠️ 技术栈与实现拆解

项目核心采用纯 **Go** 语言开发，GUI 层依靠原生 GPU 渲染技术（MyGo Native GPU），避免了 Webview/Chromium 引擎的巨大性能损耗。系统底层实现了跨平台屏幕捕捉与穿透式点击标注机制，并整合了 **WebRTC** 级实时音频双向流控。模型接入层设计为统一的 **BYOK** 协议适配器，兼容 Gemini Live、OpenAI 实时 API、通义千问（Qwen）与本地推理引擎 **Ollama**。在外部能力拓展上，深度集成了 **MCP (Model Context Protocol)** 协议，使桌面 Agent 能安全解耦地调用本地命令行、文件系统或第三方上下文服务。

## 🔥 社区热议与出圈原因

在桌面 AI Agent 普遍陷入'Electron 打包即百兆内存占用'与'黑盒自动化接管鼠标键盘带来的巨大安全恐慌'的背景下，Dive Makeup 击中了开发者的痛点。其以仅约 30MB 的超轻量 footprint 展现了高性能原生桌面的极致美学，且创新性地坚持'默认只读、穿透屏幕标注指导而非粗暴夺权'的安全哲学；加之支持多模态实时语音与完全开放的 MCP 协议及本地模型生态，迅速在极客圈与 Agent 开发者群体中引爆。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 极简核心复刻：使用 Go 语言调用系统原生 API 实现一个屏幕截屏流管道，搭配简单的透明置顶窗口，连接本地 Ollama 多模态模型实现'2小时屏幕元素检测与实时高亮绘制'极简教学 Demo。
2. 前沿跨界进阶：结合 WebGPU 加速的端侧本地视觉模型与 MCP 协议，构建一个断网完全可用的'离线桌面操作质检员'，通过 Gemini Live 风格的低延迟语音进行实时操作纠错指导。
3. 真实场景延伸：将 Dive Makeup 的穿透标注与语音指导内核抽象为'复杂专业软件（如 Blender 或 CAD）的交互式 AI 导航导师'，为初学者提供步进式的屏幕视觉指引而无需人工频繁查看教程。

## 📚 课程适配建议

- **适合学员**：Go 开发者、桌面端应用架构师、AI Agent 探索者以及对轻量化原生 GUI 渲染感兴趣的极客

**核心学习收获**：

- 掌握使用纯 Go 构建低内存占用、高性能原生 GPU 跨平台桌面应用的架构思路
- 理解计算机使用（Computer Use）类 Agent 中只读模式、穿透标注与安全执行的设计平衡
- 掌握对接实时语音多模态流（如 Gemini Live）与模型上下文协议（MCP）的工程落地实践
- 学会如何在混合模型生态（商用 API + 本地 Ollama）中实现统一的桌面 Agent 调度
