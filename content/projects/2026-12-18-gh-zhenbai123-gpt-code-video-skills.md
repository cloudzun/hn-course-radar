---
title: "GPT代码生成视频与提示词逆向拆解技能库"
date: 2026-12-18T08:13:20+08:00
draft: false
description: "整合662个开源AI视频技能与零依赖拆片反推引擎的纯代码导演工作流"
categories: ["项目案例", "AI与Agent"]
tags: ["GitHub 国内生态", "Video Generation", "Prompt Reverse", "Agent Skill", "Python", "ffmpeg", "Qwen", "GPT"]
collections: ["国内大模型生态实战"]
params:
  item_id: "gh:zhenbai123/GPT-code-video-skills"
  sources: ["GitHub 国内生态"]
  region: "cn"
  project_url: "https://github.com/zhenbai123/GPT-code-video-skills"
  github_repo: "https://github.com/zhenbai123/GPT-code-video-skills"
  reproducibility: 5
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "3-5 小时"
  tech_stack: ["Python", "GPT", "Claude", "豆包", "千问"]
  source_type: "GitHub 国内生态"
  slug_id: "2026-12-18-gh-zhenbai123-gpt-code-video-skills"
---
> **一句话定位**：整合662个开源AI视频技能与零依赖拆片反推引擎的纯代码导演工作流

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub 国内生态` |
| **原项目地址** | [github.com](https://github.com/zhenbai123/GPT-code-video-skills) |
| **GitHub 仓库** | [zhenbai123/GPT-code-video-skills](https://github.com/zhenbai123/GPT-code-video-skills) (⭐ 1073) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 3-5 小时 |
| **核心技术栈** | `Python` · `GPT` · `Claude` · `豆包` · `千问` |

## ✨ 项目亮点

该项目是一套面向多大模型生态的一站式 AI 编程视频技能包（video-code-studio）。它全量收录了 662 个开源视频生成与剪辑工具，支持 GPT、Claude、豆包、千问、MiniMax 等主流国内外模型。项目核心融合了基于 rea-video 的逆向拆解与提示词反推引擎，并结合零依赖本地切镜抽帧脚本，可自动化完成元数据探查、关键帧提取、转场判别、提示词逆向反推以及纯代码级动画导演闭环。

## 🛠️ 技术栈与实现拆解

架构采用**渐进式披露（Progressive Disclosure）**分层设计以节约 Token 消耗。底层采用纯 Python 3 和 ffmpeg/ffprobe 构建零依赖探针脚本（如 reverse_video_probe.py 和 query_skills.py），完成切镜分帧与 VIDEO.md 骨架生成；中间层集成 10 大分类手册与安全评级护栏（SAFE/CAUTION 机制）；顶层通过 Remotion、Canvas、Manim、Three.js 等代码引擎与程序化音频算法实现无 API 成本的端到端成片渲染。

## 🔥 社区热议与出圈原因

该项目击中了 AI 视频创作者两大核心痛点：一是高昂的商业 API 生成成本，项目给出了基于代码动画和本地工具链的**零依赖自主出片 SOP**；二是难以反推优秀爆款视频提示词，它将参考片逆向拆解、故事板抽帧与中英双语 Prompt 反推标准化为开源协议级工程，且全面兼容豆包、千问等国内大模型，具备极强的开箱即用属性。

## 🎓 课程改造与本土化二创点子 (Remix Ideas)

1. 结合**通义千问（Qwen）或 DeepSeek** 搭建本地化视频分析 Agent，读取 reverse_video_probe.py 提取的三联关键帧，自动生成符合国内电商/短视频营销风格的分镜脚本与爆款文案。
2. 将提示词反推与拆片骨架对接到**飞书多维表格或微信小程序**，打造企业内部分析爆款竞品视频的自动化拆解工作流，一键导出分镜切片与复刻 Prompt。
3. 基于 Manim / Remotion 模块设计高校**计算机图形与科普自动化工作坊**，让学生输入 Markdown 课件，由大模型自动调用技能库编写代码生成 Vox 风格科普动画与对轨音频。

## 📚 课程适配建议

- **适合学员**：AI 视频创作者、多模态全栈工程师、自动化内容营销开发者以及高校多媒体计算课程师生

**核心学习收获**：

- 掌握基于 Python 与 ffmpeg 构建零依赖视频探针、分镜切片与故事板提取的工程方法
- 学会通过多模态大模型对参考视频进行镜头语言、转场和主体动作的标准化逆向反推（VIDEO.md 规范）
- 掌握结合纯代码渲染工具（如 Remotion、Manim）与大模型 Agent 实现免商用 API 的自动化成片闭环
- 理解面向大模型的 Agent Skill 分层设计模式与工具安全路由（SAFE/CAUTION）护栏机制
