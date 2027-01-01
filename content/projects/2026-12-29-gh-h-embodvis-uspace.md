---
title: "Uspace：统一流式空间推理与三维重建的原生多模态大模型"
date: 2026-12-29T12:12:04+08:00
draft: false
description: "首个无需外挂几何模块、在单次因果前向传播中同时输出稠密深度、位姿估计与空间问答的原生流式 MLLM"
categories: ["项目案例", "AI与Agent"]
tags: ["HF Papers", "MLLM", "3D Reconstruction", "Spatial Reasoning", "Embodied AI", "Streaming Video", "PyTorch", "Python"]
collections: ["历史极客归档"]
params:
  capability_flags: []
  course_fit: 2
  archived_legacy: true
  item_id: "gh:H-EmbodVis/Uspace"
  sources: ["HF Papers"]
  region: "global"
  project_url: "https://github.com/H-EmbodVis/Uspace"
  github_repo: "https://github.com/H-EmbodVis/Uspace"
  cool_factor: 5
  reproducibility: 3
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["Python", "PyTorch", "MLLM", "3D Reconstruction"]
  source_type: "HF Papers"
  slug_id: "2026-12-29-gh-h-embodvis-uspace"
---
> **一句话定位**：首个无需外挂几何模块、在单次因果前向传播中同时输出稠密深度、位姿估计与空间问答的原生流式 MLLM

| 维度 | 信息 |
|------|------|
| **发现来源** | `HF Papers` |
| **原项目地址** | [github.com](https://github.com/H-EmbodVis/Uspace) |
| **社区讨论** | [查看讨论](https://huggingface.co/papers/2612.41456) (87 分 · 💬 3 条) |
| **GitHub 仓库** | [H-EmbodVis/Uspace](https://github.com/H-EmbodVis/Uspace) (⭐ 73) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐ (3/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `Python` · `PyTorch` · `MLLM` · `3D Reconstruction` |

## ✨ 项目亮点

Uspace 是由小米与华中科技大学联合提出的原生多模态大模型，彻底打破了传统方法中“3D 重建模型只懂几何不会推理，MLLM 擅长推理却缺乏精确 3D 几何表征”的割裂现状。模型在流式处理视频帧的过程中，直接从 LLM 隐藏状态中挂接预测头解码每帧的稠密深度与相机位姿，并根据累积几何状态判断触发时机进行空间问答。核心机制引入了轻量级 StreamLink 模块，在视觉 Token 进入语言模型前建立早期时序跨帧关联，并通过几何监督与空间指令多任务联合训练，实现了几何重建与高级空间推理的相互促进。

## 🛠️ 技术栈与实现拆解

模型整体架构以 Qwen3.5-4B / 9B 为基底语言模型，保留原生 2D ViT 视觉编码器，并在其后接入轻量级 **StreamLink** 模块建立因果时序帧间关联。网络仅需单次因果前向传递（Single Causal Pass），便能从中间层隐状态（Hidden States）通过专用回归头直接解码单帧稠密深度图（Dense Depth）与相机六自由度位姿（Camera Pose），同时在同一隐空间中生成语言 Token 完成流式问答。训练阶段采用单阶段联合优化方案，混合了涵盖 36 个数据集的几何真值监督与空间问答指令微调数据。核心技术栈基于 Python、PyTorch、Hugging Face Transformers 及三维视觉几何处理工具链。

## 🔥 社区热议与出圈原因

过去具身智能与空间计算往往依赖外挂独立的 SLAM/3D 视觉管线或复杂点云编码器，系统延迟高且表征不统一。Uspace 证明了通用自回归 MLLM 能够依靠内部表征直接胜任在线三维重建，真正实现了**几何重建即推理隐状态**的极简范式，为具身智能（Embodied AI）提供了极具想象力的单模型流式世界模型雏形，引发了学术界与开源社区在空间智能层面的高度关注。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. **极简单帧深度隐状态探针微调**：抽取预训练视觉语言模型的中间隐藏层，冻结骨干网络，挂载轻量级卷积/MLP 深度预测头，在包含 RGB-D 的小规模室内数据集上快速验证 MLLM 隐藏状态中几何深度信息的可解耦性，构建 2-4 小时可完成的几何表征探索实验。
2. **结合 WebGPU 的浏览器端在线点云与流式交互 Agent**：将 Uspace 的轻量版或蒸馏后预测头导出为 ONNX/WebGPU 运行时，通过浏览器调用摄像头视频流进行实时在线因果推理，在前端借助 Three.js 动态投影生成 3D 点云，并接入轻量对话 Agent 实现“边看边建图边讲解”的低延迟全本地交互系统。
3. **面向具身移动机器人的端到端探索与避障导航内核**：将 Uspace 部署在机器人或边缘计算盒子（如 Jetson），直接利用其在线流式重建输出的相机轨迹与局部稠密深度构建局部占据栅格地图，同时结合其空间推理能力解析人类导航指令（如“走到红色沙发左侧的安全通道”），替代传统臃肿的 SLAM + 离线 VLM 级联方案。

## 📚 课程适配建议

- **适合学员**：具身智能算法工程师、多模态大模型研究员、三维视觉与 SLAM 开发者、空间计算与机器人研发人员

**核心学习收获**：

- 理解如何通过 StreamLink 在因果视频流输入阶段建立轻量跨帧时序关联
- 掌握从通用 MLLM 的 Hidden States 直接挂载几何头解码深度和位姿的单阶段网络设计
- 掌握结合几何监督损失与自回归语言损失的多任务联合训练与对齐范式
- 了解流式空间推理与在线 3D 重建在具身智能感知系统中的端到端集成策略
