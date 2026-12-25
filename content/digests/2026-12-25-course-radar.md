---
title: "AI 与课程项目雷达: 2026-12-25"
date: 2026-12-25T10:29:46+08:00
draft: false
description: "今日技术前沿在端侧智能、主动科研与系统级重构上迎来了极具想象力的范式跨越"
categories: ["每日雷达"]
tags: ["Rust", "Python", "Swift", "Gemma", "AI4S", "project-radar"]
---

**生成时间**: 2026-12-25 10:29:46 (UTC+8)  
**信息源覆盖**: GitHub 前沿高星 · Hacker News (Show HN) · Hugging Face Spaces & Papers · Lobste.rs · 量子位开源前沿  
**AI 编排**: Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW)

## 📝 今日看点

今日技术前沿在端侧智能、主动科研与系统级重构上迎来了极具想象力的范式跨越。端侧与交互层面，Skyfall 实现了纯本地运行的 macOS 桌面操作智能体，WebsiteBench 则开创了让 Agent 纯靠浏览器黑盒探索便能逆向全栈应用的全新基准；而在更高维的科学探索中，Fili 与 RSI4S-Bench 成功打通干湿实验闭环，确立了 AI4S 递归自我改进的新高度。底层系统更是被 Rust 强力重塑，RustingStrata 凭借纯 Rust 与异构卸载在消费级显卡上榨干超显存 MoE 推理潜力，BUSE 则将跨平台块设备驱动优雅拉入用户态，展现了极致的工程掌控力。

<!--more-->

## ⚡ 前沿智能体与人机交互新范式

### 1. [Skyfall: 基于 Gemma 与 Apple Core AI 的本地 macOS 操作 Agent](/projects/2026-12-25-gh-pyckamil-skyfall/)

**来源**: `GitHub` · **合集**: 「前沿 Agent 范式」 · **评分**: 酷炫 5/5 · 可复刻 4/5 · 教学 5/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-25-gh-pyckamil-skyfall/) · [项目主页 (github.com)](https://github.com/PycKamil/skyfall)

Skyfall 是一款常驻 macOS 菜单栏的 **Local-first 电脑操作 Agent**。用户通过语音或文本输入指令，Skyfall 在本地端侧读取屏幕上下文、拆解规划并提议下一步操作。其核心计算完全依托 Apple Neural Engine，不向云端发送屏幕帧、提示词或日志。系统支持在执行不可逆操作前主动向用户确认，并结合无障碍辅助树（Accessibility Tree）与视觉定位（Vision Grounding）实现精准的 UI 交互与点击控制。

**核心技术栈**：`Swift` · `Apple Core AI` · `Gemma`  
**实验拓展灵感**：极简核心复刻：提取 macOS 屏幕抓取与 CoreGraphics 模拟事件流，编写一个极简 Swift 命令行原型，将截屏送入本地轻量 VLM 进行坐标归一化预测并执行单步模拟点击。

---

### 2. [Fili与RSI4S-Bench：主动式科研智能体与自进化基准](/projects/2026-12-25-cn-ai4s-personal-agent-fili/)

**来源**: `量子位` · **合集**: 「前沿 Agent 范式」 · **评分**: 酷炫 5/5 · 可复刻 4/5 · 教学 5/5 · 挑战（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-25-cn-ai4s-personal-agent-fili/) · [项目主页 (qbitai.com)](https://www.qbitai.com/2026/12/519301.html) · [GitHub (38⭐)](https://github.com/PKU-YuanGroup/RSI4S)

由北京大学深圳研究生院袁粒团队与元空智能联合打造的科研智能体系统 Fili 及其评测基准 RSI4S-Bench。项目突破了传统问答型助手的被动形态，提出了具备**主动记忆唤醒与任务驱动**的 Personal Agent 范式。结合自研 E2Sci 基础设施，智能体不仅能自动监控文献、管理科研进度、在科学计算沙箱中调度 HPC 与专业科学软件，还能跨越物理壁垒调度实验台，打通'计算仿真-实验验证-数据回流'的干湿实验闭环。同时，开源的 RSI4S-Bench 包含 5 大科学领域的 48 个多轮研究环境，针对 L3-L5 自主等级首次系统化量化了科研智能体的**递归自我改进（RSI）**能力与自我代码重写边界。

**核心技术栈**：`Python` · `LLM` · `Agent` · `AI4S`  
**实验拓展灵感**：**极简核心复刻（2-4小时）**：抽离项目中最核心的'反馈-重写循环'，基于 Python 构建一个极简蛋白质逆折叠或分子特征优化的双 Agent 迭代沙箱。一个 Agent 编写并调整几何特征编码算法，另一个 Agent 执行评测并在残基恢复率（Residue Recovery）停滞时生成错误诊断，驱动主 Agent 动态修改自身 prompt 或调优脚本，跑通 3 轮自我递归进化的最小闭环原型。

---

### 3. [WebsiteBench：基于浏览器黑盒探索的全栈网站逆向重构评测基准](/projects/2026-12-25-gh-tiger-ai-lab-websitebench/)

**来源**: `HF Papers` · **合集**: 「前沿 Agent 范式」 · **评分**: 酷炫 4/5 · 可复刻 4/5 · 教学 4/5 · 挑战（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-25-gh-tiger-ai-lab-websitebench/) · [项目主页 (github.com)](https://github.com/TIGER-AI-Lab/WebsiteBench) · [社区 (199⭐)](https://huggingface.co/papers/2612.39766)

WebsiteBench 是一个衡量 AI Agent 逆向工程与复杂工程构建能力的权威基准。评测设定 AI 在零源码访问权限下，仅通过浏览器自主探索参考网站 16 个小时，并尝试复刻出外观与交互行为一致的离线全栈副本。基准包含 70 个真实全栈网站和 46,916 个覆盖页面响应、视觉保真度、多步动态交互及重启状态持久化的隐藏测试用例。评测揭示了当前前沿模型（如总体通过率最高仅 26.1%）在未充分探索、观测行为无法实现以及过早停止等核心失常模式，为长程自主代理的研究指明了关键瓶颈。

**核心技术栈**：`Python` · `Browser Automation` · `LLM`  
**实验拓展灵感**：**极简核心复刻（2-4小时）**：提取其测试范式，基于 Playwright 和轻量 LLM 搭建一个'单页面逆向代理'原型。给定一个开源 TodoMVC 或 HackerNews 静态页，Agent 仅通过抓取 DOM 结构与多步截图，尝试独立编写一个完全同构的前端页面并自动比对视觉相似度。

---

## 🛠️ 硬核工程、底层架构与极客工具

### 4. [RustingStrata：纯 Rust 异构 MoE 大模型推理引擎](/projects/2026-12-25-hn-50991550-getting-started-with-open-models/)

**来源**: `Hacker News` · **合集**: 「硬核系统与编译器」 · **评分**: 酷炫 4/5 · 可复刻 5/5 · 教学 5/5 · 挑战（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-25-hn-50991550-getting-started-with-open-models/) · [项目主页 (gist.github.com)](https://gist.github.com/abalashov/8d0dcc9f036381b235c0e229541b78c0) · [HN (732⭐/100💬)](https://news.ycombinator.com/item?id=50991550) · [GitHub (1244⭐)](https://github.com/RustingStudio/RustingStrata)

RustingStrata 是一个纯 Rust 实现的高性能 GGUF 格式推理引擎，专门针对显存无法完全装下 MoE（混合专家）模型的消费级硬件环境进行极致优化。它彻底摆脱了传统 llama.cpp 的 C++ 与 ggml 依赖体系，无需复杂的本地 C++ 编译，原生支持 CUDA 与 Vulkan 后端。通过将未命中显存的专家网络与 GPU 计算实现 CPU 异步管线并行，结合投机采样（MTP drafts）与并行批处理机制，在普通 12GB RTX 3060 显卡上运行 35B 级别 MoE 模型时，解码速度与预填速度均显著超越 llama.cpp，并内置兼容 OpenAI 和 Anthropic 规范的高并发 API 服务与聊天页面。

**核心技术栈**：`Rust` · `CUDA` · `Vulkan` · `GGUF`  
**实验拓展灵感**：极简核心复刻：抽离 GGUF 二进制解析器与极简双专家 MoE 路由调度层，在 2-4 小时内编写一个纯 Rust CLI 原型，实现前两层在 GPU（通过 Vulkan/wgpu）与剩余层在 CPU（通过 Rayon 多线程）的并行流水线跑通最小矩阵前向。

---

### 5. [BUSE：跨平台用户态块设备框架](/projects/2026-12-25-hn-51037202-buse-block-devices-in-userspace/)

**来源**: `Hacker News` · **合集**: 「硬核系统与编译器」 · **评分**: 酷炫 4/5 · 可复刻 4/5 · 教学 5/5 · 进阶（1-2 天）  
**链接**: [完整拆解 →](/projects/2026-12-25-hn-51037202-buse-block-devices-in-userspace/) · [项目主页 (github.com)](https://github.com/guilt/buse) · [HN (73⭐/35💬)](https://news.ycombinator.com/item?id=51037202)

buse 是一个用 Rust 编写的高性能跨平台用户态块设备框架，被誉为**块设备界的 FUSE**。它允许开发者将内存、常规稀疏文件、镜像格式（VHD、VHDX、qcow2、VMDK）、RAID 阵列以及加密卷无缝映射为操作系统原生的实体块设备（如 Linux 的 /dev/ublkbN、macOS 的 /dev/diskN、Windows 的 PhysicalDriveN），或者通过 NBD 和 iSCSI 对外提供网络存储服务。项目通过高度可组合的 BlockDevice Trait 抽象出统一的字节源、格式解析、加密变换与分区管理层，极大降低了操作系统存储子系统的开发与实验门槛。

**核心技术栈**：`Rust` · `Linux ublk` · `Virtual Disk API`  
**实验拓展灵感**：极简核心复刻：提取内存后端（mem:）与 NBD 导出逻辑，用 Rust 编写一个 100 行左右的最小用户态 RAM 块设备服务器，使用系统标准 nbd-client 挂载并使用 mkfs 格式化测试，掌握块设备读写对齐与网络协议握手。

---

## ⚡ 更多潜力项目速览

- **Show HN: I rebuilt 5.3 km of the Berlin Wall in 3D, with its 1984 graffiti**（`Hacker News`）— Rebuilding 5.3 km of the Berlin Wall in 3D with 1984 historical graffiti and archive data.（教学 4/5 · 可复刻 3/5）· [mackgrenfell.com](https://mackgrenfell.com/berlin-wall) · [HN](https://news.ycombinator.com/item?id=51035998)
- **Show HN: Say Sans – see how English sounds**（`Hacker News`）— A clever custom font that visually illustrates English pronunciation directly inside the text.（教学 3/5 · 可复刻 4/5）· [adam.am](https://adam.am/saysans/) · [HN](https://news.ycombinator.com/item?id=51028540)
- **Poij3012/Myspace (Hugging Face gradio)**（`HF Spaces`）— Gradio space for running uncensored Qwen-Image generation and editing.（教学 2/5 · 可复刻 3/5）· [huggingface.co](https://huggingface.co/spaces/Poij3012/Myspace)
- **Concentrated Gradients Amplify Forgetting: Dominant-direction Projection for Continual Multimodal Learning (AMAP-ML/DiGPro)**（`HF Papers`）— Investigating concentrated gradients and dominant-direction projection to mitigate catastrophic forgetting in MLLMs.（教学 4/5 · 可复刻 3/5）· [github.com](https://github.com/AMAP-ML/DiGPro)
- **EmbodiGrade: Benchmarking Embodied Generalization from Lab Skills to Real-World Works (meituan-longcat/EmbodiGrade)**（`HF Papers`）— Benchmarking embodied generalization from laboratory skills to real-world tasks.（教学 4/5 · 可复刻 3/5）· [github.com](https://github.com/meituan-longcat/EmbodiGrade)
- **See2Work: Benchmarking Working Agents in Realistic Visual Workspaces (CostaliyA/See2Work)**（`HF Papers`）— Benchmarking working agents handling multi-stage tasks in realistic visual workspaces.（教学 4/5 · 可复刻 3/5）· [github.com](https://github.com/CostaliyA/See2Work)
- **Did Your LLM Really Forget? Measuring Factual Recall During LLM Post-Training (tdemin16/Measuring-Factual-Knowledge-Forgetting)**（`HF Papers`）— Measuring factual recall retention during LLM post-training and long reasoning trajectories.（教学 4/5 · 可复刻 4/5）· [github.com](https://github.com/tdemin16/Measuring-Factual-Knowledge-Forgetting)

---

## 📊 本期采集与成本统计

| 指标 | 数值 |
|------|------|
| 多源有效候选（去重后） | 13 项 |
| 识别为具体项目 | 12 项 |
| 深度拆解入库 | 5 项 |
| 采集通道概况 | HN:12 · GitHub:14 · HF Spaces:5 · HF Papers:5 · Lobste.rs:5 · 量子位:3 |
| 驱动模型 | Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW) |
| Gemini Token 与成本 | 总计 24,596 tokens (输入 17150 / 输出 7446 / 思考 0) · 预估 $0.0357 |

*本报告由 HuaQloud AI 与课程项目雷达自动跨源扫描、拆解并生成 (Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash, thinking=LOW))*
