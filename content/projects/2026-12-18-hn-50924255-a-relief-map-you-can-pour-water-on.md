---
title: "Cloudburst：可交互降雨与水流冲刷的 3D 地形仿真地图"
date: 2026-12-18T07:41:10+08:00
draft: false
description: "在真实地理高程地图上生成积雨云，实时模拟雨水顺着山川地表汇聚流淌的物理过程"
categories: ["项目案例", "创意仿真与交互课件"]
tags: ["hacker-news", "show-hn", "mapbox", "webgl", "fluid-simulation", "gis", "creative-coding", "opengl"]
collections: ["创意仿真与交互课件"]
params:
  capability_flags: []
  course_fit: 5
  archived_legacy: false
  hn_id: 50924255
  hn_url: "https://news.ycombinator.com/item?id=50924255"
  project_url: "https://tactile.earth/cloudburst/"
  github_repo: "https://github.com/karhu/terrain-erosion"
  hn_score: 94
  hn_comments: 13
  reproducibility: 4
  teaching_value: 5
  difficulty: "进阶"
  estimated_hours: "3-5 天"
  tech_stack: ["C++", "Mapbox", "OSM"]
  source_type: "Show HN (Algolia)"
  slug_id: "2026-12-18-hn-50924255-a-relief-map-you-can-pour-water-on"
---
> **一句话定位**：在真实地理高程地图上生成积雨云，实时模拟雨水顺着山川地表汇聚流淌的物理过程

| 维度 | 信息 |
|------|------|
| **原项目地址** | [tactile.earth](https://tactile.earth/cloudburst/) |
| **HN 讨论帖** | [HN #50924255](https://news.ycombinator.com/item?id=50924255) (94 分 · 💬 13 条) |
| **GitHub 仓库** | [karhu/terrain-erosion](https://github.com/karhu/terrain-erosion) (⭐ 77) |
| **可复刻性** | ⭐⭐⭐⭐ (4/5) |
| **教学价值** | ⭐⭐⭐⭐⭐ (5/5) |
| **难度与课时** | 进阶 · 预计 3-5 天 |
| **核心技术栈** | `C++` · `Mapbox` · `OSM` |

## ✨ 项目亮点

本项目由前 Google 地图设计师打造，是一个极具创意的交互式 3D 数字地形仿真应用。用户可以在全球三维地形图上定位自己的家乡，长按生成一朵积雨云，释放后便会降下暴雨。系统利用高度场与浅水方程（Shallow Water Equations）等网格流体算法，实时计算雨水在地表斜坡、街道以及山谷间的流淌、积聚与汇流，为地理可视化注入了生动的物理交互趣味。

## 🛠️ 技术栈与实现拆解

前端地图渲染基于 **Mapbox GL** 与 **OSM (OpenStreetMap)** 真实地理高程数据瓦片；流体物理模拟核心采用了基于欧拉网格的浅水方程（Shallow Water Equations）数值模拟算法；底层计算支持可参考经典的 CPU/GPU 高度场侵蚀模拟管线（如 C++、OpenMP、OpenGL 或现代化 WebGL/WebGPU 像素着色器并行运算），通过栅格化高度场与连续方程实现水深与动量的实时迭代。

## 🔥 社区热议与出圈原因

项目直击了用户的**家乡归属感**与**好奇心**，将原本枯燥静态的 GIS 高程图变成了可以随意玩弄的数字沙盘。用户可以直观验证自己家会不会被淹、河流汇聚走势等生活经验，在 Hacker News 上引发了大量关于本地地形讨论和数字治水体验的自发传播。

## 🎓 课程改造与本土化二创点子 (Remix Ideas)

1. **城市内涝与海绵城市推演沙盘**：接入天地图或开源高精 DEM 高程数据，结合国内特定城市（如武汉、郑州）暴雨积水历史数据，模拟地表雨水汇流与低洼路段淹没过程，用于高校地理信息或市政工程课程展示。
2. **流域水土流失与水利工程实训**：在 3D 三峡库区或黄土高原高程模型上，加入水力侵蚀算法（Hydraulic Erosion），直观展示暴雨冲刷地表土壤、泥沙搬运沉积的地貌演变，制作高校水利地质互动教学课件。
3. **山地景区暴雨山洪预警模拟**：针对九寨沟、张家界等山岳型景区，模拟局地短临强降水导致的沟谷山洪汇集路线与流速分布，打造数字防灾推演与游客疏散交互仿真系统。

## 📚 课程适配建议

- **适合学员**：前端图形学开发者、GIS 工程师、计算流体力学与创意交互设计爱好者

**核心学习收获**：

- 掌握 3D 地形瓦片（DEM/RGB Terrain）在 WebGL 环境下的解析与渲染流程
- 理解基于欧拉网格（Grid-based）的浅水方程与高度场流体流动的数值离散求解方法
- 学会通过着色器（Fragment Shader / Compute Shader）实现实时的流体对流与边界物理迭代
- 掌握将真实世界 GIS 空间数据与实时物理模拟引擎相融合的工程化开发技巧
