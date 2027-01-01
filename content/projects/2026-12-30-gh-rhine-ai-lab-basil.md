---
title: "Basil-1B：超低算力从零训练的推理扩散语言模型"
date: 2026-12-30T10:39:17+08:00
draft: false
description: "用单节点千卡时与循环 DiT 架构，训练出千 token/s 的 1B 推理级扩散语言模型"
categories: ["项目案例", "AI与Agent"]
tags: ["HF Papers", "Diffusion-LM", "PyTorch", "Triton", "DeepLearning", "Model-Architecture", "Inference-Engine", "Python"]
collections: ["历史极客归档"]
params:
  capability_flags: []
  course_fit: 2
  archived_legacy: true
  item_id: "gh:Rhine-AI-Lab/basil"
  sources: ["HF Papers"]
  region: "global"
  project_url: "https://github.com/Rhine-AI-Lab/basil"
  github_repo: "https://github.com/Rhine-AI-Lab/basil"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["Python", "PyTorch", "Diffusion LM", "Reasoning"]
  source_type: "HF Papers"
  slug_id: "2026-12-30-gh-rhine-ai-lab-basil"
---
> **一句话定位**：用单节点千卡时与循环 DiT 架构，训练出千 token/s 的 1B 推理级扩散语言模型

| 维度 | 信息 |
|------|------|
| **发现来源** | `HF Papers` |
| **原项目地址** | [github.com](https://github.com/Rhine-AI-Lab/basil) |
| **社区讨论** | [查看讨论](https://huggingface.co/papers/2612.37545) (18 分 · 💬 5 条) |
| **GitHub 仓库** | [Rhine-AI-Lab/basil](https://github.com/Rhine-AI-Lab/basil) (⭐ 55) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `Python` · `PyTorch` · `Diffusion LM` · `Reasoning` |

## ✨ 项目亮点

Basil-1B 是 Rhine AI Lab 开源的 10 亿参数**块级扩散语言模型（Block Diffusion LM）**，专门攻坚数学推理、代码和科学计算任务。它打破了扩散模型难以做离散文本推理以及需要海量算力的神话，在单节点约 1,900 H200 GPU 小时（约 1.9×10²¹ FLOPs）与 89B tokens 算力下从零训练完成。Basil 引入**循环深度架构（Looped Depth）**与**自条件去噪（Self-Conditioning）**，并结合强化学习（GDSD）与时间自蒸馏（TSD），在 GSM8K、MATH-500、MBPP 等评测上匹敌大其数倍的自回归与扩散模型，FP8 单卡推理吞吐突破 1,400 tok/s。

## 🛠️ 技术栈与实现拆解

模型架构核心为 **Block Diffusion Transformer (DiT)**，将文本按每块 32 tokens 分割并运行均匀状态扩散过程；物理层仅包含 14 个 DiT 层，但中间层采用 4× 循环复用机制，使前向计算等效达 29 层深度。系统工程层基于 **PyTorch** 与 **Triton** 构建专用推理引擎，结合 **CUDA Graphs**、FP8 量化与自投机解码（Self-Speculative Decoding），每次前向过程可并发提交多个 token。后训练阶段则整合了基于领域专家合并（Model Merging）的防崩溃缩放策略与 GDSD 强化学习流程。

## 🔥 社区热议与出圈原因

该项目在 LLM 领域掀起了两大关键讨论：第一，证明了**离散扩散语言模型在严苛的数学和代码推理领域具备匹敌甚至超越自回归模型（如 Gemma-3-1B）的潜力**；第二，**极致的算力效率**，相比 LLaDA-8B 等同类工作节省了 55 到 185 倍算力，把大模型端到端训练与推理引擎全套开源配方下放到学术界与单机开发者手中。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 抽取 Basil 的 Triton 自投机解码内核与 Block-Diffusion 调度逻辑，构建一个 100M 参数的微型玩具级循环 DiT，在 2-4 小时内于单张消费级显卡跑通算术表达式去噪推理解析器。
2. 将 Basil-1B 推理引擎与 Local Agent 框架对接，利用其块级并行去噪特性，在代码补全或 JSON 结构化抽取场景中探索多 token 并行发射的极致低延迟 Agent 工具调用。
3. 将该项目的循环层深度复用（Looped Depth）与时间自蒸馏（TSD）训练策略迁移至边缘端小模型微调管线，验证在受限硬件算力下对私有代码语料的低成本高效强化。

## 📚 课程适配建议

- **适合学员**：大模型底层系统架构师、扩散模型算法研究员、高性能推理引擎工程师与高性能计算极客

**核心学习收获**：

- 理解块级扩散语言模型（Block Diffusion LM）的去噪数学原理与自条件机制
- 掌握循环 DiT 架构设计，学会如何在有限参数量下通过层复用获得更深的前向表达能力
- 掌握基于 Triton 和 CUDA Graphs 的非自回归/半自回归高速推理优化技术
