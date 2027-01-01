---
title: "Maiyulao CAD（卖鱼佬看图王）：基于 Rust 与 MCP 的开源跨平台 AI 矢量 CAD 引擎"
date: 2026-12-22T11:18:22+08:00
draft: false
description: "免装 AutoCAD/天正，让大模型通过 MCP 协议直接读写、解析、测量与绘制真实 DWG/DXF 工业图纸"
categories: ["项目案例", "WorkBuddy与办公提效"]
tags: ["GitHub", "Rust", "CAD", "MCP", "AIAgent", "DeepSeek", "Engineering", "AI Agent"]
collections: ["WorkBuddy 办公提效"]
params:
  capability_flags: ["mcp"]
  course_fit: 5
  archived_legacy: false
  item_id: "gh:daugf2527/maiyulao-cad"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/daugf2527/maiyulao-cad"
  github_repo: "https://github.com/daugf2527/maiyulao-cad"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "1-2 天"
  tech_stack: ["Rust", "CAD", "MCP", "AI Agent"]
  source_type: "GitHub"
  slug_id: "2026-12-22-gh-daugf2527-maiyulao-cad"
---
> **一句话定位**：免装 AutoCAD/天正，让大模型通过 MCP 协议直接读写、解析、测量与绘制真实 DWG/DXF 工业图纸

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/daugf2527/maiyulao-cad) |
| **GitHub 仓库** | [daugf2527/maiyulao-cad](https://github.com/daugf2527/maiyulao-cad) (⭐ 679) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 1-2 天 |
| **核心技术栈** | `Rust` · `CAD` · `MCP` · `AI Agent` |

## ✨ 项目亮点

Maiyulao CAD（卖鱼佬看图王）是一款轻量级、完全离线且开源的跨平台 CAD 工具。它彻底摆脱了 AutoCAD、天正插件以及昂贵的 ODA 商业商业授权限制，打包体积仅约 21MB。该项目最硬核之处在于将工程图纸底层的实体几何、图层、图块与标注直接抽象为结构化数据，通过 MCP（Model Context Protocol）协议暴露给 DeepSeek、Claude 等 AI Agent。AI 不再通过模糊截图猜测尺寸，而是直接读取高精度的真实点位数据进行工程算量、识别伪造尺寸、自动化批量转 PDF，甚至通过自然语言直接生成符合工程标准的真实 DWG/DXF 矢量图纸。

## 🛠️ 技术栈与实现拆解

项目核心采用 **Rust** 编写，兼具极限性能、内存安全与出色的跨平台编译能力（支持 Windows、macOS、Linux 及 Android）。底层直接实现了免依赖的 DWG/DXF 二进制解析器与矢量渲染管线，能深度还原天正等建筑自定义对象；上层通过 **MCP (Model Context Protocol)** 规范实现与 LLM/Agent（如 Claude Code、Cursor、DeepSeek）的工具调用对接，将复杂的几何操作（图块统计、管道长度提取、面积计算、假尺寸校验）封装为标准的 Agent 工具集，完全在本地完成闭环计算与矢量导出。

## 🔥 社区热议与出圈原因

传统 CAD 领域长期被 Autodesk 和高昂的商业闭源 SDK（如 ODA）垄断，跨平台查看与解析 DWG 成本极高，加之天正代理实体经常导致丢失构件。Maiyulao CAD 以仅 21MB 的纯本地单文件形态，击中了建筑与工业工程师的强痛点。更重要的是，它将 CAD 从传统的“人机交互绘图软件”重构为“面向 AI 的工具与数据总线”，AI 生成的是可直接进工程施工的真矢量而非装饰性位图，极具工业级实用价值。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 极简核心复刻：抽离 Rust 的 DXF 文本格式解析核心，编写一个极简 CLI 工具，通过标准输入输出暴露为基础 MCP Server，使 LLM 能在 2-4 小时内学会直接读取图元并计算封闭多边形的实际面积与周长。
2. 前沿跨界进阶：结合 WebGPU 与 WASM，将渲染与 MCP 工具层搬至浏览器前端，构建'对话即建模'的室内装修 Agent，大模型在右侧对话，左侧实时通过 WebGPU 高帧率渲染出根据指令动态增减房间墙体与家具块的矢量施工图。
3. 真实场景延伸：落地工业管道与钢结构审图系统，利用该架构开发全自动'图纸质量合规检测 Agent'，在 Git 提交流水线中自动比对新旧 DWG 版本的图元差分（Diff）、抓取标注文字与几何长度不一致的'假尺寸'漏洞并生成工程级审计报告。

## 📚 课程适配建议

- **适合学员**：对工业级 AI 落地感兴趣的工程师、Rust 跨平台开发者、AI Agent 协议与工具链研发者、BIM/CAD 数字化从业者

**核心学习收获**：

- 理解 DWG/DXF 等复杂工业工程图元在内存中的底层拓扑数据结构与几何解析逻辑
- 掌握如何使用 Rust 构建高性能跨平台单二进制工程工具，以及天正代理对象的还原思路
- 掌握 MCP（Model Context Protocol）标准协议设计，将底层复杂几何运算封装为标准 Agent 工具
