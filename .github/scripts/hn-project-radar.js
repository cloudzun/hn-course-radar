#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const dns = require("dns");
const os = require("os");
const crypto = require("crypto");
const { execSync } = require("child_process");

// ========== CLI 参数解析 ==========
const args = process.argv.slice(2);
const FLAGS = {
  dryRun: args.includes("--dry-run"),
  ignoreSeen: args.includes("--ignore-seen"),
  noCommit: args.includes("--no-commit"),
  mockTest: args.includes("--mock-test"),
  limit: (() => {
    const match = args.find((a) => a.startsWith("--limit="));
    if (!match) return null;
    const n = parseInt(match.split("=")[1], 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  })(),
};

// ========== 配置项 ==========
const ROOT_DIR = path.resolve(__dirname, "..", "..");
const LOG_FILE = path.join(ROOT_DIR, ".github", "hn-radar.log");

const CONFIG = {
  llmProvider: (process.env.LLM_PROVIDER || "gemini").toLowerCase(),
  apiKey:
    process.env.GEMINI_API_KEY ||
    process.env.LLM_API_KEY ||
    process.env.DEEPSEEK_API_KEY ||
    "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.8-flash",
  geminiScreenModel:
    process.env.GEMINI_SCREEN_MODEL ||
    process.env.GEMINI_MODEL ||
    "gemini-3.5-flash-lite",
  geminiDeepModel:
    process.env.GEMINI_DEEP_MODEL ||
    process.env.GEMINI_MODEL ||
    "gemini-3.8-flash",
  geminiThinkingLevel: (process.env.GEMINI_THINKING_LEVEL || "LOW").toUpperCase(),
  llmBaseUrl: (
    process.env.LLM_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta/openai"
  ).replace(/\/+$/, ""),
  llmModel:
    process.env.LLM_MODEL || process.env.GEMINI_MODEL || "gemini-3.8-flash",
  githubToken: process.env.GITHUB_TOKEN || "",
  concurrency: Math.max(1, parseInt(process.env.CONCURRENCY || "2", 10) || 2),
  lookbackHours: Math.max(
    1,
    parseInt(process.env.LOOKBACK_HOURS || "48", 10) || 48
  ),
  minScoreShowHn: Math.max(
    1,
    parseInt(process.env.MIN_SCORE_SHOW_HN || "25", 10) || 25
  ),
  minScoreTop: Math.max(
    1,
    parseInt(process.env.MIN_SCORE_TOP || "80", 10) || 80
  ),
  maxCandidates: Math.max(
    1,
    parseInt(process.env.MAX_CANDIDATES || "38", 10) || 38
  ),
  minTeachingScore: Math.max(
    1,
    parseInt(process.env.MIN_TEACHING_SCORE || "4", 10) || 4
  ),
  minReproScore: Math.max(
    1,
    parseInt(process.env.MIN_REPRO_SCORE || "3", 10) || 3
  ),
  maxDeepProjects: Math.max(
    1,
    parseInt(process.env.MAX_DEEP_PROJECTS || "6", 10) || 6
  ),
};

const POLICY_VERSION = "v3-course-tracks";
const SCANNED_TTL_DAYS = 14;

const TRACK_DEFS = [
  {
    key: "fde",
    category: "FDE与企业交付",
    collection: "FDE 企业智能体交付",
    min: 1,
    max: 2,
    reserve: 7,
  },
  {
    key: "workbuddy",
    category: "WorkBuddy与办公提效",
    collection: "WorkBuddy 办公提效",
    min: 1,
    max: 2,
    reserve: 7,
  },
  {
    key: "ai_coding",
    category: "AI Coding与Skill工程",
    collection: "AI Coding 工程实战",
    min: 1,
    max: 2,
    reserve: 7,
  },
  {
    key: "creative",
    category: "创意仿真与交互课件",
    collection: "创意仿真与交互课件",
    min: 1,
    max: 1,
    reserve: 6,
  },
  {
    key: "edge",
    category: "Edge全栈微产品",
    collection: "Edge 全栈微产品",
    min: 0,
    max: 1,
    reserve: 6,
  },
];

const CATEGORY_ENUM = [...TRACK_DEFS.map((t) => t.category), "其他"];
const COLLECTION_ENUM = [...TRACK_DEFS.map((t) => t.collection), "其他"];
const TRACK_BY_CATEGORY = new Map(TRACK_DEFS.map((t) => [t.category, t]));
const TRACK_BY_KEY = new Map(TRACK_DEFS.map((t) => [t.key, t]));

const MAX_BODY_SIZE = 1024 * 1024; // 1MB
const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 9000;
const USER_AGENT = "Mozilla/5.0 (compatible; HuaQloudProjectRadar/3.0)";

// ========== 日志工具 ==========
function log(level, message, data = null, logPath = LOG_FILE) {
  const prefix =
    {
      INFO: "ℹ️ ",
      WARN: "⚠️ ",
      ERROR: "❌",
      SUCCESS: "✅",
    }[level] || "";
  console.log(`${prefix} ${message}`);

  if (FLAGS.mockTest || FLAGS.dryRun) return;
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(data ? { data } : {}),
    };
    fs.appendFileSync(logPath, JSON.stringify(entry) + "\n", "utf8");
  } catch (_) {}
}

// ========== 北京时间格式化 ==========
function getBeijingTimeInfo(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  const hour = map.hour === "24" ? "00" : map.hour;
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${hour}:${map.minute}:${map.second}`;
  return {
    dateStr,
    isoTime: `${dateStr}T${timeStr}+08:00`,
    displayTime: `${dateStr} ${timeStr} (UTC+8)`,
  };
}

// ========== 并发调度 ==========
async function mapWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  const workers = Array.from(
    { length: Math.min(concurrency, Math.max(1, items.length)) },
    worker
  );
  await Promise.all(workers);
  return results;
}

// ========== HTML 与文本清洗 ==========
function decodeHtmlEntities(text) {
  if (!text) return "";
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&nbsp;/gi, " ");
}

function stripHtml(html) {
  if (!html) return "";
  const cleaned = decodeHtmlEntities(html)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(
      /<(script|style|noscript|svg|nav|header|footer|aside|form)\b[\s\S]*?<\/\1>/gi,
      " "
    )
    .replace(/<\/?(p|div|li|br|h[1-6]|tr|blockquote|section|article)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return cleaned
    .replace(/\uFFFD/g, "")
    .replace(/[ \t\r]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sanitizeInline(text) {
  return String(text || "")
    .replace(/\uFFFD/g, "")
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1")
    .replace(/[\r\n]+/g, " ")
    .replace(/[<>]/g, "")
    .trim();
}

function sanitizeMarkdownBlock(text) {
  return String(text || "")
    .replace(/\uFFFD/g, "")
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("#"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function yamlStr(val) {
  return JSON.stringify(String(val ?? ""));
}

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

function shortHash(str) {
  return crypto.createHash("sha1").update(String(str || "")).digest("hex").slice(0, 8);
}

function slugify(text, fallbackSeed = "project") {
  const s = String(text || "")
    .toLowerCase()
    .replace(/^show hn:\s*/i, "")
    .replace(/^launch hn:\s*/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/, "");
  if (s) return s;
  return `item-${shortHash(fallbackSeed)}`;
}

// ========== SSRF 安全防护 ==========
function isPrivateIP(ip) {
  if (!ip) return true;
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    if (v.startsWith("::ffff:")) {
      return isPrivateIP(v.slice(7));
    }
    return (
      v === "::" ||
      v === "::1" ||
      v.startsWith("fc") ||
      v.startsWith("fd") ||
      /^fe[89ab]/.test(v)
    );
  }
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  if (p[0] === 0 || p[0] === 10 || p[0] === 127) return true;
  if (p[0] === 169 && p[1] === 254) return true;
  if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
  if (p[0] === 192 && p[1] === 168) return true;
  if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true;
  if (p[0] >= 224) return true;
  return false;
}

function isSafeUrl(rawUrl) {
  return new Promise((resolve) => {
    try {
      const u = new URL(rawUrl);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        return resolve(false);
      }
      const h = u.hostname.toLowerCase();
      if (
        h === "localhost" ||
        h.endsWith(".localhost") ||
        h.endsWith(".local") ||
        h.endsWith(".internal") ||
        h.endsWith(".localdomain")
      ) {
        return resolve(false);
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(":")) {
        return resolve(!isPrivateIP(h.replace(/^\[|\]$/g, "")));
      }
      dns.lookup(h, { all: true }, (err, addresses) => {
        if (err || !addresses || addresses.length === 0) return resolve(false);
        const unsafe = addresses.some((a) => isPrivateIP(a.address));
        resolve(!unsafe);
      });
    } catch (_) {
      resolve(false);
    }
  });
}

// ========== HTTP 抓取辅助 ==========
async function fetchJsonWithRetry(url, options = {}, retries = 2) {
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(options.timeoutMs || 10000),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } catch (_) {
      if (attempt <= retries) {
        await new Promise((r) => setTimeout(r, attempt * 1500));
      } else {
        return null;
      }
    }
  }
  return null;
}

async function readBoundedText(res, maxBytes = MAX_BODY_SIZE) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const remaining = maxBytes - total;
        if (remaining <= 0) {
          await reader.cancel().catch(() => {});
          break;
        }
        const slice =
          value.byteLength > remaining ? value.subarray(0, remaining) : value;
        chunks.push(slice);
        total += slice.byteLength;
        if (total >= maxBytes) {
          await reader.cancel().catch(() => {});
          break;
        }
      }
    }
  } catch (_) {}
  return Buffer.concat(chunks).toString("utf8").replace(/\uFFFD/g, "");
}

async function fetchTextDirect(url, { timeoutMs = 10000, headers = {} } = {}) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, ...headers },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return null;
    }
    return await readBoundedText(res, MAX_BODY_SIZE);
  } catch (_) {
    return null;
  }
}

function isTwitterUrl(url) {
  return /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/[^/]+\/status\/\d+/i.test(
    url || ""
  );
}

async function fetchTwitterContent(url) {
  const match = (url || "").match(/\/status\/(\d+)/);
  if (!match) return null;
  const data = await fetchJsonWithRetry(
    `https://api.fxtwitter.com/status/${match[1]}`,
    { headers: { "User-Agent": USER_AGENT }, timeoutMs: 10000 },
    1
  );
  const tweet = data?.tweet;
  if (!tweet?.text) return null;
  return {
    title: `@${tweet.author?.screen_name || "unknown"} on X`,
    description: tweet.text.slice(0, 300),
    text: `@${tweet.author?.screen_name || "unknown"}: ${tweet.text}\nLikes: ${tweet.likes || 0} | Retweets: ${tweet.retweets || 0}`,
    ogImage: null,
  };
}

function extractMetaTag(html, attrName, attrVal) {
  const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+${attrName}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escaped}["']`,
      "i"
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decodeHtmlEntities(m[1]).trim();
  }
  return "";
}

async function fetchWebMetadataAndText(rawUrl, depth = 0) {
  if (!rawUrl || depth > MAX_REDIRECTS) return null;
  if (isTwitterUrl(rawUrl)) return fetchTwitterContent(rawUrl);

  const lower = rawUrl.toLowerCase();
  if (
    lower.endsWith(".pdf") ||
    lower.includes("youtube.com/watch") ||
    lower.includes("youtu.be/")
  ) {
    return null;
  }

  if (!(await isSafeUrl(rawUrl))) return null;

  try {
    const res = await fetch(rawUrl, {
      method: "GET",
      redirect: "manual",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get("location");
      await res.body?.cancel().catch(() => {});
      if (!loc) return null;
      const nextUrl = new URL(loc, rawUrl).toString();
      return fetchWebMetadataAndText(nextUrl, depth + 1);
    }

    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return null;
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (
      contentType &&
      !contentType.includes("text/") &&
      !contentType.includes("html") &&
      !contentType.includes("xml") &&
      !contentType.includes("json")
    ) {
      await res.body?.cancel().catch(() => {});
      return null;
    }

    const html = await readBoundedText(res, MAX_BODY_SIZE);
    if (!html) return null;

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : "";
    const metaDesc =
      extractMetaTag(html, "name", "description") ||
      extractMetaTag(html, "property", "og:description") ||
      extractMetaTag(html, "name", "twitter:description");
    const ogTitle = extractMetaTag(html, "property", "og:title");
    const ogImage = extractMetaTag(html, "property", "og:image");

    const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    const primaryText = articleMatch ? stripHtml(articleMatch[1]) : "";
    const mainText = mainMatch ? stripHtml(mainMatch[1]) : "";
    const bodyText = (
      primaryText.length > 300
        ? primaryText
        : mainText.length > 300
          ? mainText
          : stripHtml(html)
    ).slice(0, 2600);

    return {
      title: ogTitle || pageTitle,
      description: metaDesc,
      text: bodyText.length > 80 ? bodyText : "",
      rawHtmlSnippet: html.slice(0, 60000),
      ogImage: ogImage || null,
    };
  } catch (_) {
    return null;
  }
}

// ========== 纯 Node RSS / Atom 解析器 ==========
function extractTagText(block, tagNames) {
  for (const tag of tagNames) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, "i");
    const m = block.match(re);
    if (m && m[1]) {
      return decodeHtmlEntities(m[1]).trim();
    }
  }
  return "";
}

function extractAtomLink(block) {
  const linkTags = block.match(/<link\b[^>]*>/gi) || [];
  let fallback = "";
  for (const tag of linkTags) {
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const relMatch = tag.match(/\brel\s*=\s*["']([^"']+)["']/i);
    const rel = relMatch ? relMatch[1].toLowerCase() : "";
    if (!rel || rel === "alternate") return decodeHtmlEntities(hrefMatch[1]).trim();
    if (!fallback) fallback = decodeHtmlEntities(hrefMatch[1]).trim();
  }
  return extractTagText(block, ["link", "guid"]) || fallback;
}

function parseFeedXml(xml) {
  if (!xml) return [];
  const items = [];
  const rssMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  if (rssMatches.length > 0) {
    for (const block of rssMatches) {
      const title = stripHtml(extractTagText(block, ["title"]));
      const link = decodeHtmlEntities(extractTagText(block, ["link", "guid"])).trim();
      const pubRaw = extractTagText(block, ["pubDate", "dc:date", "published", "updated"]);
      const rawBody = extractTagText(block, ["content:encoded", "description", "summary"]);
      const summary = stripHtml(rawBody).slice(0, 2000);
      const ts = pubRaw ? Date.parse(pubRaw) : NaN;
      if (title && /^https?:\/\//i.test(link)) {
        items.push({ title, url: link, publishedAt: Number.isFinite(ts) ? ts : 0, rawBody, summary });
      }
    }
    return items;
  }

  const atomMatches = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  for (const block of atomMatches) {
    const title = stripHtml(extractTagText(block, ["title"]));
    const link = extractAtomLink(block);
    const pubRaw = extractTagText(block, ["published", "updated"]);
    const rawBody = extractTagText(block, ["content", "summary"]);
    const summary = stripHtml(rawBody).slice(0, 2000);
    const ts = pubRaw ? Date.parse(pubRaw) : NaN;
    if (title && /^https?:\/\//i.test(link)) {
      items.push({ title, url: link, publishedAt: Number.isFinite(ts) ? ts : 0, rawBody, summary });
    }
  }
  return items;
}

// ========== GitHub 仓库解析 ==========
function extractGithubRepo(...texts) {
  for (const t of texts) {
    if (!t) continue;
    const m = String(t).match(
      /https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:[/?#)\s"'<>]|$)/i
    );
    if (m) {
      const owner = m[1];
      const repo = m[2].replace(/\.git$/i, "");
      if (
        !["topics", "explore", "marketplace", "orgs", "users", "settings", "sponsors"].includes(
          owner.toLowerCase()
        )
      ) {
        return `${owner}/${repo}`;
      }
    }
  }
  return null;
}

async function fetchGithubReadme(repoFullName) {
  if (!repoFullName) return "";
  const headers = {
    "User-Agent": USER_AGENT,
    Accept: "application/vnd.github+json",
  };
  if (CONFIG.githubToken) {
    headers.Authorization = `Bearer ${CONFIG.githubToken}`;
  }
  const readmeData = await fetchJsonWithRetry(
    `https://api.github.com/repos/${repoFullName}/readme`,
    { headers, timeoutMs: 8000 },
    0
  );
  if (readmeData?.content) {
    try {
      return Buffer.from(readmeData.content, "base64")
        .toString("utf8")
        .replace(/\uFFFD/g, "")
        .slice(0, 2800);
    } catch (_) {}
  }
  return "";
}

async function fetchGithubInfo(repoFullName, prefilled = null) {
  if (!repoFullName) return null;
  if (prefilled && prefilled.repo) {
    const readme = prefilled.readme || (await fetchGithubReadme(prefilled.repo));
    return { ...prefilled, readme };
  }

  const headers = {
    "User-Agent": USER_AGENT,
    Accept: "application/vnd.github+json",
  };
  if (CONFIG.githubToken) {
    headers.Authorization = `Bearer ${CONFIG.githubToken}`;
  }

  const [repoMeta, readme] = await Promise.all([
    fetchJsonWithRetry(`https://api.github.com/repos/${repoFullName}`, { headers, timeoutMs: 8000 }, 1),
    fetchGithubReadme(repoFullName),
  ]);
  if (!repoMeta || repoMeta.message === "Not Found") return null;

  return {
    repo: repoFullName,
    description: repoMeta.description || "",
    language: repoMeta.language || "",
    stars: repoMeta.stargazers_count || 0,
    topics: Array.isArray(repoMeta.topics) ? repoMeta.topics.slice(0, 8) : [],
    homepage: repoMeta.homepage || "",
    readme,
  };
}

// ========== Stage 0: 多源教学案例采集 ==========
const PROJECT_TITLE_REGEX =
  /\b(show hn|launch hn|open[- ]source|interactive|simulator|simulation|visualizer|visualisation|playground|built a|i made|we built|replica|live map|dashboard|toolkit|framework|engine|cli|sdk|agent|canvas|webgl|3d|v1\.0|1\.0|tiny[a-z0-9]+)\b/i;
const PROJECT_URL_REGEX =
  /(github\.com|gitlab\.com|huggingface\.co|\.pages\.dev|\.vercel\.app|\.netlify\.app)/i;
const EXCLUDE_TITLE_REGEX = /^(ask hn:|tell hn:|who is hiring)/i;
const LOW_LEVEL_HN_REGEX =
  /\b(kernel|compiler|c99|cuda|fpga|esp32|bootloader|firmware|assembly|armv8|nvme|btrfs|nt[- ]kernel|simd|rdma)\b/i;
const WEB_OR_AI_ESCAPE_REGEX =
  /\b(web|browser|three|webgl|canvas|agent|mcp|course|tutorial|visualizer|explainer|playground|skill|eval)\b/i;

function isLikelyProject(story, isShowHnSource = false) {
  const title = story?.title || "";
  if (!title) return false;
  if (EXCLUDE_TITLE_REGEX.test(title)) return false;
  // 预过滤明显偏底层的硬核系统/硬件帖（避免挤占 HN 配额）
  if (LOW_LEVEL_HN_REGEX.test(title) && !WEB_OR_AI_ESCAPE_REGEX.test(title)) {
    return false;
  }
  if (isShowHnSource || /^(show hn|launch hn):/i.test(title)) {
    return (story.score || 0) >= CONFIG.minScoreShowHn;
  }
  const hasUrl = Boolean(story.url);
  if (!hasUrl) return false;
  if ((story.score || 0) < CONFIG.minScoreTop) return false;
  return PROJECT_URL_REGEX.test(story.url) || PROJECT_TITLE_REGEX.test(title);
}

async function fetchHNItem(id) {
  return fetchJsonWithRetry(
    `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
    { timeoutMs: 8000 },
    1
  );
}

async function collectHNCandidates() {
  const map = new Map();
  const cutoffEpoch = Math.floor(Date.now() / 1000 - CONFIG.lookbackHours * 3600);

  log("INFO", `Stage 0A: 查询 Hacker News (Show HN + Top Projects, 过去 ${CONFIG.lookbackHours}h)...`);
  const algoliaUrl = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i>${cutoffEpoch},points>=${CONFIG.minScoreShowHn}&hitsPerPage=35`;
  const [algoliaData, showIdsRaw, topIdsRaw] = await Promise.all([
    fetchJsonWithRetry(algoliaUrl, { timeoutMs: 10000 }, 1),
    fetchJsonWithRetry("https://hacker-news.firebaseio.com/v0/showstories.json", { timeoutMs: 10000 }, 1),
    fetchJsonWithRetry("https://hacker-news.firebaseio.com/v0/topstories.json", { timeoutMs: 10000 }, 1),
  ]);

  if (Array.isArray(algoliaData?.hits)) {
    for (const hit of algoliaData.hits) {
      const hnId = Number(hit.objectID);
      if (!hnId) continue;
      const url = hit.url || `https://news.ycombinator.com/item?id=${hnId}`;
      const item = {
        id: String(hnId),
        hnId,
        hnUrl: `https://news.ycombinator.com/item?id=${hnId}`,
        discussUrl: `https://news.ycombinator.com/item?id=${hnId}`,
        title: hit.title || "",
        url,
        score: hit.points || 0,
        comments: hit.num_comments || 0,
        by: hit.author || "",
        time: hit.created_at_i || 0,
        isShowHN: true,
        region: "global",
        sources: ["Hacker News"],
        sourceType: "Show HN (Algolia)",
        feedSummary: "",
      };
      if (isLikelyProject(item, true)) {
        map.set(hnId, item);
      }
    }
  }

  const showIds = Array.isArray(showIdsRaw) ? showIdsRaw.slice(0, 20) : [];
  const topIds = Array.isArray(topIdsRaw) ? topIdsRaw.slice(0, 30) : [];
  const showIdSet = new Set(showIds);
  const fetchIds = Array.from(new Set([...showIds, ...topIds])).filter((id) => !map.has(id));
  const fetchedItems = await mapWithConcurrency(fetchIds, 6, async (id) => fetchHNItem(id));

  for (const story of fetchedItems) {
    if (!story || story.deleted || story.dead || !story.title) continue;
    const isShow = showIdSet.has(story.id) || /^(show hn|launch hn):/i.test(story.title);
    const hnUrl = `https://news.ycombinator.com/item?id=${story.id}`;
    const candidate = {
      id: String(story.id),
      hnId: story.id,
      hnUrl,
      discussUrl: hnUrl,
      title: story.title,
      url: story.url || hnUrl,
      score: story.score || 0,
      comments: story.descendants || 0,
      by: story.by || "",
      time: story.time || 0,
      text: story.text ? stripHtml(story.text).slice(0, 1500) : "",
      kids: Array.isArray(story.kids) ? story.kids : [],
      isShowHN: isShow,
      region: "global",
      sources: ["Hacker News"],
      sourceType: isShow ? "Show HN" : "HN Top",
      feedSummary: "",
    };
    if (isLikelyProject(candidate, isShow)) {
      map.set(story.id, candidate);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => (b.isShowHN ? 100 : 0) + b.score - ((a.isShowHN ? 100 : 0) + a.score))
    .slice(0, 12);
}

async function collectGitHubSearchCandidates() {
  const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);
  const headers = {
    "User-Agent": USER_AGENT,
    Accept: "application/vnd.github+json",
    ...(CONFIG.githubToken ? { Authorization: `Bearer ${CONFIG.githubToken}` } : {}),
  };

  const specs = [
    {
      label: "GitHub FDE与企业智能体交付",
      sourceName: "GitHub",
      region: "global",
      trackHint: "fde",
      q: `agent-eval OR llm-eval OR evals OR guardrail OR ontology OR hitl in:name,description,topics created:>${daysAgo(30)} stars:>=20 archived:false`,
      limit: 7,
    },
    {
      label: "GitHub WorkBuddy与办公提效",
      sourceName: "GitHub",
      region: "global",
      trackHint: "workbuddy",
      q: `workbuddy OR cowork OR feishu OR lark OR office-automation OR meeting-notes in:name,description,topics created:>${daysAgo(45)} stars:>=15 archived:false`,
      limit: 7,
    },
    {
      label: "GitHub AI Coding与Skill工程",
      sourceName: "GitHub",
      region: "global",
      trackHint: "ai_coding",
      q: `claude-code OR codex OR cursor-rules OR agent-skill OR spec-driven OR vibe-coding in:name,description,topics created:>${daysAgo(14)} stars:>=45 archived:false`,
      limit: 6,
    },
    {
      label: "GitHub AI集成K8s云原生",
      sourceName: "GitHub",
      region: "global",
      trackHint: "ai_coding",
      q: `kubernetes-mcp OR k8s-agent OR kubectl-ai OR kubernetes-ai OR k8s-mcp in:name,description,topics created:>${daysAgo(60)} stars:>=15 archived:false`,
      limit: 3,
    },
    {
      label: "GitHub 创意仿真与交互课件",
      sourceName: "GitHub",
      region: "global",
      trackHint: "creative",
      q: `threejs OR webgl OR maplibre OR explainer OR interactive OR playground in:name,description,topics created:>${daysAgo(21)} stars:>=40 archived:false`,
      limit: 6,
    },
    {
      label: "GitHub Edge全栈与MCP微应用",
      sourceName: "GitHub",
      region: "global",
      trackHint: "edge",
      q: `cloudflare-workers OR hono OR mcp-server OR local-first in:name,description,topics created:>${daysAgo(21)} stars:>=45 archived:false`,
      limit: 6,
    },
  ];

  const isLowQualityOrSpamRepo = (r) => {
    const name = String(r?.name || "");
    const fullName = String(r?.full_name || "");
    const desc = String(r?.description || "");
    const lang = String(r?.language || "");
    // 跳过纯合集清单类 awesome- 仓库以及无简介的空仓库
    if (/^awesome[-_]/i.test(name)) return true;
    if (!desc || desc.trim().length < 8) return true;
    // Rust 刷星投毒农场精准指纹（不误杀带真实 Fork/开源协议的项目如 ontology-anything）
    if (
      lang === "Rust" &&
      Number(r.stargazers_count || 0) >= 300 &&
      Number(r.forks_count || 0) <= 2 &&
      (!r.license || r.license.spdx_id === "NOASSERTION")
    ) {
      return true;
    }
    // 过滤越狱/破甲/反检测灰产工具（不适合企业与课程案例）
    if (
      /\b(jailbreak|bypass[-_ ]?jailbreak|prompt[-_ ]?injection[-_ ]?tool)\b|破甲|反检测|过检测/i.test(
        `${name} ${fullName} ${desc}`
      )
    ) {
      return true;
    }
    // 反刷星 / 商业桌面软件破解引流及仿冒垃圾库过滤
    if (
      /\b(snapgene|altair-hyperview|autodesk-|chaos-phoenix|chaos-vray|chaos-cosmos|steinberg-|eve-ng|multi-on|jmp-pro|solidworks|ansys|comsol|catia|cinema-4d|keyshot|crack|keygen|activator|license[-_ ]?key)\b/i.test(
        `${name} ${fullName} ${desc}`
      )
    ) {
      return true;
    }
    if (
      /for Windows desktop|is Autodesk's|from JMP, a SAS company|Chaos Group's|Windows post-processing tool|brings V-Ray to Revit|asset library for 3D content management/i.test(
        desc
      )
    ) {
      return true;
    }
    // 识别近期刷星仿冒库统一模板: "<RepoName>; <lowercase>; <lowercase>"
    if (/^[A-Za-z0-9][A-Za-z0-9 .-]{1,32};\s+[a-z].*;\s+[a-z]/.test(desc)) {
      return true;
    }
    // 过滤明显仿冒知名开源项目的非官方同名仓库
    const owner = fullName.split("/")[0]?.toLowerCase() || "";
    const lowerName = name.toLowerCase();
    if (
      (lowerName === "smolagents" && owner !== "huggingface") ||
      (lowerName === "plandex" && owner !== "plandex-ai") ||
      (lowerName === "opendevin" && !["all-hands-ai", "opendevin"].includes(owner)) ||
      (lowerName === "autogen" && owner !== "microsoft") ||
      (lowerName === "deepeval" && owner !== "confident-ai") ||
      (lowerName === "promptfoo" && owner !== "promptfoo") ||
      (lowerName === "agentops" && owner !== "agentops-ai") ||
      (lowerName === "langfuse-evals" && owner !== "langfuse") ||
      (lowerName === "llama-stack" && owner !== "meta-llama")
    ) {
      return true;
    }
    // 过滤明显纯底层系统/驱动语言（HN 通道仍保留，由 Stage 2 把关）
    if (["C", "C++", "CUDA", "Assembly", "Objective-C++"].includes(lang)) {
      return true;
    }
    return false;
  };

  const settled = await Promise.allSettled(
    specs.map(async (sp) => {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(sp.q)}&sort=stars&order=desc&per_page=15`;
      const data = await fetchJsonWithRetry(url, { headers, timeoutMs: 10000 }, 1);
      const items = Array.isArray(data?.items) ? data.items : [];
      const out = [];
      for (const r of items) {
        if (!r || !r.full_name || r.archived || r.fork) continue;
        if (isLowQualityOrSpamRepo(r)) continue;
        out.push({
          id: `gh:${r.full_name}`,
          hnId: null,
          hnUrl: null,
          discussUrl: null,
          title: `${r.full_name} — ${r.description.slice(0, 90)}`,
          url: r.html_url,
          score: Number(r.stargazers_count || 0),
          comments: Number(r.open_issues_count || 0),
          by: r.owner?.login || "",
          time: r.created_at ? Math.floor(Date.parse(r.created_at) / 1000) : 0,
          isShowHN: false,
          region: sp.region,
          trackHint: sp.trackHint || null,
          sources: [sp.sourceName],
          sourceType: sp.label,
          feedSummary: r.description || "",
          githubInfo: {
            repo: r.full_name,
            description: r.description || "",
            language: r.language || "",
            stars: Number(r.stargazers_count || 0),
            topics: Array.isArray(r.topics) ? r.topics.slice(0, 8) : [],
            homepage: r.homepage || "",
            readme: "",
          },
        });
        if (out.length >= sp.limit) break;
      }
      return out;
    })
  );

  const byRepo = new Map();
  for (const r of settled) {
    if (r.status !== "fulfilled") continue;
    for (const item of r.value) {
      const key = item.githubInfo.repo.toLowerCase();
      if (!byRepo.has(key)) byRepo.set(key, item);
    }
  }
  return Array.from(byRepo.values());
}

async function collectHFSpaceCandidates() {
  const list = await fetchJsonWithRetry(
    "https://huggingface.co/api/spaces?sort=trendingScore&direction=-1&limit=14",
    { headers: { "User-Agent": USER_AGENT }, timeoutMs: 10000 },
    1
  );
  if (!Array.isArray(list)) return [];
  const allowedSdks = new Set(["gradio", "streamlit", "static", "docker"]);
  const out = [];
  for (const sp of list) {
    if (!sp || !sp.id || sp.private) continue;
    if (Number(sp.likes || 0) < 50) continue;
    if (sp.sdk && !allowedSdks.has(String(sp.sdk).toLowerCase())) continue;
    const spaceUrl = `https://huggingface.co/spaces/${sp.id}`;
    const cardTitle = sp.cardData?.title || sp.id;
    const shortDesc = sp.cardData?.short_description || "";
    out.push({
      id: `hf:${sp.id}`,
      hnId: null,
      hnUrl: null,
      discussUrl: spaceUrl,
      title: `${cardTitle} (Hugging Face ${sp.sdk || "Space"})`,
      url: spaceUrl,
      score: Number(sp.likes || 0),
      comments: 0,
      by: sp.author || "",
      time: sp.createdAt ? Math.floor(Date.parse(sp.createdAt) / 1000) : 0,
      isShowHN: false,
      region: "global",
      sources: ["HF Spaces"],
      sourceType: "Hugging Face Spaces",
      repoKeyHint: sp.id.toLowerCase(),
      hfSpaceUrl: spaceUrl,
      feedSummary: shortDesc,
    });
    if (out.length >= 5) break;
  }
  return out;
}

async function collectHFPapersCandidates() {
  const list = await fetchJsonWithRetry(
    "https://huggingface.co/api/daily_papers",
    { headers: { "User-Agent": USER_AGENT }, timeoutMs: 10000 },
    1
  );
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const row of list) {
    const p = row?.paper;
    if (!p || !p.githubRepo) continue;
    const upvotes = Number(p.upvotes || row?.numUpvotes || 0);
    if (upvotes < 15) continue;
    const m = String(p.githubRepo).match(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i);
    if (!m) continue;
    const repo = m[1].replace(/\.git$/i, "");
    const ghUrl = `https://github.com/${repo}`;
    out.push({
      id: `gh:${repo}`,
      hnId: null,
      hnUrl: null,
      discussUrl: p.id ? `https://huggingface.co/papers/${p.id}` : null,
      title: `${p.title || repo} (${repo})`,
      url: ghUrl,
      score: upvotes,
      comments: Number(row?.numComments || 0),
      by: "",
      time: p.publishedAt ? Math.floor(Date.parse(p.publishedAt) / 1000) : 0,
      isShowHN: false,
      region: "global",
      sources: ["HF Papers"],
      sourceType: "Hugging Face Papers",
      feedSummary: String(p.summary || "").slice(0, 1200),
      githubInfo: {
        repo,
        description: String(p.summary || "").slice(0, 260),
        language: "",
        stars: Number(p.githubStars || 0),
        topics: [],
        homepage: p.projectPage || "",
        readme: "",
      },
    });
    if (out.length >= 5) break;
  }
  return out;
}

async function collectLobstersShowCandidates() {
  const list = await fetchJsonWithRetry(
    "https://lobste.rs/t/show.json",
    { headers: { "User-Agent": USER_AGENT }, timeoutMs: 10000 },
    1
  );
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const it of list) {
    if (!it || !it.title || !it.url || !/^https?:\/\//i.test(it.url)) continue;
    if (Number(it.score || 0) < 3) continue;
    out.push({
      id: `lb:${it.short_id || shortHash(it.url)}`,
      hnId: null,
      hnUrl: null,
      discussUrl: it.comments_url || it.short_id_url || it.url,
      title: it.title,
      url: it.url,
      score: Number(it.score || 0),
      comments: Number(it.comment_count || 0),
      by: it.submitter_user?.username || "",
      time: it.created_at ? Math.floor(Date.parse(it.created_at) / 1000) : 0,
      isShowHN: false,
      region: "global",
      sources: ["Lobste.rs"],
      sourceType: "Lobste.rs Show",
      feedSummary: Array.isArray(it.tags) && it.tags.length > 0 ? `标签: ${it.tags.join(", ")}` : "",
    });
    if (out.length >= 5) break;
  }
  return out;
}

async function collectDomesticRssCandidates() {
  const nowMs = Date.now();
  const cutoffMs = nowMs - Math.max(48, CONFIG.lookbackHours) * 3600 * 1000;
  const xml = await fetchTextDirect("https://www.qbitai.com/feed", { timeoutMs: 10000 });
  if (!xml) return { items: [], counts: ["量子位:0"] };

  const filterRe = /开源|GitHub|FDE|前沿部署|前线部署|WorkBuddy|Cowork|Claude Code|Codex|Cursor|Vibe Coding|Agent|智能体|MCP|Skill|飞书|钉钉|办公自动化|评测|本体|可视化|工作流|交互|应用/i;
  const parsed = parseFeedXml(xml);
  const out = [];
  for (const item of parsed) {
    if (item.publishedAt && item.publishedAt < cutoffMs) continue;
    if (!filterRe.test(`${item.title} ${item.summary.slice(0, 300)}`)) continue;
    const norm = normalizeUrl(item.url);
    out.push({
      id: `qb:${shortHash(norm)}`,
      hnId: null,
      hnUrl: null,
      discussUrl: null,
      title: item.title,
      url: item.url,
      score: 0,
      comments: 0,
      by: "",
      time: item.publishedAt ? Math.floor(item.publishedAt / 1000) : 0,
      isShowHN: false,
      region: "cn",
      sources: ["量子位"],
      sourceType: "量子位开源前沿",
      feedSummary: item.summary,
      rawBodyHint: item.rawBody,
    });
    if (out.length >= 3) break;
  }
  return { items: out, counts: [`量子位:${out.length}`] };
}

// ========== 双态去重存储 (v2: published 永久 + scanned TTL/strategy_version) ==========
function parseDateMs(dateStr) {
  const ts = Date.parse(`${String(dateStr || "")}T00:00:00Z`);
  return Number.isFinite(ts) ? ts : 0;
}

function loadSeenStore(seenPath, catalogPath, todayDateStr = getBeijingTimeInfo().dateStr) {
  const store = {
    version: 2,
    policy_version: POLICY_VERSION,
    published: {},
    scanned: {},
  };

  if (fs.existsSync(seenPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(seenPath, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        if (parsed.version === 2 && parsed.published && parsed.scanned) {
          store.published = { ...parsed.published };
          store.scanned = { ...parsed.scanned };
        } else {
          // 兼容旧版扁平格式：shortlisted:true 进 published，其余进 scanned(legacy-v2)
          for (const [k, v] of Object.entries(parsed)) {
            if (!v || typeof v !== "object") continue;
            if (v.shortlisted) {
              store.published[k] = { date: v.date || "", ...(v.url ? { url: v.url } : {}) };
            } else {
              store.scanned[k] = {
                date: v.date || "",
                policy_version: "legacy-v2",
                ...(v.url ? { url: v.url } : {}),
              };
            }
          }
        }
      }
    } catch (_) {}
  }

  // 每次启动都将 projects.json 全量已发布条目注入 published（补齐 item_id / url: / repo:）
  if (catalogPath && fs.existsSync(catalogPath)) {
    try {
      const existingCatalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
      if (Array.isArray(existingCatalog)) {
        for (const p of existingCatalog) {
          const d = p?.date || "";
          if (p?.item_id) store.published[String(p.item_id)] = { date: d };
          if (p?.hn_id) store.published[String(p.hn_id)] = { date: d };
          if (p?.github_repo) {
            store.published[`repo:${String(p.github_repo).toLowerCase()}`] = { date: d };
          }
          if (p?.project_url) {
            store.published[`url:${normalizeUrl(p.project_url)}`] = { date: d };
          }
        }
      }
    } catch (_) {}
  }

  // 清理过期或非当前策略版本的 scanned 记录，释放可重新召回条目
  const todayMs = parseDateMs(todayDateStr) || Date.now();
  const ttlMs = SCANNED_TTL_DAYS * 86400000;
  for (const [k, v] of Object.entries(store.scanned)) {
    const samePolicy = v?.policy_version === POLICY_VERSION;
    const ageMs = todayMs - parseDateMs(v?.date);
    if (!samePolicy || !parseDateMs(v?.date) || ageMs >= ttlMs) {
      delete store.scanned[k];
    }
  }

  return store;
}

function isSeenBlocked(seenStore, item) {
  if (!seenStore) return false;
  const idKey = String(item.id);
  const normUrl = normalizeUrl(item.url);
  const urlKey = `url:${normUrl}`;
  const repoRaw = item.githubInfo?.repo || item.repoKeyHint || "";
  const repoKey = repoRaw ? `repo:${repoRaw.toLowerCase()}` : null;

  const pub = seenStore.published || {};
  if (pub[idKey] || pub[urlKey] || (repoKey && pub[repoKey])) return true;

  const scan = seenStore.scanned || {};
  const scanHit = scan[idKey] || scan[urlKey] || (repoKey ? scan[repoKey] : null);
  if (scanHit && scanHit.policy_version === POLICY_VERSION) return true;
  return false;
}

function saveSeenStore(seenPath, seenStore) {
  fs.mkdirSync(path.dirname(seenPath), { recursive: true });
  const payload = {
    version: 2,
    policy_version: POLICY_VERSION,
    published: seenStore.published || {},
    scanned: seenStore.scanned || {},
  };
  fs.writeFileSync(seenPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
}

function selectStage0PoolByTrack(items, limit) {
  const buckets = new Map();
  for (const t of TRACK_DEFS) buckets.set(t.key, []);
  const other = [];

  for (const item of items) {
    if (item.trackHint && buckets.has(item.trackHint)) {
      buckets.get(item.trackHint).push(item);
    } else {
      other.push(item);
    }
  }

  const sortTrackItems = (arr) =>
    arr.sort((a, b) => {
      const m = (b.sources.length > 1 ? 1000 : 0) - (a.sources.length > 1 ? 1000 : 0);
      if (m !== 0) return m;
      return (b.score || 0) - (a.score || 0) || (b.time || 0) - (a.time || 0);
    });

  for (const arr of buckets.values()) sortTrackItems(arr);
  other.sort((a, b) => {
    const scoreA = (a.sources.length > 1 ? 500 : 0) + (a.isShowHN ? 100 : 0) + Math.min(300, a.score || 0);
    const scoreB = (b.sources.length > 1 ? 500 : 0) + (b.isShowHN ? 100 : 0) + Math.min(300, b.score || 0);
    return scoreB - scoreA;
  });

  const picked = [];
  const pickedSet = new Set();
  const trackCounts = {};

  for (const t of TRACK_DEFS) {
    const arr = buckets.get(t.key) || [];
    let cnt = 0;
    for (const item of arr) {
      if (picked.length >= limit || cnt >= t.reserve) break;
      if (pickedSet.has(item)) continue;
      picked.push(item);
      pickedSet.add(item);
      cnt += 1;
    }
    trackCounts[t.key] = cnt;
  }

  // 用 HN / HF Spaces / Lobste.rs 以及剩余 GitHub 候选补满 limit
  const leftovers = [
    ...other,
    ...TRACK_DEFS.flatMap((t) => buckets.get(t.key) || []),
  ];
  for (const item of leftovers) {
    if (picked.length >= limit) break;
    if (pickedSet.has(item)) continue;
    picked.push(item);
    pickedSet.add(item);
  }

  return { picked, trackCounts };
}

async function collectCandidates(seenStore) {
  const [hnRes, ghRes, hfRes, lbRes] = await Promise.allSettled([
    collectHNCandidates(),
    collectGitHubSearchCandidates(),
    collectHFSpaceCandidates(),
    collectLobstersShowCandidates(),
  ]);

  const rawAll = [];
  const sourceStats = [];

  if (hnRes.status === "fulfilled") {
    sourceStats.push(`HN:${hnRes.value.length}`);
    rawAll.push(...hnRes.value);
  } else {
    sourceStats.push("HN:0");
  }
  if (ghRes.status === "fulfilled") {
    sourceStats.push(`GitHub:${ghRes.value.length}`);
    rawAll.push(...ghRes.value);
  } else {
    sourceStats.push("GitHub:0");
  }
  if (hfRes.status === "fulfilled") {
    sourceStats.push(`HF Spaces:${hfRes.value.length}`);
    rawAll.push(...hfRes.value);
  } else {
    sourceStats.push("HF Spaces:0");
  }
  if (lbRes.status === "fulfilled") {
    sourceStats.push(`Lobste.rs:${lbRes.value.length}`);
    rawAll.push(...lbRes.value);
  } else {
    sourceStats.push("Lobste.rs:0");
  }

  log("INFO", `各来源采集统计: ${sourceStats.join(" | ")}`);

  const byUrl = new Map();
  const byRepo = new Map();
  let skippedSeen = 0;

  for (const item of rawAll) {
    const normUrl = normalizeUrl(item.url);
    const repoKey = (item.githubInfo?.repo || item.repoKeyHint || "").toLowerCase() || null;

    if (!FLAGS.ignoreSeen && isSeenBlocked(seenStore, item)) {
      skippedSeen += 1;
      continue;
    }

    const existing = byUrl.get(normUrl) || (repoKey ? byRepo.get(repoKey) : null);
    if (!existing) {
      byUrl.set(normUrl, item);
      if (repoKey) byRepo.set(repoKey, item);
    } else {
      for (const s of item.sources) {
        if (!existing.sources.includes(s)) existing.sources.push(s);
      }
      if (!existing.trackHint && item.trackHint) existing.trackHint = item.trackHint;
      if (item.hnId && !existing.hnId) {
        existing.hnId = item.hnId;
        existing.hnUrl = item.hnUrl;
        existing.kids = item.kids;
        existing.isShowHN = item.isShowHN;
      }
      if (item.hfSpaceUrl && !existing.hfSpaceUrl) existing.hfSpaceUrl = item.hfSpaceUrl;
      if (item.discussUrl && !existing.discussUrl) existing.discussUrl = item.discussUrl;
      if (item.githubInfo && !existing.githubInfo) {
        existing.githubInfo = item.githubInfo;
        existing.url = item.url;
        existing.title = item.title;
      }
      if (item.region === "cn") existing.region = "cn";
      if ((item.feedSummary || "").length > (existing.feedSummary || "").length) {
        existing.feedSummary = item.feedSummary;
      }
    }
  }

  const limit = FLAGS.limit || CONFIG.maxCandidates;
  const { picked: deduped, trackCounts } = selectStage0PoolByTrack(
    Array.from(new Set(byUrl.values())),
    limit
  );
  const trackSummary = TRACK_DEFS.map((t) => `${t.key}:${trackCounts[t.key] || 0}`).join(" ");

  log(
    "SUCCESS",
    `Stage 0 完成: 原始 ${rawAll.length} 条，跳过历史 ${skippedSeen} 条，分轨保底入池 ${deduped.length} 条 (${trackSummary})`
  );
  return { candidates: deduped, sourceStats };
}

// ========== Stage 1: 上下文富化 ==========
async function enrichCandidate(candidate) {
  let item = { ...candidate };
  let topCommentsText = "";

  // 1) HN 帖子与前排评论
  if (item.hnId) {
    if (!Array.isArray(item.kids) || item.text === undefined) {
      const full = await fetchHNItem(item.hnId);
      if (full) {
        item = {
          ...item,
          text: full.text ? stripHtml(full.text).slice(0, 1500) : "",
          kids: Array.isArray(full.kids) ? full.kids : [],
          comments: full.descendants ?? item.comments,
          by: full.by || item.by,
        };
      }
    }
    const kidIds = (item.kids || []).slice(0, 8);
    const rawComments = await mapWithConcurrency(kidIds, 4, async (cid) => fetchHNItem(cid));
    const validComments = rawComments
      .filter((c) => c && !c.deleted && !c.dead && c.text)
      .map((c) => ({
        by: c.by || "anon",
        isAuthor: Boolean(item.by && c.by === item.by),
        text: stripHtml(c.text).slice(0, 500),
      }));
    validComments.sort((a, b) => (b.isAuthor ? 1 : 0) - (a.isAuthor ? 1 : 0));
    topCommentsText = validComments
      .slice(0, 6)
      .map((c) => `[${c.isAuthor ? "作者补充" : "评论"} @${c.by}]: ${c.text}`)
      .join("\n")
      .slice(0, 1800);
  }

  // 2) Hugging Face Space README
  let hfReadme = "";
  if (String(item.id).startsWith("hf:")) {
    const spaceId = String(item.id).slice(3);
    const rawReadme = await fetchTextDirect(
      `https://huggingface.co/spaces/${spaceId}/raw/main/README.md`,
      { timeoutMs: 8000 }
    );
    if (rawReadme) hfReadme = rawReadme.slice(0, 2200);
  }

  // 3) 网页抓取（如非直接 GitHub 仓库且非 HF Space）
  const isDirectGithub = /^https?:\/\/github\.com\/[^/]+\/[^/#?]+\/?$/i.test(item.url || "");
  const isHfSpace = String(item.id).startsWith("hf:");
  const webMeta =
    isDirectGithub || isHfSpace ? null : await fetchWebMetadataAndText(item.url);

  // 4) 识别并拉取 GitHub 仓库（含从 RSS / 网页源码提取）
  const prefilledRepo = item.githubInfo?.repo || null;
  const detectedRepo =
    prefilledRepo ||
    extractGithubRepo(
      item.url,
      item.text,
      item.rawBodyHint,
      item.feedSummary,
      topCommentsText,
      webMeta?.rawHtmlSnippet,
      webMeta?.text
    );
  const githubInfo = detectedRepo
    ? await fetchGithubInfo(detectedRepo, item.githubInfo)
    : null;

  if (webMeta && webMeta.rawHtmlSnippet) {
    delete webMeta.rawHtmlSnippet;
  }

  // 确定性能力标签检测（用于非盲初筛与前端筛选墙）
  const detectText = [
    item.title || "",
    item.feedSummary || "",
    githubInfo?.description || "",
    (githubInfo?.topics || []).join(" "),
    (githubInfo?.readme || "").slice(0, 1800),
    (item.hfReadme || "").slice(0, 600),
    (webMeta?.text || "").slice(0, 1000),
  ].join("\n");
  const capabilityFlags = [];
  if (/\b(skill\.md|agent[-_ ]skill|claude[-_ ]skill|agents\.md|cursor[-_ ]rules|claude[-_ ]code)\b/i.test(detectText)) {
    capabilityFlags.push("skill");
  }
  if (/\b(mcp|model context protocol|mcp[-_ ]server|excel[-_ ]mcp)\b/i.test(detectText)) {
    capabilityFlags.push("mcp");
  }
  if (/\b(eval|evals|benchmark|sandbox|guardrail|trajectory|hitl|human-in-the-loop|drift)\b/i.test(detectText)) {
    capabilityFlags.push("eval");
  }
  if (/\b(cloudflare|wrangler|hono|pages\.dev|cloudflare[-_ ]workers|cloudflare d1|\bd1\b)\b/i.test(detectText)) {
    capabilityFlags.push("cf-edge");
  }
  if (/\b(kubernetes|k8s|kubectl|helm)\b/i.test(detectText)) {
    capabilityFlags.push("k8s");
  }

  return {
    ...item,
    topCommentsText,
    hfReadme,
    githubInfo,
    webMeta,
    capabilityFlags,
    noCodeRepo: false,
  };
}

// ========== Stage 2 & 3: LLM 调用与成本统计 ==========
const usageTracker = {};

function recordUsage(modelName, usage) {
  if (!usage) return;
  if (!usageTracker[modelName]) {
    usageTracker[modelName] = {
      calls: 0,
      promptTokens: 0,
      outputTokens: 0,
      thoughtsTokens: 0,
    };
  }
  const u = usageTracker[modelName];
  u.calls += 1;
  u.promptTokens += Number(usage.promptTokenCount ?? usage.prompt_tokens ?? 0);
  u.outputTokens += Number(usage.candidatesTokenCount ?? usage.completion_tokens ?? 0);
  u.thoughtsTokens += Number(usage.thoughtsTokenCount ?? 0);
}

function estimateRunCostUsd(tracker = usageTracker) {
  let totalPrompt = 0;
  let totalOutput = 0;
  let totalThoughts = 0;
  let totalUsd = 0;
  const details = [];

  for (const [modelName, u] of Object.entries(tracker)) {
    const isLite = /flash-lite/i.test(modelName);
    const inRate = isLite ? 0.3 : 0.75; // $/1M tokens
    const outRate = isLite ? 2.5 : 3.75; // $/1M tokens (含 thoughts)
    const billableOut = u.outputTokens + u.thoughtsTokens;
    const cost = (u.promptTokens / 1e6) * inRate + (billableOut / 1e6) * outRate;
    totalPrompt += u.promptTokens;
    totalOutput += u.outputTokens;
    totalThoughts += u.thoughtsTokens;
    totalUsd += cost;
    details.push(
      `${modelName}: ${u.calls}次, 输入 ${u.promptTokens}, 输出 ${u.outputTokens}${u.thoughtsTokens ? `+思考 ${u.thoughtsTokens}` : ""} ($${cost.toFixed(4)})`
    );
  }

  const totalTokens = totalPrompt + totalOutput + totalThoughts;
  const summaryText =
    totalTokens > 0
      ? `总计 ${totalTokens.toLocaleString("en-US")} tokens (输入 ${totalPrompt} / 输出 ${totalOutput} / 思考 ${totalThoughts}) · 预估 $${totalUsd.toFixed(4)}`
      : "暂无统计";

  return { totalPrompt, totalOutput, totalThoughts, totalTokens, totalUsd, details, summaryText };
}

function stripMarkdownCodeFence(text) {
  const trimmed = String(text || "").trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

async function callLLM({
  model = null,
  systemPrompt,
  userPrompt,
  responseSchema = null,
  useThinking = false,
}) {
  if (!CONFIG.apiKey) {
    throw new Error("未配置 GEMINI_API_KEY (或 LLM_API_KEY)");
  }

  const targetModel =
    model ||
    (CONFIG.llmProvider === "gemini" ? CONFIG.geminiDeepModel : CONFIG.llmModel);
  const maxRetries = 2;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      let rawText = "";
      if (CONFIG.llmProvider === "gemini") {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;
        const shouldThink =
          useThinking &&
          !/flash-lite/i.test(targetModel) &&
          CONFIG.geminiThinkingLevel &&
          CONFIG.geminiThinkingLevel !== "OFF";
        const body = {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 8192,
            ...(shouldThink
              ? { thinkingConfig: { thinkingLevel: CONFIG.geminiThinkingLevel } }
              : {}),
            ...(responseSchema
              ? { responseMimeType: "application/json", responseSchema }
              : {}),
          },
        };

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": CONFIG.apiKey,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000),
        });

        const resText = await res.text();
        let parsed;
        try {
          parsed = JSON.parse(resText);
        } catch (_) {
          throw { status: res.status, message: `Gemini 非 JSON 响应: ${resText.slice(0, 200)}` };
        }

        if (!res.ok || parsed.error) {
          const msg = parsed.error?.message || `HTTP ${res.status}`;
          throw { status: res.status, message: msg };
        }

        recordUsage(targetModel, parsed.usageMetadata);
        rawText =
          parsed.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      } else {
        const endpoint = `${CONFIG.llmBaseUrl}/chat/completions`;
        const body = {
          model: targetModel,
          temperature: 0.3,
          max_tokens: 8192,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          ...(responseSchema ? { response_format: { type: "json_object" } } : {}),
        };

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${CONFIG.apiKey}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000),
        });

        const resText = await res.text();
        let parsed;
        try {
          parsed = JSON.parse(resText);
        } catch (_) {
          throw { status: res.status, message: `LLM 非 JSON 响应: ${resText.slice(0, 200)}` };
        }

        if (!res.ok || parsed.error) {
          const msg = parsed.error?.message || `HTTP ${res.status}`;
          throw { status: res.status, message: msg };
        }

        recordUsage(targetModel, parsed.usage);
        rawText = parsed.choices?.[0]?.message?.content || "";
      }

      if (!rawText) {
        throw { status: 500, message: "模型返回空内容" };
      }

      if (responseSchema) {
        return JSON.parse(stripMarkdownCodeFence(rawText));
      }
      return rawText.trim();
    } catch (err) {
      const status = err.status || 0;
      if (attempt <= maxRetries) {
        const waitMs = status === 429 ? attempt * 10000 : attempt * 3000;
        log(
          "WARN",
          `LLM 调用异常 (${status || "network"}: ${err.message})，等待 ${waitMs / 1000}s 后重试 (${attempt}/${maxRetries})`
        );
        await new Promise((r) => setTimeout(r, waitMs));
      } else {
        throw new Error(`LLM 调用失败: ${err.message}`);
      }
    }
  }
}

function buildContextSummary(c, compact = false) {
  const lines = [
    `ITEM_ID: ${c.id}`,
    `标题: ${c.title}`,
    `来源: ${(c.sources || [c.sourceType]).join(" + ")} (${c.region === "cn" ? "国内生态" : "全球"}) | 热度: ${c.score || 0} | 评论: ${c.comments || 0}`,
    `链接: ${c.url}`,
  ];
  if (c.trackHint) {
    const t = TRACK_BY_KEY.get(c.trackHint);
    if (t) lines.push(`采集轨道提示: ${t.category}`);
  }
  if (Array.isArray(c.capabilityFlags) && c.capabilityFlags.length > 0) {
    lines.push(`能力特征: ${c.capabilityFlags.join(", ")}`);
  }
  if (c.text) {
    lines.push(`帖子正文: ${c.text.slice(0, compact ? 450 : 1200)}`);
  }
  if (c.feedSummary) {
    lines.push(`摘要提示: ${c.feedSummary.slice(0, compact ? 360 : 1400)}`);
  }
  if (c.githubInfo) {
    lines.push(
      `GitHub: ${c.githubInfo.repo} (⭐${c.githubInfo.stars}, 语言: ${c.githubInfo.language || "未知"}, Topics: ${(c.githubInfo.topics || []).join(",")})`
    );
    if (c.githubInfo.description) {
      lines.push(`GitHub 简介: ${c.githubInfo.description}`);
    }
    if (c.githubInfo.readme) {
      lines.push(`GitHub README 节选:\n${c.githubInfo.readme.slice(0, compact ? 800 : 2800)}`);
    }
  }
  if (c.hfReadme) {
    lines.push(`HF Space README:\n${c.hfReadme.slice(0, compact ? 400 : 1800)}`);
  }
  if (c.webMeta) {
    if (c.webMeta.title) lines.push(`网页标题: ${c.webMeta.title}`);
    if (c.webMeta.description) {
      lines.push(`网页摘要: ${c.webMeta.description}`);
    }
    if (c.webMeta.text) {
      lines.push(`网页正文节选:\n${c.webMeta.text.slice(0, compact ? 600 : 2200)}`);
    }
  }
  if (c.topCommentsText) {
    lines.push(`HN 社区前排讨论:\n${c.topCommentsText.slice(0, compact ? 450 : 1800)}`);
  }
  return lines.join("\n");
}

const SCREENING_SCHEMA = {
  type: "OBJECT",
  properties: {
    items: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          item_id: { type: "STRING" },
          is_project: { type: "BOOLEAN" },
          category: { type: "STRING", enum: CATEGORY_ENUM },
          collection: { type: "STRING", enum: COLLECTION_ENUM },
          archetype: { type: "STRING" },
          course_fit: { type: "INTEGER" },
          has_ai_integration: { type: "BOOLEAN" },
          cool_factor: { type: "INTEGER" },
          reproducibility: { type: "INTEGER" },
          teaching_value: { type: "INTEGER" },
          one_liner: { type: "STRING" },
          tech_stack: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
          reason: { type: "STRING" },
        },
        required: [
          "item_id",
          "is_project",
          "category",
          "collection",
          "archetype",
          "course_fit",
          "has_ai_integration",
          "cool_factor",
          "reproducibility",
          "teaching_value",
          "one_liner",
          "tech_stack",
          "reason",
        ],
      },
    },
  },
  required: ["items"],
};

const DEEP_CARD_SCHEMA = {
  type: "OBJECT",
  properties: {
    title_cn: { type: "STRING" },
    one_liner: { type: "STRING" },
    course_anchor: { type: "STRING" },
    summary: { type: "STRING" },
    architecture_and_stack: { type: "STRING" },
    reusable_skill_or_lab: { type: "STRING" },
    cf_vibe_remix: { type: "STRING" },
    prerequisites_and_redlines: { type: "STRING" },
    remix_ideas: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    difficulty: { type: "STRING", enum: ["入门", "进阶", "挑战"] },
    estimated_hours: { type: "STRING" },
    target_audience: { type: "STRING" },
    learning_outcomes: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    tags: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },
  required: [
    "title_cn",
    "one_liner",
    "course_anchor",
    "summary",
    "architecture_and_stack",
    "reusable_skill_or_lab",
    "cf_vibe_remix",
    "prerequisites_and_redlines",
    "remix_ideas",
    "difficulty",
    "estimated_hours",
    "target_audience",
    "learning_outcomes",
    "tags",
  ],
};

async function screenCandidates(enriched) {
  const systemPrompt = `你是一位面向 AI-Native 独立产品架构师与企业课程主理人（主打 FDE、WorkBuddy 办公提效、AI Coding）的前沿开源项目策展人。你现在拥有每个项目的 README / 正文节选与能力特征标签，请基于真实证据进行严格打分与归类。

### 严格 5 轨枚举（category / collection 必须严格一一对应）
1. **FDE与企业交付** / **FDE 企业智能体交付**：Agent 评测（Evals/Trace/Drift）、HITL 人机中断恢复、Guardrails、企业本体（Ontology/Semantic Layer）、Pilot→Scale 交付沙盒、企业级 AI Agent 工作台。
2. **WorkBuddy与办公提效** / **WorkBuddy 办公提效**：WorkBuddy / Claude Cowork / 飞书/钉钉/企微办公自动化、Excel/文档/PPT/会议纪要 MCP 与 Skill、Skill 安全审计、开放 Agentic Workspace、可迁移办公业务流。**纠偏：API 中转比价/代理池/令牌管理类工具不得归入 WorkBuddy 轨道（应归 Edge全栈微产品 或淘汰）**。
3. **AI Coding与Skill工程** / **AI Coding 工程实战**：Claude Code / Codex / Cursor / OpenCode 工程化实践、\`SKILL.md\` / \`AGENTS.md\` / Spec 驱动开发、多 Agent 协同评审、测试/CDP 质量门禁、**以及明确具备 AI/LLM/MCP/Agent 集成的 K8s/云原生排障项目（纯传统 K8s 工具无 AI 成分一律淘汰，has_ai_integration 设为 false）**。
4. **创意仿真与交互课件** / **创意仿真与交互课件**：Three.js / WebGL / Canvas / MapLibre 微缩仿真、实时公共数据可视化、交互式概念解释器（Interactive Explainers）与闯关教学沙盒。
5. **Edge全栈微产品** / **Edge 全栈微产品**：Cloudflare Workers / D1 / Hono / 本地优先可复刻的轻量微应用、垂类生活工具、通用 MCP 小服务。
6. **其他** / **其他**：不符合上述 5 轨但确属项目的条目。

### 反通胀评分尺（严禁全给 5 分！）
- 每批 12 个候选中，**最多 2–3 个**能拿到 \`5 分\`（真正可直接入课当金案例的标杆项）。
- \`4 分\`：优质、可改造进课程或周末复刻。
- \`3 分\`：有参考启发但改造门槛偏高或仅单点可用。
- \`1–2 分\`：严厉淘汰（越狱/破甲/反检测灰产、OS 内核/编译器/CUDA 算子/多卡训练论文、ESP32 硬件驱动、纯传统无 AI 的 K8s/运维工具、低代码/CRUD 广告、短剧噱头模板、纯 Prompt 合集、商业破解引流）。

### 字段要求
- **course_fit (1-5)**：与 FDE / WorkBuddy / AI Coding / 个人创意探索 4 大目标的贴合度（最核心排序因子）。
- **has_ai_integration (boolean)**：是否真正包含 AI/LLM/Agent/MCP 集成。K8s/云原生类项目必须为 true 才可入围。
- **cool_factor (1-5)**：创意与交互/范式前瞻度。
- **reproducibility (1-5)**：用 Web/TS/Python + Vibe Coding 复刻或课堂运行的容易度（越容易越接近 5）。
- **teaching_value (1-5)**：拆解进课程实验/内训的启发价值。
- **is_project**：只有真正可运行开源仓库、工具、Skill、MCP 或交互 Demo 为 true；纯资讯、论文基准刷榜、越狱工具、破解引流库设为 false。
- **严格依据 README/正文证据打分，原样保留 item_id 字符串**。返回合法 JSON 对象 { "items": [...] }。`;

  const allScreened = [];
  const chunkSize = 12;
  for (let i = 0; i < enriched.length; i += chunkSize) {
    const chunk = enriched.slice(i, i + chunkSize);
    const userPrompt = `请对以下 ${chunk.length} 个多源候选项目进行评估打分，并原样保留每个项目的 item_id：\n\n${chunk
      .map((c, idx) => `--- 候选 ${idx + 1} ---\n${buildContextSummary(c, true)}`)
      .join("\n\n")}`;

    const res = await callLLM({
      model:
        CONFIG.llmProvider === "gemini" ? CONFIG.geminiScreenModel : CONFIG.llmModel,
      systemPrompt,
      userPrompt,
      responseSchema: SCREENING_SCHEMA,
      useThinking: false,
    });

    if (Array.isArray(res?.items)) {
      allScreened.push(...res.items);
    }
  }

  return allScreened;
}

async function generateDeepCard(candidate, screening) {
  const systemPrompt = `你是精通 FDE 企业级 AI 智能体交付、WorkBuddy 办公提效与 AI Coding 的首席课程架构师，正在把开源项目拆解为一份讲师可以直接拿去备课的「**备课工单式案例卡**」。

输出要求：
1. 全部使用简体中文，技术名词保留英文原称（如 SKILL.md、MCP、Cloudflare Workers、D1、HITL、LangGraph、Three.js）。
2. 严禁输出 Markdown 标题 (# ## ###) 或 HTML 标签，在段落中用 **粗体** 强调关键点即可。
3. 严禁编造上下文未提及的数字、作者名或技术细节；严格基于给定上下文分析。
4. 必填的 4 个备课工单核心字段：
   - **course_anchor**（一句话，<=40字）：精准锚定到对应课程模块，例如 "FDE Ch12 真 HITL 中断恢复与评测沙盒"、"WorkBuddy Track C / 选修 E2 三单对账 Skill"、"AI Coding 阶段二 SPEC + 质量门禁"、"创意仿真与交互课件（数字孪生选修）"。
   - **reusable_skill_or_lab**（2-4 句）：说明如何把本项目抽离为可复用的 **Skill / MCP / 课堂实验闭环**（必须写清：输入资料 → 关键步骤 → 可量化验收标准，如有离线 Plan B 思路更好）。
   - **cf_vibe_remix**（2-3 句）：说明如何用 **Cloudflare Workers / Pages + D1 + 现代 Web + Vibe Coding** 在周末做出中文/本土化魔改版或轻量课程沙盒。
   - **prerequisites_and_redlines**（2-3 句）：写清运行前置条件、权限边界、**PII/DLP 数据脱敏风险、HITL 人工确认门禁**，以及按 80/15/5 治理分级的适用建议。
5. **remix_ideas**：给 2-3 条精简可执行的扩展选题。
6. **difficulty**：只能是 "入门"、"进阶" 或 "挑战"；**estimated_hours**：例如 "2-4 小时" 或 "1-2 天"。
7. **tags**：3-6 个简洁标签（不含 # 号）。
返回合法 JSON 对象。`;

  const userPrompt = `初筛信息：
- 赛道类别: ${screening.category}
- 所属合集: ${screening.collection}
- 课程契合度: ${screening.course_fit}/5 | 创意前瞻度: ${screening.cool_factor}/5 | 可复刻性: ${screening.reproducibility}/5 | 教学价值: ${screening.teaching_value}/5
- 能力特征: ${(candidate.capabilityFlags || []).join(", ") || "无"}
- 初筛技术栈: ${(screening.tech_stack || []).join(", ")}

完整项目上下文：
${buildContextSummary(candidate, false)}`;

  return callLLM({
    model:
      CONFIG.llmProvider === "gemini" ? CONFIG.geminiDeepModel : CONFIG.llmModel,
    systemPrompt,
    userPrompt,
    responseSchema: DEEP_CARD_SCHEMA,
    useThinking: true,
  });
}

async function generateDailyOverview(deepEntries, watchlist, candidates) {
  const systemPrompt =
    "你是聚焦创意交互、教学沙盒、Agent/MCP 应用与轻量 Edge 实践的 AI 策展主编。请基于以下今天已完成拆解的精选项目，用简体中文写一段 3-5 句的「今日看点」总览（160-260 字），重点点出其中最令人眼前一亮的创意交互、教学沙盒、Agent/MCP 应用与轻量 Edge 实践主线，直接输出一段连贯文字，不要标题、列表或 HTML。严禁编造未提及的信息。";

  const deepSummaryLines = deepEntries.map((e, i) => {
    const src = (e.candidate.sources || []).join("+");
    return `${i + 1}. 《${e.card.title_cn}》 [${src} · ${e.screening.category} · 酷炫${e.screening.cool_factor}/5] — ${e.card.one_liner}`;
  });
  const watchLines = watchlist.slice(0, 6).map((w) => `- ${w.title || w.candidate?.title}`);

  const userPrompt = `今日精选前沿项目 (${deepEntries.length} 项)：\n${deepSummaryLines.join("\n")}\n\n其余潜力观察项目：\n${watchLines.join("\n") || "无"}\n\n请提炼今天最酷的技术主线与范式演进。`;

  try {
    const text = await callLLM({
      model:
        CONFIG.llmProvider === "gemini" ? CONFIG.geminiDeepModel : CONFIG.llmModel,
      systemPrompt,
      userPrompt,
      useThinking: true,
    });
    return sanitizeMarkdownBlock(text);
  } catch (err) {
    log("WARN", `今日趋势概览生成失败，使用默认描述: ${err.message}`);
    return `今日前沿项目雷达从 ${candidates.length} 个候选中严选了 ${deepEntries.length} 个兼具工程美感与前瞻性的可复刻项目。`;
  }
}

// ========== Stage 4: 生成 Hugo Markdown 与结构化 JSON ==========
function formatStars(n, max = 5) {
  const v = Math.max(1, Math.min(max, Number(n) || 1));
  return "⭐".repeat(v);
}

function buildFileSlug(candidate, card, dateStr) {
  if (candidate.hnId) {
    return `${dateStr}-hn-${candidate.hnId}-${slugify(candidate.title, candidate.id)}`;
  }
  if (String(candidate.id).startsWith("gh:")) {
    const repoSlug = candidate.githubInfo?.repo || candidate.id.slice(3);
    return `${dateStr}-gh-${slugify(repoSlug, candidate.id)}`;
  }
  if (String(candidate.id).startsWith("hf:")) {
    return `${dateStr}-hf-${slugify(candidate.id.slice(3), candidate.id)}`;
  }
  if (String(candidate.id).startsWith("lb:")) {
    return `${dateStr}-lb-${slugify(candidate.title, candidate.id)}`;
  }
  return `${dateStr}-cn-${slugify(candidate.title, candidate.id)}`;
}

function buildProjectMarkdown({ candidate, screening, card, timeInfo, slug }) {
  const title = sanitizeInline(card.title_cn || candidate.title);
  const oneLiner = sanitizeInline(card.one_liner || screening.one_liner);
  const categories = ["项目案例", screening.category || "开源项目"];
  const collections = [screening.collection || "精选项目"];
  const sourceTags = (candidate.sources || []).map((s) =>
    s === "Hacker News" ? "hacker-news" : s
  );
  const tagsSet = new Set([
    ...sourceTags,
    ...(candidate.isShowHN ? ["show-hn"] : []),
    ...(Array.isArray(card.tags) ? card.tags : []),
    ...(Array.isArray(screening.tech_stack) ? screening.tech_stack : []),
  ]);
  const tags = Array.from(tagsSet)
    .map((t) => sanitizeInline(t))
    .filter(Boolean)
    .slice(0, 8);

  const techStack = (
    Array.isArray(screening.tech_stack) && screening.tech_stack.length > 0
      ? screening.tech_stack
      : tags.slice(0, 4)
  ).map((t) => sanitizeInline(t));

  const githubUrl = candidate.githubInfo?.repo
    ? `https://github.com/${candidate.githubInfo.repo}`
    : "";

  const capabilityFlags = Array.isArray(candidate.capabilityFlags)
    ? candidate.capabilityFlags
    : [];
  const ogImage = candidate.webMeta?.ogImage ? String(candidate.webMeta.ogImage).trim() : "";
  const courseFit = Number(screening.course_fit || screening.teaching_value || 4);
  const courseAnchor = sanitizeInline(card.course_anchor || "");

  const frontmatter = [
    "---",
    `title: ${yamlStr(title)}`,
    `date: ${timeInfo.isoTime}`,
    `draft: false`,
    `description: ${yamlStr(oneLiner)}`,
    `categories: [${categories.map(yamlStr).join(", ")}]`,
    `tags: [${tags.map(yamlStr).join(", ")}]`,
    `collections: [${collections.map(yamlStr).join(", ")}]`,
    `params:`,
    `  item_id: ${yamlStr(candidate.id)}`,
    `  sources: [${(candidate.sources || [candidate.sourceType]).map(yamlStr).join(", ")}]`,
    `  region: ${yamlStr(candidate.region || "global")}`,
    ...(candidate.hnId ? [`  hn_id: ${candidate.hnId}`] : []),
    ...(candidate.hnUrl ? [`  hn_url: ${yamlStr(candidate.hnUrl)}`] : []),
    `  project_url: ${yamlStr(candidate.url)}`,
    `  github_repo: ${yamlStr(githubUrl)}`,
    ...(candidate.hnId
      ? [`  hn_score: ${candidate.score || 0}`, `  hn_comments: ${candidate.comments || 0}`]
      : []),
    `  course_fit: ${courseFit}`,
    `  cool_factor: ${screening.cool_factor || 4}`,
    `  reproducibility: ${screening.reproducibility}`,
    `  teaching_value: ${screening.teaching_value}`,
    `  course_anchor: ${yamlStr(courseAnchor)}`,
    `  capability_flags: [${capabilityFlags.map(yamlStr).join(", ")}]`,
    `  og_image: ${yamlStr(ogImage)}`,
    `  archived_legacy: false`,
    `  difficulty: ${yamlStr(card.difficulty || "进阶")}`,
    `  estimated_hours: ${yamlStr(card.estimated_hours || "4-8 小时")}`,
    `  tech_stack: [${techStack.map(yamlStr).join(", ")}]`,
    `  source_type: ${yamlStr((candidate.sources || [candidate.sourceType]).join(" + "))}`,
    `  slug_id: ${yamlStr(slug)}`,
    "---",
    "",
  ].join("\n");

  const safeLink = (u) => String(u || "").replace(/[()]/g, "");
  let hostname = "项目主页";
  try {
    hostname = new URL(candidate.url).hostname.replace(/^www\./, "");
  } catch (_) {}

  const sourcesBadge = (candidate.sources || [candidate.sourceType])
    .map((s) => `\`${s}\``)
    .join(" + ");

  const metaRows = [
    `| 维度 | 信息 |`,
    `|------|------|`,
    `| **发现来源** | ${sourcesBadge}${candidate.sources?.length > 1 ? " · 🔥 **多源共振**" : ""} |`,
    `| **原项目地址** | [${hostname}](${safeLink(candidate.url)}) |`,
    ...(candidate.hnUrl
      ? [
          `| **HN 讨论帖** | [HN #${candidate.hnId}](${safeLink(candidate.hnUrl)}) (${candidate.score || 0} 分 · 💬 ${candidate.comments || 0} 条) |`,
        ]
      : []),
    ...(candidate.discussUrl && candidate.discussUrl !== candidate.hnUrl && candidate.discussUrl !== candidate.url
      ? [`| **社区讨论** | [查看讨论](${safeLink(candidate.discussUrl)}) (${candidate.score || 0} 分 · 💬 ${candidate.comments || 0} 条) |`]
      : []),
    ...(githubUrl
      ? [
          `| **GitHub 仓库** | [${candidate.githubInfo.repo}](${safeLink(githubUrl)}) (⭐ ${candidate.githubInfo.stars || 0}) |`,
        ]
      : []),
    ...(candidate.hfSpaceUrl && candidate.hfSpaceUrl !== candidate.url
      ? [`| **在线 Demo** | [Hugging Face Space](${safeLink(candidate.hfSpaceUrl)}) |`]
      : []),
    `| **课程契合** | ${formatStars(courseFit)} (${courseFit}/5) |`,
    `| **创意前瞻** | ${formatStars(screening.cool_factor || 4)} (${screening.cool_factor || 4}/5) |`,
    `| **可复刻性** | ${formatStars(screening.reproducibility)} (${screening.reproducibility}/5) |`,
    `| **教学价值** | ${formatStars(screening.teaching_value)} (${screening.teaching_value}/5) |`,
    `| **难度与课时** | ${sanitizeInline(card.difficulty || "进阶")} · 预计 ${sanitizeInline(card.estimated_hours || "4-8 小时")} |`,
    `| **核心技术栈** | ${techStack.map((t) => `\`${t}\``).join(" · ") || "待补充"} |`,
  ];

  const remixList = (card.remix_ideas || [])
    .map((idea, i) => `${i + 1}. ${sanitizeMarkdownBlock(idea)}`)
    .join("\n");
  const outcomeList = (card.learning_outcomes || [])
    .map((o) => `- ${sanitizeMarkdownBlock(o)}`)
    .join("\n");

  const body = [
    `> **一句话定位**：${oneLiner}`,
    "",
    ...metaRows,
    "",
    "## 🎯 适配课程与模块锚点",
    "",
    courseAnchor
      ? `- **建议入课位置**：**${courseAnchor}**\n- **适合学员**：${sanitizeInline(card.target_audience || "具备基础 AI/开发经验的学员")}`
      : `- **适合学员**：${sanitizeInline(card.target_audience || "具备基础 AI/开发经验的学员")}`,
    "",
    "## ✨ 项目概览与核心技术",
    "",
    sanitizeMarkdownBlock(card.summary),
    "",
    sanitizeMarkdownBlock(card.architecture_and_stack),
    "",
    "## 🧪 可复用 Skill / MCP 与实验设计",
    "",
    sanitizeMarkdownBlock(card.reusable_skill_or_lab || "可抽取核心能力封装为标准 SKILL.md 或 MCP 实验单元，并配套离线验收样本。"),
    "",
    "## ⚡ 周末 CF + Vibe Coding 复刻路径",
    "",
    sanitizeMarkdownBlock(card.cf_vibe_remix || "可基于 Cloudflare Workers + D1 + 现代 Web 前端进行轻量化本土复刻。"),
    "",
    "## 🛡️ 门槛与企业安全红线",
    "",
    sanitizeMarkdownBlock(card.prerequisites_and_redlines || "企业内训使用前需核验数据脱敏、最小权限与 HITL 人工确认门禁。"),
    "",
    "## 📚 拓展灵感与学习收获",
    "",
    ...(remixList ? ["**延伸选题**：", "", remixList, ""] : []),
    ...(outcomeList ? ["**核心学习收获**：", "", outcomeList, ""] : []),
  ].join("\n");

  return frontmatter + body;
}

function classifyDigestSection(entry) {
  const cat = entry.screening.category || "";
  if (
    cat === "FDE与企业交付" ||
    cat === "WorkBuddy与办公提效" ||
    cat === "AI Coding与Skill工程"
  ) {
    return "course_core";
  }
  if (cat === "创意仿真与交互课件") {
    return "creative_labs";
  }
  return "edge_tools";
}

function renderDigestSection(heading, entries, startNum) {
  if (!entries || entries.length === 0) return { lines: [], nextNum: startNum };
  const lines = [`## ${heading}`, ""];
  let num = startNum;

  for (const entry of entries) {
    const { candidate, screening, card, fileSlug } = entry;
    const title = sanitizeInline(card.title_cn || candidate.title);
    const sourcesBadge = (candidate.sources || [candidate.sourceType])
      .map((s) => `\`${s}\``)
      .join(" + ");
    const resonance = (candidate.sources || []).length > 1 ? " · 🔥 **多源共振**" : "";
    const techStackFormatted =
      (screening.tech_stack || [])
        .slice(0, 5)
        .map((t) => `\`${sanitizeInline(t)}\``)
        .join(" · ") || "待补充";
    const summaryParagraph = sanitizeMarkdownBlock(card.summary || card.one_liner || "");
    const firstRemix = sanitizeInline(
      (card.remix_ideas || [])[0] || "适合作为课程实战案例拆解"
    );

    const safeUrl = String(candidate.url || "").replace(/[()]/g, "");
    let host = "项目主页";
    try {
      host = new URL(safeUrl).hostname.replace(/^www\./, "");
    } catch (_) {}

    const links = [
      `[完整拆解 →](/projects/${fileSlug}/)`,
      `[项目主页 (${host})](${safeUrl})`,
    ];
    if (candidate.hnUrl) {
      links.push(`[HN (${candidate.score || 0}⭐/${candidate.comments || 0}💬)](${String(candidate.hnUrl).replace(/[()]/g, "")})`);
    } else if (candidate.discussUrl && candidate.discussUrl !== candidate.url) {
      links.push(`[社区 (${candidate.score || 0}⭐)](${String(candidate.discussUrl).replace(/[()]/g, "")})`);
    }
    if (candidate.githubInfo?.repo && !safeUrl.includes(candidate.githubInfo.repo)) {
      links.push(`[GitHub (${candidate.githubInfo.stars || 0}⭐)](https://github.com/${candidate.githubInfo.repo})`);
    }
    if (candidate.hfSpaceUrl && candidate.hfSpaceUrl !== safeUrl) {
      links.push(`[在线 Demo (HF Space)](${String(candidate.hfSpaceUrl || "").replace(/[()]/g, "")})`);
    }

    lines.push(
      `### ${num}. [${title}](/projects/${fileSlug}/)`,
      "",
      `**来源**: ${sourcesBadge}${resonance} · **合集**: 「${sanitizeInline(screening.collection || "精选项目")}」 · **评分**: 酷炫 ${screening.cool_factor || 4}/5 · 可复刻 ${screening.reproducibility}/5 · 教学 ${screening.teaching_value}/5 · ${sanitizeInline(card.difficulty || "进阶")}（${sanitizeInline(card.estimated_hours || "4-8 小时")}）  `,
      `**链接**: ${links.join(" · ")}`,
      "",
      summaryParagraph,
      "",
      `**核心技术栈**：${techStackFormatted}  `,
      `**实验拓展灵感**：${firstRemix}`,
      "",
      "---",
      ""
    );
    num += 1;
  }

  return { lines, nextNum: num };
}

function buildDigestMarkdown({
  timeInfo,
  dailyOverview,
  candidates,
  screenedMap,
  deepEntries,
  modelLabel,
  sourceStats,
  usageSummary,
}) {
  const { dateStr, isoTime, displayTime } = timeInfo;
  const overviewText =
    dailyOverview ||
    "今日项目雷达汇集了多源 AI 应用、国内开源与交互工程案例，详情见下方拆解。";
  const firstSentence = overviewText.split(/[。！？]/)[0] || overviewText.slice(0, 90);

  const tagCounts = new Map();
  for (const e of deepEntries) {
    for (const t of [...(e.card.tags || []), ...(e.screening.tech_stack || [])]) {
      const clean = sanitizeInline(t);
      if (!clean) continue;
      tagCounts.set(clean, (tagCounts.get(clean) || 0) + 1);
    }
  }
  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([t]) => t);
  const allTags = Array.from(new Set([...topTags, "project-radar"]));

  const frontmatter = [
    "---",
    `title: ${yamlStr(`AI 与课程项目雷达: ${dateStr}`)}`,
    `date: ${isoTime}`,
    `draft: false`,
    `description: ${yamlStr(firstSentence)}`,
    `categories: ["每日雷达"]`,
    `tags: [${allTags.map(yamlStr).join(", ")}]`,
    "---",
    "",
  ].join("\n");

  const lines = [
    frontmatter,
    `**生成时间**: ${displayTime}  `,
    `**信息源覆盖**: GitHub 5轨（FDE / WorkBuddy / AI Coding+AI-K8s / 创意仿真 / Edge） · Hacker News (Show HN) · Hugging Face Spaces · Lobste.rs  `,
    `**AI 编排**: ${modelLabel}`,
    "",
    "## 📝 今日看点",
    "",
    overviewText,
    "",
    "<!--more-->",
    "",
  ];

  const grouped = {
    course_core: [],
    creative_labs: [],
    edge_tools: [],
  };
  for (const entry of deepEntries) {
    grouped[classifyDigestSection(entry)].push(entry);
  }

  let nextNum = 1;
  for (const [heading, list] of [
    ["🎯 FDE、AI Coding 与 WorkBuddy 办公提效", grouped.course_core],
    ["🎨 创意仿真、可视化与交互课件", grouped.creative_labs],
    ["🚀 轻量 Edge 全栈与个人微产品", grouped.edge_tools],
  ]) {
    const rendered = renderDigestSection(heading, list, nextNum);
    lines.push(...rendered.lines);
    nextNum = rendered.nextNum;
  }

  const deepIdSet = new Set(deepEntries.map((e) => String(e.candidate.id)));
  const watchlist = candidates.filter((c) => {
    if (deepIdSet.has(String(c.id))) return false;
    const s = screenedMap.get(String(c.id));
    return s && s.is_project;
  });

  if (watchlist.length > 0) {
    lines.push("## ⚡ 更多潜力项目速览", "");
    for (const c of watchlist) {
      const s = screenedMap.get(String(c.id));
      const srcLabel = (c.sources || [c.sourceType]).join(" + ");
      let host = "项目链接";
      try {
        host = new URL(c.url).hostname.replace(/^www\./, "");
      } catch (_) {}
      const hnPart = c.hnUrl ? ` · [HN](${c.hnUrl})` : "";
      lines.push(
        `- **${sanitizeInline(c.title)}**（\`${srcLabel}\`）— ${sanitizeInline(s.one_liner)}（教学 ${s.teaching_value}/5 · 可复刻 ${s.reproducibility}/5）· [${host}](${c.url})${hnPart}`
      );
    }
    lines.push("", "---", "");
  }

  const projectCount = candidates.filter((c) => screenedMap.get(String(c.id))?.is_project).length;
  lines.push(
    "## 📊 本期采集与成本统计",
    "",
    "| 指标 | 数值 |",
    "|------|------|",
    `| 多源有效候选（去重后） | ${candidates.length} 项 |`,
    `| 识别为具体项目 | ${projectCount} 项 |`,
    `| 深度拆解入库 | ${deepEntries.length} 项 |`,
    `| 采集通道概况 | ${(sourceStats || []).join(" · ") || "多源采集"} |`,
    `| 驱动模型 | ${modelLabel} |`,
    `| Gemini Token 与成本 | ${usageSummary || "暂无统计"} |`,
    "",
    `*本报告由 HuaQloud AI 与课程项目雷达自动跨源扫描、拆解并生成 (${modelLabel})*`,
    ""
  );

  return lines.join("\n");
}

function writeCatalogAndPosts({
  baseDir,
  timeInfo,
  candidates,
  screenedMap,
  deepEntries,
  dailyOverview,
  modelLabel,
  sourceStats,
  usageSummary,
}) {
  const projectsDir = path.join(baseDir, "content", "projects");
  const digestsDir = path.join(baseDir, "content", "digests");
  const dataDir = path.join(baseDir, "data");
  const staticApiDir = path.join(baseDir, "static", "api");

  fs.mkdirSync(projectsDir, { recursive: true });
  fs.mkdirSync(digestsDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(staticApiDir, { recursive: true });

  const writtenFiles = [];
  const newCatalogEntries = [];

  for (const entry of deepEntries) {
    const filePath = path.join(projectsDir, `${entry.fileSlug}.md`);
    const md = buildProjectMarkdown({
      candidate: entry.candidate,
      screening: entry.screening,
      card: entry.card,
      timeInfo,
      slug: entry.fileSlug,
    });
    fs.writeFileSync(filePath, md, "utf8");
    writtenFiles.push(filePath);

    newCatalogEntries.push({
      item_id: String(entry.candidate.id),
      ...(entry.candidate.hnId ? { hn_id: entry.candidate.hnId } : {}),
      sources: entry.candidate.sources || [entry.candidate.sourceType],
      region: entry.candidate.region || "global",
      date: timeInfo.dateStr,
      slug: entry.fileSlug,
      permalink: `/projects/${entry.fileSlug}/`,
      title: entry.candidate.title,
      title_cn: entry.card.title_cn,
      one_liner: entry.card.one_liner,
      category: entry.screening.category,
      collection: entry.screening.collection,
      archetype: entry.screening.archetype || null,
      course_fit: Number(entry.screening.course_fit || entry.screening.teaching_value || 4),
      course_anchor: sanitizeInline(entry.card.course_anchor || ""),
      capability_flags: Array.isArray(entry.candidate.capabilityFlags)
        ? entry.candidate.capabilityFlags
        : [],
      og_image: entry.candidate.webMeta?.ogImage ? String(entry.candidate.webMeta.ogImage).trim() : "",
      archived_legacy: false,
      cool_factor: entry.screening.cool_factor || 4,
      reproducibility: entry.screening.reproducibility,
      teaching_value: entry.screening.teaching_value,
      difficulty: entry.card.difficulty,
      estimated_hours: entry.card.estimated_hours,
      tech_stack: entry.screening.tech_stack || [],
      tags: entry.card.tags || [],
      remix_ideas: entry.card.remix_ideas || [],
      learning_outcomes: entry.card.learning_outcomes || [],
      hn_score: entry.candidate.score || 0,
      hn_comments: entry.candidate.comments || 0,
      hn_url: entry.candidate.hnUrl || null,
      project_url: entry.candidate.url,
      github_repo: entry.candidate.githubInfo?.repo || null,
      github_stars: entry.candidate.githubInfo?.stars || null,
    });
  }

  const digestPath = path.join(digestsDir, `${timeInfo.dateStr}-course-radar.md`);
  const digestMd = buildDigestMarkdown({
    timeInfo,
    dailyOverview,
    candidates,
    screenedMap,
    deepEntries,
    modelLabel,
    sourceStats,
    usageSummary,
  });
  fs.writeFileSync(digestPath, digestMd, "utf8");
  writtenFiles.push(digestPath);

  const catalogPath = path.join(dataDir, "projects.json");
  let existingCatalog = [];
  if (fs.existsSync(catalogPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
      if (Array.isArray(parsed)) existingCatalog = parsed;
    } catch (_) {}
  }

  const mergedMap = new Map();
  for (const item of [...newCatalogEntries, ...existingCatalog]) {
    if (!item) continue;
    const key = String(item.item_id || item.hn_id || item.slug || "");
    if (key && !mergedMap.has(key)) {
      mergedMap.set(key, item);
    }
  }
  const mergedCatalog = Array.from(mergedMap.values()).sort(
    (a, b) =>
      String(b.date || "").localeCompare(String(a.date || "")) ||
      (b.hn_score || 0) - (a.hn_score || 0)
  );

  const catalogJson = JSON.stringify(mergedCatalog, null, 2) + "\n";
  fs.writeFileSync(catalogPath, catalogJson, "utf8");
  fs.writeFileSync(path.join(staticApiDir, "projects.json"), catalogJson, "utf8");

  const seenPath = path.join(dataDir, "seen-ids.json");
  const seenStore = loadSeenStore(seenPath, catalogPath, timeInfo.dateStr);
  const shortlistedIds = new Set(deepEntries.map((e) => String(e.candidate.id)));
  for (const c of candidates) {
    const idKey = String(c.id);
    const norm = normalizeUrl(c.url);
    const urlKey = `url:${norm}`;
    const repoRaw = c.githubInfo?.repo || c.repoKeyHint || "";
    const repoKey = repoRaw ? `repo:${repoRaw.toLowerCase()}` : null;

    if (shortlistedIds.has(idKey)) {
      seenStore.published[idKey] = { date: timeInfo.dateStr, url: norm };
      seenStore.published[urlKey] = { date: timeInfo.dateStr };
      if (repoKey) seenStore.published[repoKey] = { date: timeInfo.dateStr };
      delete seenStore.scanned[idKey];
      delete seenStore.scanned[urlKey];
      if (repoKey) delete seenStore.scanned[repoKey];
    } else if (!seenStore.published[idKey] && !seenStore.published[urlKey] && !(repoKey && seenStore.published[repoKey])) {
      seenStore.scanned[idKey] = {
        date: timeInfo.dateStr,
        policy_version: POLICY_VERSION,
        url: norm,
      };
      seenStore.scanned[urlKey] = {
        date: timeInfo.dateStr,
        policy_version: POLICY_VERSION,
      };
      if (repoKey) {
        seenStore.scanned[repoKey] = {
          date: timeInfo.dateStr,
          policy_version: POLICY_VERSION,
        };
      }
    }
  }
  saveSeenStore(seenPath, seenStore);

  return {
    writtenFiles,
    catalogCount: mergedCatalog.length,
    seenCount:
      Object.keys(seenStore.published).length + Object.keys(seenStore.scanned).length,
  };
}

// ========== Stage 2: 轨道配额挑选器 ==========
function isK8sWithoutAI(candidate, screening) {
  const isK8s =
    (candidate.capabilityFlags || []).includes("k8s") ||
    /\b(kubernetes|k8s|kubectl|helm)\b/i.test(
      `${candidate.title || ""} ${candidate.githubInfo?.description || ""}`
    );
  return isK8s && screening.has_ai_integration === false;
}

function selectShortlistByTrack(enriched, screenedMap, targetCount = CONFIG.maxDeepProjects) {
  const eligible = enriched
    .filter((c) => {
      const s = screenedMap.get(String(c.id));
      if (!s || s.is_project !== true) return false;
      if (isK8sWithoutAI(c, s)) return false;
      const courseFit = Number(s.course_fit || 0);
      const cool = Number(s.cool_factor || 0);
      return (
        Number(s.reproducibility || 0) >= CONFIG.minReproScore &&
        Number(s.teaching_value || 0) >= CONFIG.minTeachingScore &&
        courseFit >= 3 &&
        (cool >= 4 || courseFit >= 4)
      );
    })
    .map((c) => {
      const s = screenedMap.get(String(c.id));
      const weighted =
        Number(s.course_fit || 0) * 3.0 +
        Number(s.teaching_value || 0) * 2.0 +
        Number(s.cool_factor || 0) * 1.5 +
        Number(s.reproducibility || 0) * 1.5 +
        ((c.sources || []).length > 1 ? 1.5 : 0);
      const track = TRACK_BY_CATEGORY.get(s.category);
      return {
        candidate: c,
        screening: s,
        trackKey: track ? track.key : "other",
        owner: c.githubInfo?.repo ? c.githubInfo.repo.split("/")[0].toLowerCase() : null,
        weighted,
      };
    })
    .sort((a, b) => b.weighted - a.weighted || (b.candidate.score || 0) - (a.candidate.score || 0));

  const picked = [];
  const pickedIds = new Set();
  const trackCounts = {};
  const ownerTrackCount = new Map();
  const ownerTotalCount = new Map();

  const canPick = (row, enforceMax = true) => {
    if (pickedIds.has(String(row.candidate.id))) return false;
    const t = TRACK_BY_KEY.get(row.trackKey);
    const curTrackCnt = trackCounts[row.trackKey] || 0;
    if (enforceMax && t && curTrackCnt >= t.max) return false;
    if (row.owner) {
      const otKey = `${row.owner}::${row.trackKey}`;
      if ((ownerTrackCount.get(otKey) || 0) >= 1) return false;
      if ((ownerTotalCount.get(row.owner) || 0) >= 2) return false;
    }
    return true;
  };

  const take = (row) => {
    picked.push(row.candidate);
    pickedIds.add(String(row.candidate.id));
    trackCounts[row.trackKey] = (trackCounts[row.trackKey] || 0) + 1;
    if (row.owner) {
      const otKey = `${row.owner}::${row.trackKey}`;
      ownerTrackCount.set(otKey, (ownerTrackCount.get(otKey) || 0) + 1);
      ownerTotalCount.set(row.owner, (ownerTotalCount.get(row.owner) || 0) + 1);
    }
  };

  for (const t of TRACK_DEFS) {
    if (!t.min) continue;
    for (const row of eligible) {
      if (picked.length >= targetCount) break;
      if ((trackCounts[t.key] || 0) >= t.min) break;
      if (row.trackKey !== t.key) continue;
      if (canPick(row, true)) take(row);
    }
  }

  for (const row of eligible) {
    if (picked.length >= targetCount) break;
    if (canPick(row, true)) take(row);
  }

  for (const row of eligible) {
    if (picked.length >= targetCount) break;
    if (canPick(row, false)) take(row);
  }

  return { shortlisted: picked, trackCounts };
}

// ========== 离线自检 (--mock-test) ==========
function runMockTest() {
  console.log("🧪 运行离线多源生成与 v3 轨道配额自检 (--mock-test)...");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "hn-radar-test-"));
  try {
    const timeInfo = getBeijingTimeInfo(new Date("2027-01-01T01:15:00Z"));
    if (!timeInfo.isoTime.endsWith("+08:00")) {
      throw new Error(`北京时间格式异常: ${timeInfo.isoTime}`);
    }

    const mkGh = (id, repo, trackHint, k8s = false) => ({
      id: `gh:${repo}`,
      hnId: null,
      hnUrl: null,
      title: `${repo} — sample`,
      url: `https://github.com/${repo}`,
      score: 120,
      comments: 10,
      isShowHN: false,
      region: "global",
      trackHint,
      sources: ["GitHub"],
      sourceType: "GitHub",
      capabilityFlags: k8s ? ["k8s"] : ["skill"],
      githubInfo: { repo, stars: 120, language: "TypeScript", topics: [] },
      webMeta: { ogImage: "https://example.com/preview.png" },
    });

    const cFde = mkGh("1", "org-a/fde-eval", "fde");
    const cWb = mkGh("2", "org-a/wb-office", "workbuddy");
    const cCode = mkGh("3", "org-b/ai-coding", "ai_coding");
    const cK8sNoAi = mkGh("4", "org-c/plain-k8s", "ai_coding", true);
    const cCreative = mkGh("5", "org-d/tiny-sim", "creative");
    const cEdge = mkGh("6", "org-e/cf-app", "edge");

    const mkScr = (c, category, collection, fit, hasAi = true) => ({
      item_id: c.id,
      is_project: true,
      category,
      collection,
      archetype: c.trackHint,
      course_fit: fit,
      has_ai_integration: hasAi,
      cool_factor: 4,
      reproducibility: 4,
      teaching_value: 4,
      one_liner: `${category} 示例`,
      tech_stack: ["TypeScript"],
      reason: "test",
    });

    const sFde = mkScr(cFde, "FDE与企业交付", "FDE 企业智能体交付", 5);
    const sWb = mkScr(cWb, "WorkBuddy与办公提效", "WorkBuddy 办公提效", 5);
    const sCode = mkScr(cCode, "AI Coding与Skill工程", "AI Coding 工程实战", 5);
    const sK8s = mkScr(cK8sNoAi, "AI Coding与Skill工程", "AI Coding 工程实战", 5, false);
    const sCreative = mkScr(cCreative, "创意仿真与交互课件", "创意仿真与交互课件", 4);
    const sEdge = mkScr(cEdge, "Edge全栈微产品", "Edge 全栈微产品", 4);

    const screenedMap = new Map([
      [cFde.id, sFde],
      [cWb.id, sWb],
      [cCode.id, sCode],
      [cK8sNoAi.id, sK8s],
      [cCreative.id, sCreative],
      [cEdge.id, sEdge],
    ]);

    const { shortlisted } = selectShortlistByTrack(
      [cFde, cWb, cCode, cK8sNoAi, cCreative, cEdge],
      screenedMap,
      6
    );
    if (shortlisted.includes(cK8sNoAi)) throw new Error("纯传统 K8s(无 AI) 未被拦截");
    if (shortlisted.length !== 5) throw new Error(`轨道挑选数量异常: ${shortlisted.length}`);
    if (!shortlisted.includes(cFde) || !shortlisted.includes(cWb)) {
      throw new Error("同组织跨轨双优项目被误杀");
    }

    const mkCard = (c, s) => ({
      title_cn: `${s.category} 样板`,
      one_liner: s.one_liner,
      course_anchor: "FDE Ch12 真 HITL 沙盒",
      summary: "核心能力拆解。",
      architecture_and_stack: "TypeScript + Workers。",
      reusable_skill_or_lab: "输入 CSV -> 步骤 1 校验 -> 误差 0.00。",
      cf_vibe_remix: "Workers + D1 2 小时跑通。",
      prerequisites_and_redlines: "敏感列脱敏 + HITL 确认门。",
      remix_ideas: ["扩展选题 1"],
      difficulty: "进阶",
      estimated_hours: "2-4 小时",
      target_audience: "学员",
      learning_outcomes: ["掌握核心流程"],
      tags: ["Skill", "MCP"],
    });

    const deepEntries = shortlisted.map((c) => {
      const s = screenedMap.get(c.id);
      const card = mkCard(c, s);
      return { candidate: c, screening: s, card, fileSlug: buildFileSlug(c, card, timeInfo.dateStr) };
    });

    const result = writeCatalogAndPosts({
      baseDir: tmpDir,
      timeInfo,
      candidates: [cFde, cWb, cCode, cK8sNoAi, cCreative, cEdge],
      screenedMap,
      deepEntries,
      dailyOverview: "今日雷达精选 5 轨备课案例。",
      modelLabel: "mock",
      sourceStats: ["GitHub:6"],
      usageSummary: "mock",
    });

    const seenPath = path.join(tmpDir, "data", "seen-ids.json");
    const rawSeen = JSON.parse(fs.readFileSync(seenPath, "utf8"));
    if (rawSeen.version !== 2 || !rawSeen.published["repo:org-a/fde-eval"]) {
      throw new Error("seen-ids v2 格式或 repo: 键缺失");
    }
    for (const k of Object.keys(rawSeen.scanned)) {
      rawSeen.scanned[k].policy_version = "old-v2";
    }
    fs.writeFileSync(seenPath, JSON.stringify(rawSeen), "utf8");
    const reloaded = loadSeenStore(seenPath, path.join(tmpDir, "data", "projects.json"), timeInfo.dateStr);
    if (!isSeenBlocked(reloaded, cFde)) throw new Error("已发布项目未被永久拦截");
    if (isSeenBlocked(reloaded, cK8sNoAi)) throw new Error("旧策略 scanned 项目未被释放召回");

    const digestFile = path.join(tmpDir, "content", "digests", `${timeInfo.dateStr}-course-radar.md`);
    const digestText = fs.readFileSync(digestFile, "utf8");
    if (!digestText.includes("## 🎯 FDE、AI Coding 与 WorkBuddy 办公提效")) {
      throw new Error("主课程分组标题缺失");
    }
    const projFile = path.join(tmpDir, "content", "projects", `${deepEntries[0].fileSlug}.md`);
    const projText = fs.readFileSync(projFile, "utf8");
    if (!projText.includes("## 🎯 适配课程与模块锚点") || !projText.includes("## 🧪 可复用 Skill / MCP 与实验设计")) {
      throw new Error("备课工单式案例卡板块缺失");
    }
    console.log(
      `✅ v3 离线自检通过: 生成 ${result.writtenFiles.length} 个文件，轨道配额/同组织跨轨/K8s无AI拦截/双态去重/工单卡全部校验通过`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ========== 主流程 ==========
async function main() {
  if (FLAGS.mockTest) {
    runMockTest();
    return;
  }

  const startMs = Date.now();
  const timeInfo = getBeijingTimeInfo();
  const modelLabel =
    CONFIG.llmProvider === "gemini"
      ? `Gemini (初筛: ${CONFIG.geminiScreenModel} / 拆解: ${CONFIG.geminiDeepModel}, thinking=${CONFIG.geminiThinkingLevel})`
      : `OpenAI-Compat (${CONFIG.llmModel})`;

  log("INFO", `========== 启动多源 AI 与课程项目雷达 (${timeInfo.displayTime}) ==========`);
  if (FLAGS.dryRun) {
    log("INFO", "当前为 --dry-run 模式：将执行真实多源抓取与上下文富化，不调用 AI，不写盘");
  }

  if (!FLAGS.dryRun && !CONFIG.apiKey) {
    log("ERROR", "缺少 GEMINI_API_KEY (或 LLM_API_KEY) 环境变量，任务终止");
    process.exit(1);
  }

  const seenPath = path.join(ROOT_DIR, "data", "seen-ids.json");
  const catalogPath = path.join(ROOT_DIR, "data", "projects.json");
  const seenStore = FLAGS.ignoreSeen
    ? { version: 2, policy_version: POLICY_VERSION, published: {}, scanned: {} }
    : loadSeenStore(seenPath, catalogPath, timeInfo.dateStr);

  // Stage 0: 多源分轨采集
  const { candidates, sourceStats } = await collectCandidates(seenStore);
  if (candidates.length === 0) {
    log("WARN", "今日未发现新的候选项目（可能全部已处理或低于阈值）");
    return;
  }

  // Stage 1: 上下文富化
  log(
    "INFO",
    `Stage 1: 富化上下文（HN 评论 / GitHub README / HF Space / 网页 Meta，并发 4）...`
  );
  const enrichedRaw = await mapWithConcurrency(candidates, 4, enrichCandidate);
  const enriched = enrichedRaw.filter((c) => !c.noCodeRepo);

  const ghCount = enriched.filter((c) => Boolean(c.githubInfo)).length;
  const commentCount = enriched.filter((c) => Boolean(c.topCommentsText)).length;
  const webCount = enriched.filter((c) => Boolean(c.webMeta)).length;
  log(
    "SUCCESS",
    `Stage 1 完成: 含 GitHub ${ghCount}/${enriched.length} · 含 HN 评论 ${commentCount}/${enriched.length} · 含网页 Meta ${webCount}/${enriched.length}`
  );

  if (FLAGS.dryRun) {
    console.log("\n📋 [--dry-run 多源候选项目预览]");
    enriched.forEach((c, idx) => {
      const extras = [
        c.githubInfo ? `GitHub(${c.githubInfo.stars}⭐${c.githubInfo.readme ? "+README" : ""})` : null,
        c.hfReadme ? "HF-README" : null,
        c.topCommentsText ? "HN评论" : null,
        c.webMeta?.description ? "Meta" : null,
      ]
        .filter(Boolean)
        .join("+");
      console.log(
        `${String(idx + 1).padStart(2, "0")}. [${c.region}][${(c.sources || []).join("+")}] (${c.score || 0}分) ${c.title}`
      );
      console.log(`    URL: ${c.url} | 富化: ${extras || "仅标题"}`);
    });
    console.log("\n✅ --dry-run 完成（未调用 AI，未修改本地文件）");
    return;
  }

  // Stage 2: 初筛打分
  log("INFO", `Stage 2: 调用 ${modelLabel} 对 ${enriched.length} 个多源候选打分...`);
  const screenedList = await screenCandidates(enriched);
  const screenedMap = new Map();
  for (const item of screenedList) {
    if (item && item.item_id) {
      screenedMap.set(String(item.item_id), item);
    }
  }

  const { shortlisted, trackCounts } = selectShortlistByTrack(
    enriched,
    screenedMap,
    CONFIG.maxDeepProjects
  );
  const trackPickStr = TRACK_DEFS.map((t) => `${t.key}:${trackCounts[t.key] || 0}`).join(" ");

  log(
    "SUCCESS",
    `Stage 2 完成: 识别项目 ${Array.from(screenedMap.values()).filter((s) => s.is_project).length} 项，按轨入围 ${shortlisted.length} 项 (${trackPickStr})`
  );

  // Stage 3: 深度课程案例卡
  log(
    "INFO",
    `Stage 3: 为 ${shortlisted.length} 个精选项目生成课程借鉴卡片 (并发 ${CONFIG.concurrency})...`
  );
  const deepResults = await mapWithConcurrency(
    shortlisted,
    CONFIG.concurrency,
    async (candidate) => {
      const screening = screenedMap.get(String(candidate.id));
      try {
        const card = await generateDeepCard(candidate, screening);
        const fileSlug = buildFileSlug(candidate, card, timeInfo.dateStr);
        log("INFO", `  ✓ 入库 [${(candidate.sources || []).join("+")}]: ${card.title_cn || candidate.title}`);
        return { candidate, screening, card, fileSlug };
      } catch (err) {
        log("WARN", `  ✗ 深度拆解失败 (${candidate.id}): ${err.message}`);
        return null;
      }
    }
  );
  const deepEntries = deepResults.filter(Boolean);

  if (shortlisted.length > 0 && deepEntries.length === 0) {
    log("ERROR", "所有入围项目的深度拆解均失败，放弃写入与发布");
    process.exit(1);
  }

  // Stage 3B: 基于已完成拆解的精选案例生成今日看点
  const watchlist = enriched.filter((c) => {
    const deepSet = new Set(deepEntries.map((e) => String(e.candidate.id)));
    if (deepSet.has(String(c.id))) return false;
    const s = screenedMap.get(String(c.id));
    return s && s.is_project;
  });
  const dailyOverview = await generateDailyOverview(deepEntries, watchlist, enriched);

  const costInfo = estimateRunCostUsd(usageTracker);
  log("INFO", `Token 与成本统计: ${costInfo.summaryText}`);
  for (const d of costInfo.details) {
    log("INFO", `  · ${d}`);
  }

  // Stage 4: 写入 Hugo Markdown + JSON Catalog
  log("INFO", "Stage 4: 写入 Hugo Markdown 与结构化 JSON 目录...");
  const writeRes = writeCatalogAndPosts({
    baseDir: ROOT_DIR,
    timeInfo,
    candidates: enriched,
    screenedMap,
    deepEntries,
    dailyOverview,
    modelLabel,
    sourceStats,
    usageSummary: costInfo.summaryText,
  });
  log(
    "SUCCESS",
    `写入完成: 新增/更新 ${writeRes.writtenFiles.length} 个 Markdown，累计案例库 ${writeRes.catalogCount} 项，已记录去重条目 ${writeRes.seenCount} 条`
  );

  // GitHub Actions 自动提交
  if (process.env.GITHUB_ACTIONS === "true" && !FLAGS.noCommit) {
    execSync('git config user.email "actions@github.com"', { cwd: ROOT_DIR });
    execSync('git config user.name "GitHub Actions"', { cwd: ROOT_DIR });
    execSync("git add content/projects content/digests data static/api", {
      cwd: ROOT_DIR,
    });
    const status = execSync("git status --porcelain", {
      cwd: ROOT_DIR,
      encoding: "utf8",
    }).trim();
    if (status) {
      execSync(`git commit -m "radar: Course Project Radar ${timeInfo.dateStr}"`, {
        cwd: ROOT_DIR,
      });
      execSync("git push origin HEAD:main", { cwd: ROOT_DIR });
      log("SUCCESS", "已提交并推送到 GitHub，将触发 Cloudflare Pages 部署");
    } else {
      log("INFO", "工作区无变更，跳过 git commit");
    }
  }

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(1);
  log("SUCCESS", `========== 任务完成 (用时 ${elapsed}s) ==========`);
}

main().catch((err) => {
  log("ERROR", `任务执行失败: ${err.message}`, { stack: err.stack });
  process.exit(1);
});
