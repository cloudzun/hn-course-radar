# HN 课程灵感与项目雷达

一个基于 **Hugo + FixIt + GitHub Actions + Gemini API** 构建的自动化项目案例库站点。每天自动从 Hacker News（重点关注 `Show HN`、开源工具与创意交互 Demo）中发掘像 `tinysfo` 这样极具启发性的项目，拆解其技术栈、社区出圈原因与本土化课程改造点子，并同时输出可浏览网页与结构化 JSON 数据供外部课程资源库使用。

## 核心能力

- **多源项目雷达**：同时拉取 Algolia `show_hn` 检索流、HN `showstories` 与筛选后的 `topstories`，配合本地 `data/seen-ids.json` 去重。
- **富化上下文抓取**：同步提取 **HN 原帖与作者/高赞评论**、**GitHub 仓库元数据与 README**、**网页 Meta/正文**，解决前端渲染/Canvas 交互类项目抓不到内容的问题。
- **Gemini 两级混用流水线**：
  1. **初筛打分（`gemini-3.5-flash-lite`）**：低成本输出结构化 JSON，判断是否为具体项目，并评估**可复刻性（1–5）**与**课程教学价值（1–5）**；
  2. **深度案例卡（`gemini-3.8-flash` + `LOW` thinking）**：仅为高分入围项目生成技术栈拆解、出圈原因与 2–3 个**本土化二创点子（Remix Ideas）**，兼顾深度质量与 \$10/月抵扣额度利用率。
- **双输出同步课程库**：
  - 可读站点：`content/projects/`（案例库）与 `content/digests/`（每日雷达日报）
  - 结构化数据：`data/projects.json` 与构建后公开的 `/api/projects.json`（位于 `static/api/projects.json`）

## 目录结构

```
├── content/
│   ├── projects/               # 精选课程项目案例卡 (Markdown)
│   ├── digests/                # 每日项目雷达报告 (Markdown)
│   └── about.md                # 站点与评分说明
├── data/
│   ├── projects.json           # 累计项目案例结构化索引
│   └── seen-ids.json           # HN ID 去重记录
├── static/api/projects.json    # 随站点发布的只读 JSON 接口
├── themes/FixIt/               # 已入库的 FixIt 主题
├── hugo.toml                   # Hugo 站点配置（含 Fuse 全文搜索）
├── .env.example                # 环境变量模板
└── .github/
    ├── scripts/hn-project-radar.js
    └── workflows/
        ├── hn-project-radar.yml
        └── deploy-cloudflare-pages.yml
```

## 获取 Gemini API Key（支持 Google AI Pro 额度）

1. 使用你的 Google 账号登录 [Google AI Studio](https://aistudio.google.com/)。
2. 若订阅了 **Google AI Pro**，可在左侧菜单点击 **Claim monthly credits** 领取每月 **\$10 美元** 的 Google Cloud / Gemini API 抵扣额度并绑定项目（按官方规则通常需开启预付费结算并预存少量余额，实际调用会优先扣除每月赠送额度）；也可以直接生成免费层（Free Tier）API Key 先行试跑。
3. 在 **API Keys** 页面创建一个 Key，作为 `GEMINI_API_KEY` 使用。

## 本地运行与测试

前置要求：Node.js 22+（脚本零外部 npm 依赖）；如需本地预览站点，安装 Hugo Extended 0.156.0+。

1. **离线生成与格式自检（不联网、不改项目文件）**：
   ```powershell
   node .github/scripts/hn-project-radar.js --mock-test
   ```

2. **真实抓取演练（联网抓 HN/GitHub，不调用 AI、不写盘）**：
   ```powershell
   node .github/scripts/hn-project-radar.js --dry-run --limit=6
   ```

3. **本地真实运行（生成项目案例卡与 JSON 目录）**：
   ```powershell
   $env:GEMINI_API_KEY="你的_GEMINI_API_KEY"
   node .github/scripts/hn-project-radar.js --limit=8
   ```

4. **本地预览站点**（需安装 Hugo Extended）：
   ```powershell
   hugo server -D
   ```

## GitHub 仓库与 Cloudflare Pages 部署配置

将本地项目推送到你自己的 GitHub 仓库后，做以下配置即可全自动运行：

1. 修改 [hugo.toml](hugo.toml) 中的 `baseURL` 与可选的 `gitRepo`。
2. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中配置：
   - **Secrets**：
     - `GEMINI_API_KEY`：你的 Gemini API Key
     - `CLOUDFLARE_API_TOKEN`：Cloudflare Pages 部署令牌
     - `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 账号 ID
   - **Variables（可选）**：
     - `CF_PAGES_PROJECT`：你的 Cloudflare Pages 项目名称（默认 `hn-course-radar`）
     - `GEMINI_SCREEN_MODEL`：初筛模型，默认 `gemini-3.5-flash-lite`
     - `GEMINI_DEEP_MODEL`：深度拆解模型，默认 `gemini-3.8-flash`
     - `GEMINI_THINKING_LEVEL`：思考强度，默认 `LOW`（可选 `OFF`/`LOW`/`MEDIUM`/`HIGH`）
     - `LLM_PROVIDER`：默认 `gemini`（可设为 `openai` 接入其他兼容接口）

## 对接外部课程资源库

项目每次运行都会将精选案例增量合并到 `data/projects.json`，并同步发布到静态站点的 `/api/projects.json`。你可以：
- 在课程 Markdown 仓库的 CI 中直接 `curl https://你的域名/api/projects.json` 拉取最新案例清单；
- 或用脚本读取 `data/projects.json` 批量同步到飞书多维表格（Base）/ 飞书文档。
