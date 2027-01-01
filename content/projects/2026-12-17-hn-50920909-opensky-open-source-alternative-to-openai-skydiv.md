---
title: "Opensky：开源跨平台桌面级 AI 控制 Agent"
date: 2026-12-17T09:33:33+08:00
draft: false
description: "支持语音与文本操控桌面的开源自动化 Agent，兼容云端与本地大模型"
categories: ["项目案例", "WorkBuddy与办公提效"]
tags: ["hacker-news", "ai-agent", "electron", "computer-use", "automation", "ollama", "whisper", "JavaScript"]
collections: ["WorkBuddy 办公提效"]
params:
  capability_flags: []
  course_fit: 5
  archived_legacy: false
  hn_id: 50920909
  hn_url: "https://news.ycombinator.com/item?id=50920909"
  project_url: "https://github.com/saadkamal/opensky"
  github_repo: "https://github.com/saadkamal/opensky"
  hn_score: 429
  hn_comments: 110
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "3-5 天"
  tech_stack: ["JavaScript", "Electron", "OpenAI", "Gemini", "Ollama"]
  source_type: "Top Stories"
  slug_id: "2026-12-17-hn-50920909-opensky-open-source-alternative-to-openai-skydiv"
---
> **一句话定位**：支持语音与文本操控桌面的开源自动化 Agent，兼容云端与本地大模型

| 维度 | 信息 |
|------|------|
| **原项目地址** | [github.com](https://github.com/saadkamal/opensky) |
| **HN 讨论帖** | [HN #50920909](https://news.ycombinator.com/item?id=50920909) (429 分 · 💬 110 条) |
| **GitHub 仓库** | [saadkamal/opensky](https://github.com/saadkamal/opensky) (⭐ 2974) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 3-5 天 |
| **核心技术栈** | `JavaScript` · `Electron` · `OpenAI` · `Gemini` · `Ollama` |

## ✨ 项目亮点

Opensky 是一款对标闭源桌面操控系统（如 OpenAI Skydive）的开源桌面 AI Agent 框架。它通过整合视觉屏幕识别、多模态语义理解与操作系统级交互，允许用户通过自然语音或文字指令让 AI 代替人类执行打开应用、移动鼠标、定位按钮、点击及打字等跨窗口复杂自动化任务。项目既支持接入 ChatGPT 与 Gemini Live 进行实时屏幕与音频流交互，也支持结合本地运行的 Ollama 与 Whisper 实现完全离线的数据隐私保护。

## 🛠️ 技术栈与实现拆解

项目前端基于 **Electron** 与 **JavaScript** 构建跨平台桌面应用外壳，覆盖 macOS、Windows 和 Linux（支持 Hyprland 等 Linux 桌面环境）。在视觉感知与交互层，通过屏幕捕获流获取界面信息，转换为多模态大模型的视觉输入，并调用系统级 Accessibility/Robot 接口执行光标移动、滚动与击键操作。在模型路由层，支持两种运行模式：云端模式通过 API 集成 Codex、ChatGPT 与 Gemini Live 实时多模态流；离线安全模式通过本地集成 **Whisper** 进行低延迟语音转写，并调用 **Ollama** 驱动的开源视觉语言模型完成意图推导与决策动作序列。

## 🔥 社区热议与出圈原因

项目在 Hacker News 获得高度关注主要因为三个痛点：一是紧贴'Computer Use'技术热点，在闭源产品引发期待时迅速推出可运行的开源替代品；二是高度的**数据隐私与本地化推理**能力，评论区广泛赞赏其脱离商业云厂商监视的 Ollama/Whisper 本地运行方案；三是极高的迭代速度，社区震惊于其在极短时间内依靠多位贡献者完成了几百次实质性提交，展现了开源敏捷复刻前沿 AI 应用的惊人潜力。

## 🎓 课程改造与本土化二创点子 (Remix Ideas)

1. **国内政务与企事业填表自动化辅助助手**：针对无开放 API 的复杂政务内网或财务 ERP 页面，改造该 Agent 为本地化运行的屏幕操作机器人，通过中文语音或自然语言指令，结合本地部署的 Qwen-VL 等中文多模态大模型，自动化完成多系统跨窗口数据核对与表单批量填充。
2. **无障碍助老与视障语音桌面终端**：针对行动不便或长辈用户，将其改造为专用的全语音控制系统。结合国内成熟的语音识别引擎与特定场景优化，通过语音打开特定社交软件、发起视频通话或浏览新闻，消除数字鸿沟。
3. **高校软件工程自动化 UI 测试与回归框架**：改造底层操作系统调度接口，将其转化为'教学实验级端到端测试 Agent'。学生可编写测试意图提示词，让 Agent 模拟真人探索并记录交互链路中的异常与界面渲染错误，学习闭环自动化测试流水线构建。

## 📚 课程适配建议

- **适合学员**：具备 Electron 基础、熟悉多模态大模型与系统级自动化控制（OS Automation）的高级全栈工程师及 AI Agent 开发者。

**核心学习收获**：

- 掌握利用 Electron 与底层系统 API 进行跨平台屏幕捕获、光标控制及键盘事件注入的技术方案
- 学会构建包含'感知-规划-执行'的 Desktop Agent 闭环架构，处理多模态视像坐标定位与真实屏幕物理分辨率映射
- 理解云端高吞吐实时多模态流（如 Gemini Live）与本地低延迟离线模型（Ollama + Whisper）的双轨路由适配设计
