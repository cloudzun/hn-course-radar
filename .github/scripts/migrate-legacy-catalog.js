#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const DRY_RUN = process.argv.includes("--dry-run");
const ROOT_DIR = path.resolve(__dirname, "..", "..");
const PROJECTS_DIR = path.join(ROOT_DIR, "content", "projects");
const CATALOG_PATH = path.join(ROOT_DIR, "data", "projects.json");
const STATIC_API_PATH = path.join(ROOT_DIR, "static", "api", "projects.json");
const SEEN_PATH = path.join(ROOT_DIR, "data", "seen-ids.json");

const TRACK_COLLECTIONS = {
  "FDE与企业交付": "FDE 企业智能体交付",
  "WorkBuddy与办公提效": "WorkBuddy 办公提效",
  "AI Coding与Skill工程": "AI Coding 工程实战",
  "创意仿真与交互课件": "创意仿真与交互课件",
  "Edge全栈微产品": "Edge 全栈微产品",
};

// 明确归入「历史极客归档」的存量硬核系统 / 学术论文 / 硬件 / 重复项 slug 集合
const ARCHIVE_SLUGS = new Set([
  "2027-01-01-gh-alisharjeell-buadive", // Rust 桌面操控（底层实现）
  "2026-12-31-gh-ftooling-fcode", // 原生 Rust 本地客户端
  "2026-12-31-gh-xxxxxsun-weight-space-programming",
  "2026-12-31-hn-51122864-strict-peer-to-peer-mac-screen-sharing-powered-b",
  "2026-12-31-hn-51102408-running-qwen4-35b-a3b-without-quantization-on-a",
  "2026-12-31-gh-sphere-ai-lab-pixelworld",
  "2026-12-30-gh-everettjf-pocketnt",
  "2026-12-30-hn-51105330-marlin-4b-2-6-gb-model-beating-mistral-24b-and-g",
  "2026-12-30-hn-51104266-kanti-tts-254kb-cpu-only-open-source-neural-tts",
  "2026-12-30-gh-rhine-ai-lab-basil",
  "2026-12-30-cn-sand-ai-magi-2",
  "2026-12-29-gh-erfanzar-inferrax", // 重复项 1
  "2026-12-29-gh-h-embodvis-uspace",
  "2026-12-29-hn-51094636-stem-fission-a-new-music-source-separation-model",
  "2026-12-28-hn-51036693-tailremote-a-webrtc-desktop-streaming-that-fits",
  "2026-12-28-hn-51069573-an-esp32-car-gauge",
  "2026-12-28-gh-ipplab-wam-vs-vla",
  "2026-12-27-gh-context-dot-dev-blood-browser",
  "2026-12-27-gh-sujalx77-rustyrar",
  "2026-12-27-hn-51059526-touch-screens-for-home-assistant-esphome-lvgl",
  "2026-12-27-hn-51052680-project-skymetal-incrementally-porting-bazel-fro",
  "2026-12-27-hn-51050915-full-weights-deepseek-v4-1-flash-2x-m5-ultra-256",
  "2026-12-26-gh-fursonek-smooth",
  "2026-12-26-gh-yushu-ing-macoverseas",
  "2026-12-26-gh-agentexams-rsibench",
  "2026-12-26-gh-suyoumo-3dgameagentbench",
  "2026-12-25-gh-pyckamil-skyfall",
  "2026-12-25-hn-50991550-getting-started-with-open-models",
  "2026-12-25-gh-tiger-ai-lab-websitebench",
  "2026-12-25-hn-51037202-buse-block-devices-in-userspace",
  "2026-12-25-cn-ai4s-personal-agent-fili",
  "2026-12-24-hn-51022963-inferrax-rust-and-metal-4-1-llm-engine-running-9", // 重复项 2
  "2026-12-24-gh-ruili3-auro-rua",
  "2026-12-24-gh-captain-robotics-mobile-manipulation-survey",
  "2026-12-23-hn-51012335-anthropic-s-crypto-notes",
  "2026-12-23-gh-ebartrum-syncstream",
  "2026-12-22-gh-wang-pengfei-worldmirror-3",
  "2026-12-22-gh-videogym-videogym",
  "2026-12-22-hn-51000025-600-1200x-realtime-tts-0-7-mb-distilled-kokorott",
  "2026-12-21-gh-stencil-hq-tern",
  "2026-12-21-hn-50979897-3fs-high-performance-distributed-filesystem",
  "2026-12-21-hn-50950997-supergif-rethinking-gif-compression-38-years-lat",
  "2026-12-21-hn-50979538-luxir-open-source-full-text-vector-and-faceted-s",
  "2026-12-20-gh-rover1218-pixelperch",
  "2026-12-20-hn-50945868-flame-modified-lame-mp3-encoder",
  "2026-12-19-hn-50953345-anthropic-s-rattle-language",
  "2026-12-19-hn-50956530-107-9-tok-s-on-one-rtx-3090-with-mistral-5-nano",
  "2026-12-19-gh-tulirous-arc-agi-3d",
  "2026-12-19-hn-50936869-we-built-an-ml-engineer-agent-that-topped-openai",
  "2026-12-18-gh-sai2fast-zword",
  "2026-12-18-gh-aditya1404sal-wasmdroid",
  "2026-12-18-gh-dimitrifourny-vibeos",
  "2026-12-18-hn-50937027-usb-lidar",
  "2026-12-18-hn-50935913-bx3d-engine-for-nes",
  "2026-12-18-gh-dagroup-pku-pixverse-omni",
  "2026-12-18-gh-polyu-vclab-streamduo",
  "2026-12-18-hn-50936289-99-compatible-mit-licensed-cleanroom-implementat",
  "2026-12-18-gh-noizai-auraworld",
  "2026-12-18-gh-facebookresearch-deformer",
  "2026-12-18-cn-deepseek", // EvoKernel GPU 算子
  "2026-12-17-hn-50893397-grad-open-source-post-training-stack-for-develop",
]);

// 显式归类修正（其余保留项按规则映射到规范 5 轨）
const EXPLICIT_TRACK_OVERRIDES = {
  "2027-01-01-gh-realmatthewhsu-folkbench-mcp": "Edge全栈微产品", // 纠偏：API 中转比价非 WorkBuddy
  "2027-01-01-gh-corpdock-ai-corpdock": "FDE与企业交付",
  "2027-01-01-gh-priyankavergadia-fde-cookbook": "FDE与企业交付",
  "2027-01-01-gh-ade-adeleke-judge-checker": "FDE与企业交付",
  "2027-01-01-gh-dream-num-openworkspace": "WorkBuddy与办公提效",
  "2027-01-01-gh-agentlylabs-openfactory": "AI Coding与Skill工程",
  "2027-01-01-gh-gmidave-ai-motion-studio": "AI Coding与Skill工程",
  "2027-01-01-hn-51129845-picgrep-ripgrep-for-images-cat-2-on-sofa-dog-ocr": "Edge全栈微产品",
  "2027-01-01-hn-51103957-a-word-folding-puzzle-featuring-a-daily-fox-cart": "创意仿真与交互课件",
  "2027-01-01-gh-boraiks-illustrate": "创意仿真与交互课件",
  "2026-12-31-gh-cmtoolbox-warp-yaml": "Edge全栈微产品",
  "2026-12-31-gh-deadinternetstudios-wet-pixels": "创意仿真与交互课件",
  "2026-12-31-gh-connorailaurent-pawmuse": "Edge全栈微产品",
  "2026-12-31-gh-motionsites-ai-cinematic-scroll": "AI Coding与Skill工程",
  "2026-12-31-gh-dxu-wobble-fx": "创意仿真与交互课件",
  "2026-12-29-gh-pingdotgg-t3os": "AI Coding与Skill工程",
  "2026-12-29-hn-51090336-claymation-with-three-js": "创意仿真与交互课件",
  "2026-12-26-hn-51051388-microsprite-pixel-art-editor-with-godot-phaser-e": "创意仿真与交互课件",
  "2026-12-24-gh-tielixir-blender-anything": "创意仿真与交互课件",
  "2026-12-24-gh-web-casa-divemakeup": "WorkBuddy与办公提效",
  "2026-12-23-hn-51000559-bike-around-nyc": "创意仿真与交互课件",
  "2026-12-23-hn-51006898-endless-focus-music-mixed-with-voices-from-apoll": "创意仿真与交互课件",
  "2026-12-23-hn-51010129-paraph-self-hosted-google-docs-style-collaborati": "WorkBuddy与办公提效",
  "2026-12-22-gh-daugf2527-maiyulao-cad": "WorkBuddy与办公提效",
  "2026-12-22-hn-50996047-upload-your-agent-logs-to-accelerate-open-source": "FDE与企业交付",
  "2026-12-21-hn-50975131-a-web-browser-for-going-down-rabbit-holes": "Edge全栈微产品",
  "2026-12-20-gh-bndrwe-bob": "创意仿真与交互课件",
  "2026-12-19-hn-50954980-swarmholler-search-anna-s-archive-and-other-book": "Edge全栈微产品",
  "2026-12-18-gh-ace-music-ace-music-v1-flash": "创意仿真与交互课件",
  "2026-12-18-gh-doorlessai-explainer-video": "创意仿真与交互课件",
  "2026-12-18-hn-50924255-a-relief-map-you-can-pour-water-on": "创意仿真与交互课件",
  "2026-12-18-hn-50914919-localgpt-a-chatgpt-style-ios-android-app-for-you": "Edge全栈微产品",
  "2026-12-18-hn-50943885-my-deepseek-harness-plugins-kanban-handoff-sidec": "AI Coding与Skill工程",
  "2026-12-17-hn-50917360-volumetric-clouds-in-webgl-2-rendered-in-real-ti": "创意仿真与交互课件",
  "2026-12-17-hn-50920909-opensky-open-source-alternative-to-openai-skydiv": "WorkBuddy与办公提效",
  "2026-12-17-hn-50914988-undertone-offline-encrypted-messaging-using-near": "Edge全栈微产品",
  "2026-12-17-hn-50919111-i-made-a-gmail-extension-that-finds-out-the-pers": "WorkBuddy与办公提效",
};

function normalizeUrl(rawUrl = "") {
  try {
    const u = new URL(String(rawUrl).trim());
    u.hash = "";
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    const dropParams = ["ref", "spm", "from", "source", "fbclid", "gclid", "mc_cid", "mc_eid"];
    for (const k of Array.from(u.searchParams.keys())) {
      if (/^utm_/i.test(k) || dropParams.includes(k.toLowerCase())) {
        u.searchParams.delete(k);
      }
    }
    const qs = u.searchParams.toString();
    const pathname = u.pathname.replace(/\/+$/, "") || "/";
    return `${u.protocol}//${host}${pathname}${qs ? `?${qs}` : ""}`;
  } catch (_) {
    return String(rawUrl || "").trim().toLowerCase();
  }
}

function detectFlags(p) {
  const hay = [
    p.title_cn,
    p.title,
    p.one_liner,
    ...(p.tech_stack || []),
    ...(p.tags || []),
  ]
    .join(" ")
    .toLowerCase();
  const flags = [];
  if (/skill|agents\.md|claude code|codex|cursor/.test(hay)) flags.push("skill");
  if (/\bmcp\b|model context protocol/.test(hay)) flags.push("mcp");
  if (/eval|benchmark|sandbox|guardrail|trace|hitl|沙盒|评测/.test(hay)) flags.push("eval");
  if (/cloudflare|wrangler|hono|workers|\bd1\b/.test(hay)) flags.push("cf-edge");
  if (/kubernetes|\bk8s\b|kubectl/.test(hay)) flags.push("k8s");
  return flags;
}

function updateFrontmatter(mdPath, updates) {
  if (!fs.existsSync(mdPath)) return false;
  const raw = fs.readFileSync(mdPath, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n[\s\S]*)$/);
  if (!m) return false;

  let fm = m[1];
  const rest = m[2];

  const replaceTopLevel = (key, valYaml) => {
    const re = new RegExp(`^${key}:.*$`, "m");
    if (re.test(fm)) {
      fm = fm.replace(re, `${key}: ${valYaml}`);
    } else {
      fm += `${eol}${key}: ${valYaml}`;
    }
  };

  const replaceParam = (key, valYaml) => {
    const re = new RegExp(`^  ${key}:.*$`, "m");
    if (re.test(fm)) {
      fm = fm.replace(re, `  ${key}: ${valYaml}`);
    } else if (/^params:/m.test(fm)) {
      fm = fm.replace(/^params:[^\r\n]*/m, (line) => `${line}${eol}  ${key}: ${valYaml}`);
    } else {
      fm += `${eol}params:${eol}  ${key}: ${valYaml}`;
    }
  };

  if (updates.categories) {
    replaceTopLevel("categories", `[${updates.categories.map((x) => JSON.stringify(x)).join(", ")}]`);
  }
  if (updates.collections) {
    replaceTopLevel("collections", `[${updates.collections.map((x) => JSON.stringify(x)).join(", ")}]`);
  }
  replaceParam("archived_legacy", updates.archived_legacy ? "true" : "false");
  replaceParam("course_fit", String(updates.course_fit));
  replaceParam(
    "capability_flags",
    `[${updates.capability_flags.map((x) => JSON.stringify(x)).join(", ")}]`
  );

  const next = `---${eol}${fm}${eol}---${rest}`;
  if (!DRY_RUN) {
    fs.writeFileSync(mdPath, next, "utf8");
  }
  return true;
}

function main() {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));
  const trackCounts = {};
  let archivedCount = 0;
  let activeCount = 0;
  let mdUpdated = 0;

  for (const p of catalog) {
    const isArchived =
      ARCHIVE_SLUGS.has(p.slug) ||
      (!EXPLICIT_TRACK_OVERRIDES[p.slug] &&
        ((p.sources || []).includes("HF Papers") || p.collection === "硬核系统与编译器"));

    const flags = detectFlags(p);
    let nextCategory = p.category;
    let nextCollection = p.collection;
    let courseFit = Number(p.course_fit || p.teaching_value || 4);

    if (isArchived) {
      archivedCount += 1;
      nextCollection = "历史极客归档";
      courseFit = Math.min(courseFit, 2);
      p.archived_legacy = true;
      p.collection = "历史极客归档";
      p.course_fit = courseFit;
      p.capability_flags = flags;
      trackCounts["历史极客归档"] = (trackCounts["历史极客归档"] || 0) + 1;
    } else {
      activeCount += 1;
      nextCategory = EXPLICIT_TRACK_OVERRIDES[p.slug] || "创意仿真与交互课件";
      nextCollection = TRACK_COLLECTIONS[nextCategory] || "创意仿真与交互课件";
      p.archived_legacy = false;
      p.category = nextCategory;
      p.collection = nextCollection;
      p.course_fit = Math.max(3, Math.min(5, courseFit));
      p.capability_flags = flags;
      trackCounts[nextCategory] = (trackCounts[nextCategory] || 0) + 1;
    }

    const mdPath = path.join(PROJECTS_DIR, `${p.slug}.md`);
    if (
      updateFrontmatter(mdPath, {
        categories: isArchived ? ["项目案例", nextCategory] : ["项目案例", nextCategory],
        collections: [nextCollection],
        archived_legacy: isArchived,
        course_fit: p.course_fit,
        capability_flags: flags,
      })
    ) {
      mdUpdated += 1;
    }
  }

  // 升级 seen-ids.json 为 v2 双态格式（释放全部历史未入围 scanned）
  const oldSeen = fs.existsSync(SEEN_PATH)
    ? JSON.parse(fs.readFileSync(SEEN_PATH, "utf8"))
    : {};
  const nextSeen = {
    version: 2,
    policy_version: "v3-course-tracks",
    published: {},
    scanned: {},
  };

  if (oldSeen && oldSeen.version === 2 && oldSeen.published && oldSeen.scanned) {
    nextSeen.published = { ...oldSeen.published };
    nextSeen.scanned = { ...oldSeen.scanned };
  } else {
    for (const [k, v] of Object.entries(oldSeen || {})) {
      if (!v || typeof v !== "object") continue;
      if (v.shortlisted) {
        nextSeen.published[k] = { date: v.date || "", ...(v.url ? { url: v.url } : {}) };
      } else {
        // 标记为 legacy-v2，新策略启动时自动清理释放召回
        nextSeen.scanned[k] = {
          date: v.date || "",
          policy_version: "legacy-v2",
          ...(v.url ? { url: v.url } : {}),
        };
      }
    }
  }

  for (const p of catalog) {
    const d = p.date || "";
    if (p.item_id) nextSeen.published[String(p.item_id)] = { date: d };
    if (p.hn_id) nextSeen.published[String(p.hn_id)] = { date: d };
    if (p.github_repo) {
      nextSeen.published[`repo:${String(p.github_repo).toLowerCase()}`] = { date: d };
    }
    if (p.project_url) {
      nextSeen.published[`url:${normalizeUrl(p.project_url)}`] = { date: d };
    }
  }

  if (!DRY_RUN) {
    const json = JSON.stringify(catalog, null, 2) + "\n";
    fs.writeFileSync(CATALOG_PATH, json, "utf8");
    fs.writeFileSync(STATIC_API_PATH, json, "utf8");
    fs.writeFileSync(SEEN_PATH, JSON.stringify(nextSeen, null, 2) + "\n", "utf8");
  }

  console.log(
    `${DRY_RUN ? "[DRY-RUN] " : ""}迁移统计: 总计 ${catalog.length} | 主货架 ${activeCount} | 历史极客归档 ${archivedCount} | Markdown 更新 ${mdUpdated}`
  );
  console.log("各轨道分布:", trackCounts);
  console.log(
    `seen-ids v2: published=${Object.keys(nextSeen.published).length} | scanned(legacy-v2 待释放)=${Object.keys(nextSeen.scanned).length}`
  );
}

main();
