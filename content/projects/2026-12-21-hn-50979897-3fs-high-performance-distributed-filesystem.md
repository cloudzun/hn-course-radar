---
title: "3FS: 面向大模型训练与推理的高性能分布式文件系统"
date: 2026-12-21T09:12:23+08:00
draft: false
description: "深度求索开源的 AI 原生分布式存储底座，基于 RDMA 与现代 SSD 突破千亿级 KVCache 与大规模 Checkpoint 瓶颈"
categories: ["项目案例", "系统与架构"]
tags: ["hacker-news", "C++", "Distributed Systems", "RDMA", "KVCache", "Erasure Coding", "AI Infra"]
collections: ["历史极客归档"]
params:
  capability_flags: []
  course_fit: 2
  archived_legacy: true
  item_id: "50979897"
  sources: ["Hacker News"]
  region: "global"
  hn_id: 50979897
  hn_url: "https://news.ycombinator.com/item?id=50979897"
  project_url: "https://github.com/deepseek-ai/3fs"
  github_repo: "https://github.com/deepseek-ai/3fs"
  hn_score: 249
  hn_comments: 52
  cool_factor: 5
  reproducibility: 3
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "3-5 天"
  tech_stack: ["C++", "RDMA", "Distributed Systems", "Erasure Coding"]
  source_type: "Hacker News"
  slug_id: "2026-12-21-hn-50979897-3fs-high-performance-distributed-filesystem"
---
> **一句话定位**：深度求索开源的 AI 原生分布式存储底座，基于 RDMA 与现代 SSD 突破千亿级 KVCache 与大规模 Checkpoint 瓶颈

| 维度 | 信息 |
|------|------|
| **发现来源** | `Hacker News` |
| **原项目地址** | [github.com](https://github.com/deepseek-ai/3fs) |
| **HN 讨论帖** | [HN #50979897](https://news.ycombinator.com/item?id=50979897) (249 分 · 💬 52 条) |
| **GitHub 仓库** | [deepseek-ai/3fs](https://github.com/deepseek-ai/3fs) (⭐ 11177) |
| **酷炫前瞻** | ⭐⭐⭐⭐⭐ (5/5) |
| **可复刻性** | ⭐⭐⭐ (3/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 3-5 天 |
| **核心技术栈** | `C++` · `RDMA` · `Distributed Systems` · `Erasure Coding` |

## ✨ 项目亮点

3FS (Fire-Flyer File System) 是 DeepSeek 开源的针对 AI 训练与超大规模推理场景设计的高性能分布式文件系统。它采用计算与存储分离架构，聚合数千块现代 SSD 和数百个存储节点的 RDMA 网络带宽，为大模型提供强一致性与高吞吐的存储服务。3FS 采用基于事务级键值存储（如 FoundationDB）的无状态元数据服务，利用 CRAQ（链式复制支持分摊查询）与纠删码（Erasure Coding）保证数据可靠性，并开创性地提供了针对 KVCache 绕过 FUSE 直接操作底层的 Chunk API 客户端，使得大模型推理可将海量 KVCache 卸载到 SSD 存储池中，彻底打破显存容量壁垒。

## 🛠️ 技术栈与实现拆解

核心采用 C++ 编写，深度利用 RDMA 网络加速与现代 NVMe SSD。系统架构分为无状态元数据层、数据块引擎（Chunk Engine）与多样化客户端层。元数据基于分布式事务数据库 FoundationDB 构建，实现了高性能且高度一致的目录树管理；数据一致性通过 CRAQ 算法及 Erasure Coding（纠删码）容灾方案保障。客户端侧提供传统 FUSE 挂载、用户态环形缓冲区 I/O（USRBIO）以及原生文件系统接口，特别为 LLM 推理定制了直接与 Chunk API 交互的轻量级 KVCache 专用客户端，规避了 POSIX 冗余开销。

## 🔥 社区热议与出圈原因

3FS 的开源揭秘了顶级 AI 机构支撑超大规模集群训练和推理的核心存储黑科技。在 Hacker News 讨论中，其生产环境单集群聚合读取吞吐突破 6.3 TiB/s（峰值 10.8 TiB/s）、支撑 100 PiB 规模 KVCache 并保持约 14.7 ms 中位数读取延迟的实测指标让业界极客深感震撼。它不仅解决了万卡集群并行 Checkpointing 与大规模数据集无需预取随机洗牌的痛点，更将以 SSD 取代高成本 DRAM 存放 KVCache 的系统设计落到了生产实处。

## 🔬 实验拓展与课程灵感 (Remix Ideas)

1. 极简核心复刻：使用 Go 或 Rust + SQLite/etcd 构建一个微型 CRAQ 强一致性对象切片服务原型，模拟客户端通过环形缓冲区并发读写分布式 Chunk，验证链式复制在节点扩容与故障注入下的读写一致性机制。
2. 前沿跨界进阶：将 3FS 的 Chunk KVCache 抽象与 vLLM 或 SGLang 等开源推理框架的 PagedAttention 机制对接，构建一套自动多级 Cache 驱逐策略，让本地 GPU 显存、主机内存与 3FS 分布式 NVMe 池形成三级连续 KVCache 分层架构。
3. 真实场景延伸：改造团队自研分布式训练平台的 Checkpoint 引擎，基于 3FS 的 USRBIO 用户态直写接口编写并行权重持久化工具，消除传统 NFS/POSIX 接口的文件系统锁争用，实现多机多卡训练秒级状态落盘与断点恢复。

## 📚 课程适配建议

- **适合学员**：AI Infra 工程师、分布式存储系统架构师、高性能计算（HPC）从业者及 C++ 系统级开发者

**核心学习收获**：

- 掌握计算存储分离架构下 AI 原生文件系统的核心设计准则与 I/O 路径优化
- 理解 CRAQ（Chain Replication with Apportioned Queries）一致性协议与纠删码在大规模存储中的实现逻辑
- 学习如何基于 FoundationDB 等强一致事务 KV 构建无状态分布式元数据服务
- 深入大语言模型超大容量 KVCache 离线卸载（Offloading）的存储系统级解决方案与性能调优
