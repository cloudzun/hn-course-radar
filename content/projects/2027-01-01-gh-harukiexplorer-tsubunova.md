---
title: "TsubuNova: 离线浏览器3D特效编辑器与MCP智能体集成"
date: 2027-01-01T12:35:39+08:00
draft: false
description: "支持离线运行的浏览器端 3D 粒子与着色器特效编辑器，打通 MCP 协议实现 AI 生成与导出。"
categories: ["项目案例", "创意仿真与交互课件"]
tags: ["GitHub", "VFX", "WebGL", "MCP", "ParticleSystem", "Shader", "GameDev", "JavaScript"]
collections: ["创意仿真与交互课件"]
params:
  item_id: "gh:HarukiExplorer/TsubuNova"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/HarukiExplorer/TsubuNova"
  github_repo: "https://github.com/HarukiExplorer/TsubuNova"
  course_fit: 4
  cool_factor: 5
  reproducibility: 4
  teaching_value: 4
  course_anchor: "创意仿真与交互课件（数字孪生选修）"
  capability_flags: ["mcp"]
  og_image: ""
  archived_legacy: false
  difficulty: "进阶"
  estimated_hours: "2-4 小时"
  tech_stack: ["JavaScript", "MCP", "Shaders", "Particles"]
  source_type: "GitHub"
  slug_id: "2027-01-01-gh-harukiexplorer-tsubunova"
---
> **一句话定位**：支持离线运行的浏览器端 3D 粒子与着色器特效编辑器，打通 MCP 协议实现 AI 生成与导出。

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/HarukiExplorer/TsubuNova) |
| **GitHub 仓库** | [HarukiExplorer/TsubuNova](https://github.com/HarukiExplorer/TsubuNova) (⭐ 540) |
| **课程契合** | ⭐⭐⭐⭐ (4/5) |
| **创意前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐ (4/5) |
| **难度与课时** | 进阶 · 预计 2-4 小时 |
| **核心技术栈** | `JavaScript` · `MCP` · `Shaders` · `Particles` |

## 🎯 适配课程与模块锚点

- **建议入课位置**：**创意仿真与交互课件（数字孪生选修）**
- **适合学员**：互动技术研发工程师、游戏特效开发初学者、数字媒体技术讲师、AI 智能体工具链探索者

## ✨ 项目概览与核心技术

TsubuNova 是一个开源的纯浏览器端 3D 游戏视觉特效（VFX）编辑器，无需依赖 Blender 或商用游戏引擎即可离线创作粒子和着色器动画。它内置 256 种粒子组件和 88 种预设组合，支持将特效导出为 Unreal Engine、Unity、Godot 资产包或透明 PNG 序列帧（Flipbook），并原生集成了 MCP（Model Context Protocol）工具协议，允许 Claude 或 Codex 等 AI Agent 自动化操控渲染、调整参数与生成音效。

前端基于现代 Web 技术与 WebGL 2 构建，使用 JavaScript 配合纯离线 Canvas/Shader 渲染管线；后端通过轻量级 Node.js（22.15+）服务对外暴露标准 MCP Server 接口与本地工具链，支持导出为引擎原生包或多帧透明序列帧图集。

## 🧪 可复用 Skill / MCP 与实验设计

抽离为 **创意特效 MCP 控制闭环实验**。输入提示词与特效 JSON 配置规范；核心步骤：1) 启动 Node.js 本地 MCP 服务并与大模型客户端（Claude/Codex）建立工具调用连接；2) 模型调用参数合成工具，自动配置粒子生命周期、发射速度和着色器渐变颜色；3) 触发无头渲染与透明 PNG 序列帧导出；量化验收标准为本地自动产出 64 帧透明 PNG 序列帧且通道无杂色；离线 Plan B 可直接双击运行预置离线 HTML 静态包，手动导入组合预设进行调试验证。

## ⚡ 周末 CF + Vibe Coding 复刻路径

使用 **Cloudflare Pages** 托管前端 WebGL 离线特效展示画廊，将静态预设和 Shader 脚本上云加速；通过 **Cloudflare Workers + D1** 搭建轻量云端特效配置管理 API，实现用户创作特效 JSON 的版本持久化和社区点赞分享；配合 Vibe Coding 快速补全支持多语言本地化的中文 UI 面板与着色器即时预览器。

## 🛡️ 门槛与企业安全红线

运行需要 Node.js 22.15+ 环境以及支持 WebGL 2 的现代浏览器。AI 生成特效时仅需传输着色器数学参数与粒子几何属性，**严禁将包含商业项目核心美术素材或敏感原画直传给外部大模型**；在触发高频帧序列批量导出或写入本地文件系统前，必须设立 **HITL 人工确认门禁**；治理分级属于 80% 本地无害参数模拟与 15% 人工复核效果，限制 5% 本地自动化文件落盘权限。

## 📚 拓展灵感与学习收获

**延伸选题**：

1. 为游戏运营课开发一个 'AI 一键生成技能击打序列帧' 的 Web 演示台，通过 MCP 指令实时驱动特效形态并下载 Unity 预制体。
2. 基于 Cloudflare Workers KV 搭建轻量级特效预设共享广场，支持创作者一键生成分享短链与嵌入式 iframe 预览卡片。
3. 结合 Web Audio API 与特效时间轴，实现根据粒子碰撞阶段自动合成 8-bit 复古游戏音效的音画同步工作流。

**核心学习收获**：

- 掌握 WebGL 2 粒子系统与着色器（Shader）在浏览器环境下的离线渲染原理
- 掌握 Model Context Protocol (MCP) 在图形生成与无头渲染场景下的工具绑定与 Agent 编排实战
- 学会透明 PNG 序列图集（Flipbooks）的自动化导出以及面向 Unity/Godot 引擎的资产互通规范
