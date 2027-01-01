---
title: "关于本项目雷达与主理人"
date: 2026-12-17T09:00:00+08:00
lastmod: 2027-01-01T10:35:00+08:00
draft: false
---

## 🎯 站点定位

**HuaQloud AI 与课程项目雷达（`radar.huaqloud.com`）** 是一个面向课程研发与企业 AI 实战的自动化案例雷达站。它每天从 Hacker News（重点追踪 `Show HN`、开源工具与创意交互项目）及 GitHub 筛选结构清晰、可复刻性强、适合拆解进企业课程实验或本土化二创的前沿案例。

---

## 👨‍🏫 主理人与讲师简介

**程尊华 (Abraham Cheng) · CloudZun** — 企业级 AI 与云原生实战讲师 · 独立课程研发  
原微软（中国）解决方案技术专家（TSP） · 前埃森哲技术经理

- **一线积淀**：2000 年投身企业级 IT 技术与培训一线，累计实战授课 **10,000+ 小时**，服务超过 **14,000 名**技术骨干与管理者，覆盖银行、证券、保险、通信运营商、能源与大型制造等行业。
- **权威认证**：20+ 年 Microsoft Certified Trainer（MCT）、6 年中国区 MCT Regional Lead、6 年 Microsoft MVP；持 CKA、AZ-305、DP-600/700、GH-300 等认证；参与工信部教育与考试中心《FDE 解决方案工程师（高级）》《人工智能工程师（高级）》课程编写与授课。
- **为什么维护本站**：好课程离不开鲜活的一线工程案例。本站每天沉淀的开源范式、Agent/MCP 工具与交互沙盘，都会反哺到 **FDE 前沿部署工程师、AI Coding、云原生与企业办公 AI** 四大课程线的实验设计中。

### 更多课程与合作联系

- **讲师官网 & 45 门完整课程目录**：[程尊华 (Abraham Cheng) · HuaQloud 官网](https://www.huaqloud.com) ｜ 同步主站：[程尊华 (Abraham Cheng) · CloudZun 主站](https://www.cloudzun.com)
- **微信**：`flagzun`（欢迎交流企业内训、课程共建或案例线索）
- **邮箱**：[info@cloudzun.com](mailto:info@cloudzun.com) ｜ 常驻上海，面向全国交付

---

## ⚙️ 两阶段 AI 驱动采集流水线

1. **多源雷达采集**：结合 Algolia HN Search API（`show_hn` 时间窗检索）与 HN 官方 `showstories` / `topstories` 接口，并基于本地历史索引去重。
2. **上下文富化**：同步抓取项目官网元信息、**HN 原帖说明与高赞评论**以及 **GitHub 仓库元数据与 README**，避免交互式 Web/Canvas Demo 缺失上下文。
3. **Stage 1 — 批量初筛打分**：从 **可复刻性 (`reproducibility`, 1–5)** 与 **课程教学价值 (`teaching_value`, 1–5)** 双维度评估。
4. **Stage 2 — 深度课程案例卡**：为高分项目生成技术栈拆解、出圈原因、**本土化改造点子（Remix Ideas）** 与课时建议。

## 📦 结构化数据接口

所有入选项目的结构化数据同步维护于仓库 `data/projects.json`，并在构建后开放只读接口：

- `/api/projects.json`（与 `data/projects.json` 保持同步）
