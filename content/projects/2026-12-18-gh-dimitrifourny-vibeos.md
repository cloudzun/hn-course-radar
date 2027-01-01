---
title: "vibeOS：由大模型协同从零构建的纯 Rust ARM64 极简桌面操作系统"
date: 2026-12-18T08:22:48+08:00
draft: false
description: "零第三方依赖、739 KiB 内核，由多 LLM 协作从零写成的 ARM64 图形化操作系统"
categories: ["项目案例", "系统与架构"]
tags: ["GitHub", "Rust", "OS Kernel", "ARM64", "QEMU", "Agentic Workflow", "Zero Dependencies"]
collections: ["历史极客归档"]
params:
  capability_flags: []
  course_fit: 2
  archived_legacy: true
  item_id: "gh:DimitriFourny/vibeOS"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/DimitriFourny/vibeOS"
  github_repo: "https://github.com/DimitriFourny/vibeOS"
  cool_factor: 5
  reproducibility: 4
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "2-4 天"
  tech_stack: ["Rust", "ARM64", "OS Kernel"]
  source_type: "GitHub"
  slug_id: "2026-12-18-gh-dimitrifourny-vibeos"
---
> **一句话定位**：零第三方依赖、739 KiB 内核，由多 LLM 协作从零写成的 ARM64 图形化操作系统

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/DimitriFourny/vibeOS) |
| **GitHub 仓库** | [DimitriFourny/vibeOS](https://github.com/DimitriFourny/vibeOS) (⭐ 1058) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 2-4 天 |
| **核心技术栈** | `Rust` · `ARM64` · `OS Kernel` |

## ✨ 项目亮点

vibeOS 是一项极具探索性的操作系统实验，由人类担任产品架构总监并由多个 LLM 协同自动编码生成。整个系统运行在 ARM64 架构上（通过 QEMU virt 机器启动），从内核、驱动、密码学库、网络栈到桌面合成器与 42 个用户态程序均用纯 Rust 实现，仅依赖 core 和 alloc，没有任何第三方 crates。其内核体积仅 739 KiB，桌面空载内存消耗仅 11 MiB，内核入口到渲染首帧仅需 10 毫秒，完整实现了抢占式 SMP 调度器、写时复制文件系统、纯自研网络栈（支持 TLS 1.3 与 SSH-2 服务端）及现代化窗口桌面。

## 🛠️ 技术栈与实现拆解

项目技术栈由纯 **Rust**（core / alloc）构成，目标硬件为 **ARM64**（QEMU virt 虚拟环境）。系统采用单体内核架构，设计了基于句柄（Handle）的受控对象模型；内核层包含抢占式 SMP 多核调度器（支持工作窃取与 tickless 模式）、伙伴内存分配器（Buddy Allocator）结合每 CPU Slab 缓存、虚拟内存 W^X 保护；外设驱动通过 Device Tree 解析，支持 PL011 串口、GICv2/v3 中断控制器、ARM 通用定时器及全套 VirtIO 设备（GPU、Input、Block、Net、RNG）；网络与安全层完全由大模型白盒实现，包含完整的纯 Rust 密码学套件、IPv4 协议栈、TLS 1.3 协议和 SSH-2 守护进程；用户态包含基于共享内存的低延迟桌面窗口合成器。

## 🔥 社区热议与出圈原因

本项目引爆极客圈的核心在于：它首次证明了 LLM 智能体团队具备端到端完成**工业级硬核系统工程**的能力。不仅代码量高达约 25.9 万行 Rust 代码，而且达到了真正的生产级架构严谨度（无轮询空转、Tickless 调度、常量时间密码学算法、断电容错 COW 文件系统），且保持零外部依赖与极致轻量（739 KiB 内核、10ms 启动进桌面），向世界展示了由人类负责架构决策、模型负责实施验证的全新软件工程协作范式。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. **极简内核复刻（Minimal Bootable Kernel）**：抽离 vibeOS 的核心引导与串口驱动部分，构建一个 3 小时快速实验：在 QEMU ARM64 环境下用纯 Rust core 编写最简引导骨架，初始化串口输出 Hello World，并用 LLM 自动化生成简单的单任务上下文切换机制。
2. **智能体内核演进循环（Autonomous Kernel Debugger）**：借助 MCP 协议将 QEMU 的 GDB 接口与虚拟终端暴露给 LLM，设计一个能够自动读取内核崩溃转储（Panic Dump）、分析寄存器状态、修改 Rust 内核代码并自动重编重启回归验证的闭环自愈系统。
3. **嵌入式边缘沙盒运行时（Lightweight Edge MicroVM）**：将该系统的零依赖内核与自研 TCP/TLS 栈裁剪为微型安全微虚拟机（MicroVM），用于在 ARM64 边缘服务器或树莓派设备上作为单功能极速无休眠轻量微服务底座。

## 📚 课程适配建议

- **适合学员**：操作系统开发者、硬核 Rust 工程师、系统架构师以及对 Agent 辅助全自动系统工程感兴趣的高阶极客

**核心学习收获**：

- 掌握 ARM64 架构下纯 Rust 无标准库（no_std）操作系统的启动流程与寄存器初始化
- 深入理解抢占式 SMP 调度、伙伴分配器与每 CPU 缓存的高性能内存管理架构
- 领略纯手写白盒实现网络栈（TCP/IP、TLS 1.3）与驱动层（VirtIO）的设计哲学
- 学习如何构建高严谨度的人机协作开发流程，让 LLM 胜任底层系统级复杂代码构建
