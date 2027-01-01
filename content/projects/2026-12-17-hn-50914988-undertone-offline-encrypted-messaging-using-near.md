---
title: "Undertone：基于近超声波的纯前端离线加密通信工具"
date: 2026-12-17T09:33:33+08:00
draft: false
description: "无需Wi-Fi、蓝牙或安装App，直接利用浏览器麦克风与扬声器进行近超声波加密通信"
categories: ["项目案例", "Edge全栈微产品"]
tags: ["hacker-news", "show-hn", "web audio api", "ultrasound", "offline-first", "cryptography", "p2p", "HTML"]
collections: ["Edge 全栈微产品"]
params:
  capability_flags: []
  course_fit: 5
  archived_legacy: false
  hn_id: 50914988
  hn_url: "https://news.ycombinator.com/item?id=50914988"
  project_url: "https://sparkyniner.github.io/undertone/"
  github_repo: "https://github.com/sparkyniner/undertone"
  hn_score: 120
  hn_comments: 29
  reproducibility: 5
  teaching_value: 5
  difficulty: "挑战"
  estimated_hours: "1-2 天"
  tech_stack: ["HTML", "JavaScript", "Web Audio API"]
  source_type: "Show HN (Algolia)"
  slug_id: "2026-12-17-hn-50914988-undertone-offline-encrypted-messaging-using-near"
---
> **一句话定位**：无需Wi-Fi、蓝牙或安装App，直接利用浏览器麦克风与扬声器进行近超声波加密通信

| 维度 | 信息 |
|------|------|
| **原项目地址** | [sparkyniner.github.io](https://sparkyniner.github.io/undertone/) |
| **HN 讨论帖** | [HN #50914988](https://news.ycombinator.com/item?id=50914988) (120 分 · 💬 29 条) |
| **GitHub 仓库** | [sparkyniner/undertone](https://github.com/sparkyniner/undertone) (⭐ 28) |
| **可复刻性** | ⭐⭐⭐⭐⭐ (5/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 挑战 · 预计 1-2 天 |
| **核心技术栈** | `HTML` · `JavaScript` · `Web Audio API` |

## ✨ 项目亮点

Undertone 是一个纯浏览器端运行的离线点对点通信 Web 应用。它利用 Web Audio API 将加密后的文本数据调制为近超声波（Near-ultrasonic）或可听音调，通过扬声器向空中发射，并由附近设备的麦克风采集解调。页面加载完成后，用户可完全断开 Wi-Fi、蜂窝网络及蓝牙，在室外最长可达 20 米距离内完成设备配对、密钥交换和短文本传递。系统还支持第三方无感中继转发（Relay）以及公开广播流（Local feed），展示了极具极客精神的空口（Air-gap）音频传输实验。

## 🛠️ 技术栈与实现拆解

项目为无后端依赖的静态 Web 架构。前端主要基于原生 **HTML** 与 **JavaScript**，底层音频处理依赖 **Web Audio API** 与 **AudioWorklet**（结合 ggwave 等频移键控 FSK/Chirp 调制解调算法），实现近超声波频段（通常在 16kHz~20kHz 边缘）的波形合成与频谱 FFT 解析；安全层采用基于 Web Cryptography API 的端到端加密体系，确保中继设备无法窃听明文；网络层则以纯音频信道为物理介质，设计了带超时重传和确认机制（ACK）的轻量分包传输协议。

## 🔥 社区热议与出圈原因

项目在 Hacker News 引起热烈讨论，主要在于其高度的极客感与低门槛：**无需任何扩展硬件或原生应用安装，纯网页即可实现物理级离线隔空传字**。它以极富直觉的方式复现了类似 90 年代拨号 Modem 的声学通信原理，并且支持第三方盲中继。社区不仅惊叹于普通手机麦克风与扬声器的声学潜力，也引发了关于无线物理层教学、应急断网通讯以及人耳高频噪声敏感度等维度的广泛探讨。

## 🎓 课程改造与本土化二创点子 (Remix Ideas)

1. **考场或会议室离线静默签到系统**：改造成国内政企会议或机密考场的声波无感点名，主讲端定期发射近超声波令牌，考生手机浏览器离线采集并生成加密核验码，防止传统网络或蓝牙作弊。
2. **应急救援与地下防空场景短报文**：针对国内地铁隧道、地下车库或野外地震断网环境，改造成支持中继转发的离线声波短报文 SOS 广播机，实现无网环境下的自组织声学 Mesh 网络。
3. **高保密物理隔离（Air-gap）文件传递助手**：结合国内金融或军工内网隔离场景，用于在两台物理断网的涉密电脑之间传输小体积一次性密码（OTP）或公钥指纹，免除 U 盘摆渡的木马感染风险。

## 📚 课程适配建议

- **适合学员**：对 Web Audio API、数字信号处理（DSP）、密码学及无线通信物理层感兴趣的前端工程师与计算机网络学习者

**核心学习收获**：

- 掌握 **Web Audio API** 的核心接口（如 AnalyserNode、OscillatorNode）进行实时音频合成与频谱分析
- 理解频移键控（FSK）与线性调频（Chirp）等调制解调算法在音频物理层的应用原理
- 掌握利用 Web Cryptography API 实现端到端点对点加密（E2EE）与身份密钥交换
- 设计并实现声学信道下的分包、校验、丢包重传及 ACK 确认传输协议
