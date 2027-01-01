---
title: "Adapty Paywall Expert：基于硬核脚本计算与规则门禁的付费墙定价决策 Skill"
date: 2027-01-01T12:35:39+08:00
draft: false
description: "为 Claude Code 打造的订阅付费墙决策 Skill，以确定性数学脚本驱动上线、暂停或回滚判断。"
categories: ["项目案例", "AI Coding与Skill工程"]
tags: ["GitHub", "Claude Code", "AI Skills", "Pricing Strategy", "Python", "Prompt Engineering"]
collections: ["AI Coding 工程实战"]
params:
  item_id: "gh:adaptyteam/paywall-expert"
  sources: ["GitHub"]
  region: "global"
  project_url: "https://github.com/adaptyteam/paywall-expert"
  github_repo: "https://github.com/adaptyteam/paywall-expert"
  course_fit: 5
  cool_factor: 4
  reproducibility: 5
  teaching_value: 5
  course_anchor: "AI Coding 阶段二 SPEC + 质量门禁"
  capability_flags: ["skill"]
  og_image: ""
  archived_legacy: false
  difficulty: "进阶"
  estimated_hours: "2-4 小时"
  tech_stack: ["Python", "Claude Code", "AI Skills"]
  source_type: "GitHub"
  slug_id: "2027-01-01-gh-adaptyteam-paywall-expert"
---
> **一句话定位**：为 Claude Code 打造的订阅付费墙决策 Skill，以确定性数学脚本驱动上线、暂停或回滚判断。

| 维度 | 信息 |
|------|------|
| **发现来源** | `GitHub` |
| **原项目地址** | [github.com](https://github.com/adaptyteam/paywall-expert) |
| **GitHub 仓库** | [adaptyteam/paywall-expert](https://github.com/adaptyteam/paywall-expert) (⭐ 1286) |
| **课程契合** | ⭐⭐⭐⭐⭐ (5/5) |
| **创意前瞻** | ⭐⭐⭐⭐ (4/5) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 2-4 小时 |
| **核心技术栈** | `Python` · `Claude Code` · `AI Skills` |

## 🎯 适配课程与模块锚点

- **建议入课位置**：**AI Coding 阶段二 SPEC + 质量门禁**
- **适合学员**：独立开发者、出海 SaaS/移动应用产品经理、AI Coding 智能体交付工程师

## ✨ 项目概览与核心技术

Adapty Paywall Expert 是面向订阅类软件的 Claude Code 智能体 Skill 工具，专门用于付费墙与定价方案的科学决策（上线 Ship、观望 Hold 或回滚 Roll back）。该项目核心亮点在于杜绝大语言模型幻觉算账，将每用户净收入、显著性检验及样本量测算完全剥离至确定性 Python 脚本执行，并通过分级证据链与自定义规则文件指导 A/B 测试、过审风险排查与转化漏斗优化。

项目基于纯原生 Python 3.8+ 架构（无第三方依赖），核心计算由 scripts/pw.py 完成；通过 Claude Code Skill / 插件机制与命令行工具打通，集成轻量化 Markdown 规则配置（~/.paywall-expert/rules.md）与历史决策日志存储。

## 🧪 可复用 Skill / MCP 与实验设计

本实验可直接封装为 **Paywall Pricing Decision Skill**。输入资料包含 A/B 组曝光用户数、购买转化数及单价（或支付截图）。关键步骤：1. 编写标准化 prompt 触发 Claude Code skill 映射；2. 调度 Python 核心脚本执行扣除应用商店扣点（15%）后的净收益统计检验；3. 根据显著性水平与保本阈值输出明确的 Ship/Hold/Rollback 建议。验收标准为模型严格调用独立脚本完成验算，禁止纯文字脑补收入差，在置信区间包含 0 时必须给出 HOLD 决策；离线 Plan B 可直接本地终端运行 `python scripts/pw.py` 配合离线 mock 数据完成决策模拟。

## ⚡ 周末 CF + Vibe Coding 复刻路径

通过 **Cloudflare Workers + D1 + Modern Web** 构建本土化的订阅变现决策看板。利用 Workers 运行基于 WebAssembly 或移植自 Python 的确定性计算引擎，D1 数据库替代本地 rules.md 与历史 log 记录各渠道投放实验。前端配合现代响应式 UI，通过 Vibe Coding 一键生成移动端内购价格模拟沙盒与过审合规自检清单。

## 🛡️ 门槛与企业安全红线

运行前置条件为 Python 3.8+ 运行环境及 Claude Code 命令行客户端。红线约束：涉及真实用户消费和漏斗指标时，必须执行 **DLP/PII 脱敏**，禁止将真实用户 UID、财务账单流水明细输入公共大模型；严格执行 **HITL（人工确认门禁）**，定价上线与回滚属于高危动作，Skill 输出仅作为决策辅助；治理分级建议归为 80% 自动化计算、15% 专家策略校验与 5% 高危调价审批。

## 📚 拓展灵感与学习收获

**延伸选题**：

1. 本土化应用商店适配器：引入微信小程序与国内 Android 渠道扣点率与开票成本参数模型。
2. 付费墙视觉合规审查器：结合多模态模型批量审计付费页面截图，识别误导扣费与违规文案风险。
3. 实时投放 ROI 联动熔断助手：打通广告消耗 API，当 A/B 测试变现不及预期自动触发报警与流量回滚。

**核心学习收获**：

- 掌握将确定性数学脚本与大模型 Skill 架构解耦调用的工程范式
- 学会设计防幻觉的量化决策门禁（以每用户净收益胜出而非单一转化率）
- 理解如何通过 rules.md 规范领域专家系统与自定义业务准则
