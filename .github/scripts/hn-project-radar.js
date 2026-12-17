#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const dns = require("dns");
const os = require("os");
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
    parseInt(process.env.MAX_CANDIDATES || "25", 10) || 25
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
    parseInt(process.env.MAX_DEEP_PROJECTS || "5", 10) || 5
  ),
};

const MAX_BODY_SIZE = 1024 * 1024; // 1MB
const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 8000;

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
  } catch (_) {
    // 忽略日志写盘异常
  }
}

// ========== 北京时间格式化 (修复原版双重偏移 Bug) ==========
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
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ");
}

function stripHtml(html) {
  if (!html) return "";
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decodeHtmlEntities(cleaned)
    .replace(/\uFFFD/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sanitizeInline(text) {
  return String(text || "")
    .replace(/\uFFFD/g, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[<>]/g, "")
    .trim();
}

function sanitizeMarkdownBlock(text) {
  return String(text || "")
    .replace(/\uFFFD/g, "")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("#"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function yamlStr(val) {
  return JSON.stringify(String(val ?? ""));
}

function slugify(text, fallback = "project") {
  const s = String(text || "")
    .toLowerCase()
    .replace(/^show hn:\s*/i, "")
    .replace(/^launch hn:\s*/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/, "");
  return s || fallback;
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
  if (p[0] === 169 && p[1] === 254) return true; // link-local / 云元数据
  if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
  if (p[0] === 192 && p[1] === 168) return true;
  if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true; // CGNAT
  if (p[0] >= 224) return true; // multicast / reserved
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
    } catch (err) {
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
  } catch (_) {
    // 截断或超时后返回已读内容
  }
  return Buffer.concat(chunks).toString("utf8").replace(/\uFFFD/g, "");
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
    { headers: { "User-Agent": "HNProjectRadar/1.0" }, timeoutMs: 10000 },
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
        "User-Agent":
          "Mozilla/5.0 (compatible; HNProjectRadar/1.0; +https://news.ycombinator.com)",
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
    const bodyText = stripHtml(html).slice(0, 2000);

    return {
      title: ogTitle || pageTitle,
      description: metaDesc,
      text: bodyText.length > 80 ? bodyText : "",
      ogImage: ogImage || null,
    };
  } catch (_) {
    return null;
  }
}

// ========== GitHub 仓库解析 ==========
function extractGithubRepo(...texts) {
  for (const t of texts) {
    if (!t) continue;
    const m = String(t).match(
      /https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:[/?#)\s"']|$)/i
    );
    if (m) {
      const owner = m[1];
      let repo = m[2].replace(/\.git$/i, "");
      if (
        !["topics", "explore", "marketplace", "orgs", "users", "settings"].includes(
          owner.toLowerCase()
        )
      ) {
        return `${owner}/${repo}`;
      }
    }
  }
  return null;
}

async function fetchGithubInfo(repoFullName) {
  if (!repoFullName) return null;
  const headers = {
    "User-Agent": "HNProjectRadar/1.0",
    Accept: "application/vnd.github+json",
  };
  if (CONFIG.githubToken) {
    headers.Authorization = `Bearer ${CONFIG.githubToken}`;
  }

  const repoMeta = await fetchJsonWithRetry(
    `https://api.github.com/repos/${repoFullName}`,
    { headers, timeoutMs: 8000 },
    1
  );
  if (!repoMeta || repoMeta.message === "Not Found") return null;

  let readmeText = "";
  const readmeData = await fetchJsonWithRetry(
    `https://api.github.com/repos/${repoFullName}/readme`,
    { headers, timeoutMs: 8000 },
    0
  );
  if (readmeData?.content) {
    try {
      readmeText = Buffer.from(readmeData.content, "base64")
        .toString("utf8")
        .replace(/\uFFFD/g, "")
        .slice(0, 2500);
    } catch (_) {
      readmeText = "";
    }
  }

  return {
    repo: repoFullName,
    description: repoMeta.description || "",
    language: repoMeta.language || "",
    stars: repoMeta.stargazers_count || 0,
    topics: Array.isArray(repoMeta.topics) ? repoMeta.topics.slice(0, 8) : [],
    homepage: repoMeta.homepage || "",
    readme: readmeText,
  };
}

// ========== Stage 0: 多源 HN 候选项目抓取 ==========
const PROJECT_TITLE_REGEX =
  /\b(show hn|launch hn|open[- ]source|interactive|simulator|simulation|visualizer|visualisation|playground|built a|i made|we built|replica|live map|dashboard|toolkit|framework|engine|cli|sdk|agent|canvas|webgl|3d|v1\.0|1\.0|tiny[a-z0-9]+)\b/i;
const PROJECT_URL_REGEX =
  /(github\.com|gitlab\.com|huggingface\.co|\.pages\.dev|\.vercel\.app|\.netlify\.app)/i;
const EXCLUDE_TITLE_REGEX = /^(ask hn:|tell hn:|who is hiring)/i;

function isLikelyProject(story, isShowHnSource = false) {
  const title = story?.title || "";
  if (!title) return false;
  if (EXCLUDE_TITLE_REGEX.test(title)) return false;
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

async function collectCandidates(seenIds) {
  const candidatesMap = new Map();
  const cutoffEpoch = Math.floor(
    Date.now() / 1000 - CONFIG.lookbackHours * 3600
  );

  // Source A: Algolia Show HN (近 N 小时内高赞 Show HN)
  log(
    "INFO",
    `Stage 0A: 查询 Algolia Show HN (过去 ${CONFIG.lookbackHours}h, score >= ${CONFIG.minScoreShowHn})...`
  );
  const algoliaUrl = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i>${cutoffEpoch},points>=${CONFIG.minScoreShowHn}&hitsPerPage=40`;
  const algoliaData = await fetchJsonWithRetry(algoliaUrl, { timeoutMs: 10000 }, 2);
  if (Array.isArray(algoliaData?.hits)) {
    for (const hit of algoliaData.hits) {
      const id = Number(hit.objectID);
      if (!id || (!FLAGS.ignoreSeen && seenIds[String(id)])) continue;
      const item = {
        id,
        title: hit.title || "",
        url: hit.url || `https://news.ycombinator.com/item?id=${id}`,
        score: hit.points || 0,
        comments: hit.num_comments || 0,
        by: hit.author || "",
        time: hit.created_at_i || 0,
        isShowHN: true,
        sourceType: "Show HN (Algolia)",
      };
      if (isLikelyProject(item, true)) {
        candidatesMap.set(id, item);
      }
    }
    log("INFO", `Algolia Show HN 命中 ${candidatesMap.size} 个新候选`);
  } else {
    log("WARN", "Algolia Show HN 接口未返回数据，继续依赖 Firebase 接口");
  }

  // Source B: Firebase showstories & topstories
  log("INFO", "Stage 0B: 拉取 HN Firebase showstories & topstories...");
  const [showIdsRaw, topIdsRaw] = await Promise.all([
    fetchJsonWithRetry(
      "https://hacker-news.firebaseio.com/v0/showstories.json",
      { timeoutMs: 10000 },
      2
    ),
    fetchJsonWithRetry(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
      { timeoutMs: 10000 },
      2
    ),
  ]);

  const showIds = Array.isArray(showIdsRaw) ? showIdsRaw.slice(0, 25) : [];
  const topIds = Array.isArray(topIdsRaw) ? topIdsRaw.slice(0, 40) : [];

  if (showIds.length === 0 && topIds.length === 0 && candidatesMap.size === 0) {
    throw new Error("无法从 Hacker News 获取任何故事列表");
  }

  const showIdSet = new Set(showIds);
  const fetchIds = Array.from(new Set([...showIds, ...topIds])).filter((id) => {
    if (candidatesMap.has(id)) return false;
    if (!FLAGS.ignoreSeen && seenIds[String(id)]) return false;
    return true;
  });

  const fetchedItems = await mapWithConcurrency(
    fetchIds,
    6,
    async (id) => fetchHNItem(id)
  );

  for (const story of fetchedItems) {
    if (!story || story.deleted || story.dead || !story.title) continue;
    const isShow =
      showIdSet.has(story.id) ||
      /^(show hn|launch hn):/i.test(story.title);
    const candidate = {
      id: story.id,
      title: story.title,
      url: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
      score: story.score || 0,
      comments: story.descendants || 0,
      by: story.by || "",
      time: story.time || 0,
      text: story.text ? stripHtml(story.text).slice(0, 1500) : "",
      kids: Array.isArray(story.kids) ? story.kids : [],
      isShowHN: isShow,
      sourceType: isShow ? "Show HN" : "Top Stories",
    };
    if (isLikelyProject(candidate, isShow)) {
      candidatesMap.set(story.id, candidate);
    }
  }

  const limit = FLAGS.limit || CONFIG.maxCandidates;
  const sorted = Array.from(candidatesMap.values())
    .sort((a, b) => {
      const rankA = (a.isShowHN ? 100 : 0) + a.score;
      const rankB = (b.isShowHN ? 100 : 0) + b.score;
      return rankB - rankA;
    })
    .slice(0, limit);

  log("SUCCESS", `Stage 0 完成: 共筛选出 ${sorted.length} 个候选项目`);
  return sorted;
}

// ========== Stage 1: 上下文富化 (HN 评论 + GitHub + 网页 Meta) ==========
async function enrichCandidate(candidate) {
  // 1) 确保拿到完整的 HN item (包含 text 与 kids)
  let item = candidate;
  if (!Array.isArray(candidate.kids) || candidate.text === undefined) {
    const full = await fetchHNItem(candidate.id);
    if (full) {
      item = {
        ...candidate,
        text: full.text ? stripHtml(full.text).slice(0, 1500) : "",
        kids: Array.isArray(full.kids) ? full.kids : [],
        comments: full.descendants ?? candidate.comments,
        by: full.by || candidate.by,
      };
    }
  }

  // 2) 拉取前 8 条顶级评论，优先保留作者自述
  const kidIds = (item.kids || []).slice(0, 8);
  const rawComments = await mapWithConcurrency(kidIds, 4, async (cid) =>
    fetchHNItem(cid)
  );
  const validComments = rawComments
    .filter((c) => c && !c.deleted && !c.dead && c.text)
    .map((c) => ({
      by: c.by || "anon",
      isAuthor: Boolean(item.by && c.by === item.by),
      text: stripHtml(c.text).slice(0, 500),
    }));

  validComments.sort((a, b) => (b.isAuthor ? 1 : 0) - (a.isAuthor ? 1 : 0));
  const topCommentsText = validComments
    .slice(0, 6)
    .map(
      (c) =>
        `[${c.isAuthor ? "作者补充" : "评论"} @${c.by}]: ${c.text}`
    )
    .join("\n")
    .slice(0, 1800);

  // 3) 识别并拉取 GitHub 仓库（URL 或作者自述里）
  const repoFullName = extractGithubRepo(item.url, item.text, topCommentsText);
  const isDirectGithub = /^https?:\/\/github\.com\//i.test(item.url || "");

  const [githubInfo, webMeta] = await Promise.all([
    repoFullName ? fetchGithubInfo(repoFullName) : Promise.resolve(null),
    isDirectGithub
      ? Promise.resolve(null)
      : fetchWebMetadataAndText(item.url),
  ]);

  return {
    ...item,
    hnUrl: `https://news.ycombinator.com/item?id=${item.id}`,
    topCommentsText,
    githubInfo,
    webMeta,
  };
}

// ========== Stage 2 & 3: Gemini / OpenAI 兼容 LLM 调用与成本统计 ==========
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
  u.outputTokens += Number(
    usage.candidatesTokenCount ?? usage.completion_tokens ?? 0
  );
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
    const cost =
      (u.promptTokens / 1e6) * inRate + (billableOut / 1e6) * outRate;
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

  return {
    totalPrompt,
    totalOutput,
    totalThoughts,
    totalTokens,
    totalUsd,
    details,
    summaryText,
  };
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
    (CONFIG.llmProvider === "gemini"
      ? CONFIG.geminiDeepModel
      : CONFIG.llmModel);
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
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 8192,
            ...(shouldThink
              ? {
                  thinkingConfig: {
                    thinkingLevel: CONFIG.geminiThinkingLevel,
                  },
                }
              : {}),
            ...(responseSchema
              ? {
                  responseMimeType: "application/json",
                  responseSchema,
                }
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
        } catch (e) {
          throw { status: res.status, message: `Gemini 非 JSON 响应: ${resText.slice(0, 200)}` };
        }

        if (!res.ok || parsed.error) {
          const msg = parsed.error?.message || `HTTP ${res.status}`;
          throw { status: res.status, message: msg };
        }

        recordUsage(targetModel, parsed.usageMetadata);
        rawText =
          parsed.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("") || "";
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
        } catch (e) {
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
    `HN_ID: ${c.id}`,
    `标题: ${c.title}`,
    `来源: ${c.sourceType} | 热度: ${c.score} 分 | 评论: ${c.comments} 条`,
    `链接: ${c.url}`,
  ];
  if (c.text) {
    lines.push(`HN 帖正文: ${c.text.slice(0, compact ? 350 : 1200)}`);
  }
  if (c.githubInfo) {
    lines.push(
      `GitHub: ${c.githubInfo.repo} (⭐${c.githubInfo.stars}, 语言: ${c.githubInfo.language || "未知"}, Topics: ${(c.githubInfo.topics || []).join(",")})`
    );
    if (c.githubInfo.description) {
      lines.push(`GitHub 简介: ${c.githubInfo.description}`);
    }
    if (!compact && c.githubInfo.readme) {
      lines.push(`GitHub README 节选:\n${c.githubInfo.readme}`);
    }
  }
  if (c.webMeta) {
    if (c.webMeta.title) lines.push(`网页标题: ${c.webMeta.title}`);
    if (c.webMeta.description) {
      lines.push(`网页摘要: ${c.webMeta.description}`);
    }
    if (!compact && c.webMeta.text) {
      lines.push(`网页正文节选:\n${c.webMeta.text}`);
    }
  }
  if (c.topCommentsText) {
    lines.push(
      `HN 社区前排讨论:\n${c.topCommentsText.slice(0, compact ? 450 : 1800)}`
    );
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
          hn_id: { type: "INTEGER" },
          is_project: { type: "BOOLEAN" },
          category: { type: "STRING" },
          collection: { type: "STRING" },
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
          "hn_id",
          "is_project",
          "category",
          "collection",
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
    summary: { type: "STRING" },
    architecture_and_stack: { type: "STRING" },
    why_viral: { type: "STRING" },
    remix_ideas: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    difficulty: { type: "STRING" },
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
    "summary",
    "architecture_and_stack",
    "why_viral",
    "remix_ideas",
    "difficulty",
    "estimated_hours",
    "target_audience",
    "learning_outcomes",
    "tags",
  ],
};

async function screenCandidates(enriched) {
  const systemPrompt = `你是一位擅长发掘工程教学案例的技术课程设计师。你的任务是从 Hacker News 候选中筛选出"具体可复刻、能启发课程实验或本土化二创的项目/开源工具/创意交互 Demo"（类似 tinysfo 机场实时仿真、小型 AI Agent、交互可视化、精巧 CLI/Web 工具）。
评分标准：
- is_project: 只有真正是一个具体项目、开源仓库、交互 Demo 或工程工具才为 true；纯新闻、行业八卦、政策公告、融资新闻、泛泛的观点长文设为 false。
- category: 从以下选一个："创意可视化"、"AI与Agent"、"开发工具与CLI"、"Web交互应用"、"系统与架构"、"数据与仿真"、"其他"。
- collection: 推荐归入的课程合集名称，如 "Vibe Coding 实战案例"、"AI Agent 工程"、"创意可视化与仿真"、"全栈微工具"。
- reproducibility (1-5): 可复刻性评分，5分表示架构精巧、非常适合作为教学或黑客松复刻模板。
- teaching_value (1-5): 课程教学价值评分，5分表示非常适合改造成本土化二创项目（如将国外机场/交通/天气仿真改造成国内场景）或核心技术课实验。
- 严格只依据给定上下文，不得编造不存在的细节。返回合法 JSON 对象 { "items": [...] }。`;

  const allScreened = [];
  const chunkSize = 12;
  for (let i = 0; i < enriched.length; i += chunkSize) {
    const chunk = enriched.slice(i, i + chunkSize);
    const userPrompt = `请对以下 ${chunk.length} 个 HN 候选项目进行评估打分，并按原样保留 hn_id：\n\n${chunk
      .map((c, idx) => `--- 候选 ${idx + 1} ---\n${buildContextSummary(c, true)}`)
      .join("\n\n")}`;

    const res = await callLLM({
      model:
        CONFIG.llmProvider === "gemini"
          ? CONFIG.geminiScreenModel
          : CONFIG.llmModel,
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
  const systemPrompt = `你是技术课程架构师，正在把 Hacker News 精选项目整理为"可借鉴、可改造的课程项目案例卡"。
输出要求：
1. 全部使用简体中文，技术名词保留英文原称（如 WebGL、SSE、Canvas、SQLite）。
2. 严禁输出 Markdown 标题 (# ## ###) 或 HTML 标签，在段落中用 **粗体** 强调关键点即可。
3. 严禁编造上下文未提及的数字、作者名或技术细节；若原文是纯交互站点无法抓取正文，请结合 HN 作者/社区评论与页面元信息如实分析，不要臆造源码内部结构。
4. remix_ideas 必须给出 2-3 个具体、可落地的"中国本土化/课程实战改造点子"（例如把海外某实时地图改造成国内高铁/机场/校园/金融场景）。
5. difficulty 只能是 "入门"、"进阶" 或 "挑战"；estimated_hours 例如 "2-4 小时" 或 "1-2 天"。
6. tags 给出 3-6 个简洁小写英文或中文标签（不含 # 号）。
返回合法 JSON 对象。`;

  const userPrompt = `初筛信息：
- 类别: ${screening.category}
- 所属合集: ${screening.collection}
- 可复刻性: ${screening.reproducibility}/5 | 教学价值: ${screening.teaching_value}/5
- 初筛技术栈: ${(screening.tech_stack || []).join(", ")}

完整项目上下文：
${buildContextSummary(candidate, false)}`;

  return callLLM({
    model:
      CONFIG.llmProvider === "gemini"
        ? CONFIG.geminiDeepModel
        : CONFIG.llmModel,
    systemPrompt,
    userPrompt,
    responseSchema: DEEP_CARD_SCHEMA,
    useThinking: true,
  });
}

async function generateDailyOverview(candidates, screenedMap) {
  const systemPrompt =
    "你是严谨的技术课程编辑。请用简体中文写一段 3-5 句的今日趋势概览，不要使用 Markdown 标题、列表或 HTML，直接输出一段话。只依据提供的项目列表总结，不编造事实。";
  const topList = candidates
    .slice(0, 12)
    .map((c, idx) => {
      const s = screenedMap.get(c.id);
      const tag = s?.is_project ? `[${s.category} · 教学${s.teaching_value}/5]` : "[资讯]";
      return `${idx + 1}. 《${c.title}》 ${tag} (${c.score}分/${c.comments}评)`;
    })
    .join("\n");

  const userPrompt = `以下是今日扫描的 HN 热门与 Show HN 项目候选列表，请总结今天最值得课程研发者关注的技术方向或创意亮点：\n\n${topList}`;
  try {
    const text = await callLLM({
      model:
        CONFIG.llmProvider === "gemini"
          ? CONFIG.geminiScreenModel
          : CONFIG.llmModel,
      systemPrompt,
      userPrompt,
      useThinking: false,
    });
    return sanitizeMarkdownBlock(text);
  } catch (err) {
    log("WARN", `今日趋势概览生成失败，使用默认描述: ${err.message}`);
    return "";
  }
}

// ========== Stage 4: 生成 Hugo Markdown 与结构化 JSON ==========
function formatStars(n, max = 5) {
  const v = Math.max(1, Math.min(max, Number(n) || 1));
  return "⭐".repeat(v);
}

function buildProjectMarkdown({ candidate, screening, card, timeInfo, slug }) {
  const title = sanitizeInline(card.title_cn || candidate.title);
  const oneLiner = sanitizeInline(card.one_liner || screening.one_liner);
  const categories = ["项目案例", screening.category || "开源项目"];
  const collections = [screening.collection || "HN 精选项目"];
  const tagsSet = new Set([
    "hacker-news",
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
    `  hn_id: ${candidate.id}`,
    `  hn_url: ${yamlStr(candidate.hnUrl)}`,
    `  project_url: ${yamlStr(candidate.url)}`,
    `  github_repo: ${yamlStr(githubUrl)}`,
    `  hn_score: ${candidate.score}`,
    `  hn_comments: ${candidate.comments}`,
    `  reproducibility: ${screening.reproducibility}`,
    `  teaching_value: ${screening.teaching_value}`,
    `  difficulty: ${yamlStr(card.difficulty || "进阶")}`,
    `  estimated_hours: ${yamlStr(card.estimated_hours || "4-8 小时")}`,
    `  tech_stack: [${techStack.map(yamlStr).join(", ")}]`,
    `  source_type: ${yamlStr(candidate.sourceType)}`,
    `  slug_id: ${yamlStr(slug)}`,
    "---",
    "",
  ].join("\n");

  const safeLink = (u) => String(u || "").replace(/[()]/g, "");
  let hostname = "项目主页";
  try {
    hostname = new URL(candidate.url).hostname;
  } catch (_) {}

  const metaRows = [
    `| 维度 | 信息 |`,
    `|------|------|`,
    `| **原项目地址** | [${hostname}](${safeLink(candidate.url)}) |`,
    `| **HN 讨论帖** | [HN #${candidate.id}](${safeLink(candidate.hnUrl)}) (${candidate.score} 分 · 💬 ${candidate.comments} 条) |`,
    ...(githubUrl
      ? [
          `| **GitHub 仓库** | [${candidate.githubInfo.repo}](${safeLink(githubUrl)}) (⭐ ${candidate.githubInfo.stars || 0}) |`,
        ]
      : []),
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
    "## ✨ 项目亮点",
    "",
    sanitizeMarkdownBlock(card.summary),
    "",
    "## 🛠️ 技术栈与实现拆解",
    "",
    sanitizeMarkdownBlock(card.architecture_and_stack),
    "",
    "## 🔥 社区热议与出圈原因",
    "",
    sanitizeMarkdownBlock(card.why_viral),
    "",
    "## 🎓 课程改造与本土化二创点子 (Remix Ideas)",
    "",
    remixList || "- 结合本地开放数据或校园/行业场景做轻量版复刻。",
    "",
    "## 📚 课程适配建议",
    "",
    `- **适合学员**：${sanitizeInline(card.target_audience || "具备基础前端/AI开发经验的学员")}`,
    ...(outcomeList ? ["", "**核心学习收获**：", "", outcomeList] : []),
    "",
  ].join("\n");

  return frontmatter + body;
}

function buildDigestMarkdown({
  timeInfo,
  dailyOverview,
  candidates,
  screenedMap,
  deepEntries,
  modelLabel,
  usageSummary,
}) {
  const { dateStr, isoTime, displayTime } = timeInfo;
  const frontmatter = [
    "---",
    `title: ${yamlStr(`HN 项目雷达日报: ${dateStr}`)}`,
    `date: ${isoTime}`,
    `draft: false`,
    `description: ${yamlStr(`扫描 ${candidates.length} 个 HN 候选条目，精选 ${deepEntries.length} 个可复刻课程项目案例`)}`,
    `categories: ["每日雷达"]`,
    `tags: ["hacker-news", "show-hn", "project-radar"]`,
    "---",
    "",
  ].join("\n");

  const lines = [
    frontmatter,
    `**生成时间**: ${displayTime}`,
    `**AI 驱动**: ${modelLabel}`,
    `**本次扫描**: 候选 ${candidates.length} 项 · 精选入库 ${deepEntries.length} 项`,
    "",
    "## 🔭 今日项目雷达看点",
    "",
    dailyOverview || "今日扫描涵盖 Show HN 创意工具与开源项目，详情见下方精选清单。",
    "",
    `## 🏆 今日精选课程案例 (${deepEntries.length} 项)`,
    "",
  ];

  if (deepEntries.length === 0) {
    lines.push(
      "今天暂未出现同时满足高教学价值与高可复刻性阈值的新项目，可关注下方观察列表。",
      "",
      "<!--more-->",
      ""
    );
  } else {
    deepEntries.forEach((entry, idx) => {
      const { candidate, screening, card, fileSlug } = entry;
      const title = sanitizeInline(card.title_cn || candidate.title);
      const techStackFormatted =
        (screening.tech_stack || [])
          .slice(0, 5)
          .map((t) => `\`${sanitizeInline(t)}\``)
          .join(" · ") || "待补充";
      const summaryText = sanitizeInline(
        card.one_liner || screening.one_liner || card.summary
      );
      const firstRemix = sanitizeInline(
        (card.remix_ideas || [])[0] || "适合作为实战案例拆解"
      );
      const safeUrl = String(candidate.url || "").replace(/[()]/g, "");
      const safeHnUrl = String(candidate.hnUrl || "").replace(/[()]/g, "");
      const githubPart = candidate.githubInfo?.repo
        ? ` · [GitHub (${candidate.githubInfo.stars || 0}⭐)](https://github.com/${candidate.githubInfo.repo})`
        : "";

      lines.push(
        `### ${idx + 1}. [${title}](/projects/${fileSlug}/)`,
        "",
        `- **分类与评分**：${sanitizeInline(screening.category)} · 合集「${sanitizeInline(screening.collection || "HN 精选项目")}」 · 可复刻 ${screening.reproducibility}/5 · 教学价值 ${screening.teaching_value}/5 · ${sanitizeInline(card.difficulty || "进阶")}（预计 ${sanitizeInline(card.estimated_hours || "4-8 小时")}）`,
        `- **核心技术栈**：${techStackFormatted}`,
        `- **项目简介**：${summaryText}`,
        `- **课程改造灵感**：${firstRemix}`,
        `- **相关链接**：[查看完整拆解 →](/projects/${fileSlug}/) · [项目主页](${safeUrl}) · [HN 讨论 (${candidate.score}⭐/${candidate.comments}💬)](${safeHnUrl})${githubPart}`,
        "",
        "---",
        ""
      );
    });

    lines.push("<!--more-->", "");
  }

  const deepIdSet = new Set(deepEntries.map((e) => e.candidate.id));
  const watchlist = candidates.filter((c) => {
    if (deepIdSet.has(c.id)) return false;
    const s = screenedMap.get(c.id);
    return s && s.is_project;
  });

  if (watchlist.length > 0) {
    lines.push("## 👀 其余值得关注的项目 (Watchlist)", "");
    for (const c of watchlist) {
      const s = screenedMap.get(c.id);
      lines.push(
        `- **${sanitizeInline(c.title)}** (${c.score}⭐ · 💬 ${c.comments}) — ${sanitizeInline(s.one_liner)}（教学 ${s.teaching_value}/5 · 可复刻 ${s.reproducibility}/5）· [HN](${c.hnUrl}) · [链接](${c.url})`
      );
    }
    lines.push("");
  }

  const projectCount = candidates.filter((c) => screenedMap.get(c.id)?.is_project).length;
  lines.push(
    "---",
    "",
    "## 📊 雷达运行统计",
    "",
    "| 指标 | 数值 |",
    "|------|------|",
    `| 扫描候选数 | ${candidates.length} |`,
    `| 识别为具体项目 | ${projectCount} |`,
    `| 深度拆解入库 | ${deepEntries.length} |`,
    `| 驱动模型 | ${modelLabel} |`,
    `| Token 消耗与预估成本 | ${usageSummary || "暂无统计"} |`,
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
      hn_id: entry.candidate.id,
      date: timeInfo.dateStr,
      slug: entry.fileSlug,
      permalink: `/projects/${entry.fileSlug}/`,
      title: entry.candidate.title,
      title_cn: entry.card.title_cn,
      one_liner: entry.card.one_liner,
      category: entry.screening.category,
      collection: entry.screening.collection,
      reproducibility: entry.screening.reproducibility,
      teaching_value: entry.screening.teaching_value,
      difficulty: entry.card.difficulty,
      estimated_hours: entry.card.estimated_hours,
      tech_stack: entry.screening.tech_stack || [],
      tags: entry.card.tags || [],
      remix_ideas: entry.card.remix_ideas || [],
      learning_outcomes: entry.card.learning_outcomes || [],
      hn_score: entry.candidate.score,
      hn_comments: entry.candidate.comments,
      hn_url: entry.candidate.hnUrl,
      project_url: entry.candidate.url,
      github_repo: entry.candidate.githubInfo?.repo || null,
      github_stars: entry.candidate.githubInfo?.stars || null,
    });
  }

  // 写入每日雷达报告
  const digestPath = path.join(
    digestsDir,
    `${timeInfo.dateStr}-hn-project-radar.md`
  );
  const digestMd = buildDigestMarkdown({
    timeInfo,
    dailyOverview,
    candidates,
    screenedMap,
    deepEntries,
    modelLabel,
    usageSummary,
  });
  fs.writeFileSync(digestPath, digestMd, "utf8");
  writtenFiles.push(digestPath);

  // 合并 data/projects.json 并同步 static/api/projects.json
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
    if (item && item.hn_id && !mergedMap.has(item.hn_id)) {
      mergedMap.set(item.hn_id, item);
    }
  }
  const mergedCatalog = Array.from(mergedMap.values()).sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || "")) ||
    (b.hn_score || 0) - (a.hn_score || 0)
  );

  const catalogJson = JSON.stringify(mergedCatalog, null, 2) + "\n";
  fs.writeFileSync(catalogPath, catalogJson, "utf8");
  fs.writeFileSync(
    path.join(staticApiDir, "projects.json"),
    catalogJson,
    "utf8"
  );

  // 更新 data/seen-ids.json
  const seenPath = path.join(dataDir, "seen-ids.json");
  let seenObj = {};
  if (fs.existsSync(seenPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(seenPath, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        seenObj = parsed;
      }
    } catch (_) {}
  }
  const shortlistedIds = new Set(deepEntries.map((e) => e.candidate.id));
  for (const c of candidates) {
    seenObj[String(c.id)] = {
      date: timeInfo.dateStr,
      shortlisted: shortlistedIds.has(c.id),
    };
  }
  fs.writeFileSync(seenPath, JSON.stringify(seenObj, null, 2) + "\n", "utf8");

  return {
    writtenFiles,
    catalogCount: mergedCatalog.length,
    seenCount: Object.keys(seenObj).length,
  };
}

// ========== 离线自检 (--mock-test) ==========
function runMockTest() {
  console.log("🧪 运行离线生成与 YAML/JSON 格式自检 (--mock-test)...");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "hn-radar-test-"));
  try {
    const timeInfo = getBeijingTimeInfo(new Date("2026-12-17T01:15:00Z"));
    if (!timeInfo.isoTime.endsWith("+08:00")) {
      throw new Error(`北京时间格式异常: ${timeInfo.isoTime}`);
    }

    const mockCandidate = {
      id: 99999901,
      title: 'Show HN: TinySFO — "Live" Airport & Transit Replica: Demo',
      url: "https://tinysfo.com/",
      hnUrl: "https://news.ycombinator.com/item?id=99999901",
      score: 642,
      comments: 188,
      by: "eiiot",
      isShowHN: true,
      sourceType: "Show HN (Algolia)",
      githubInfo: {
        repo: "example/tiny-airport",
        stars: 1200,
        language: "TypeScript",
        topics: ["canvas", "simulation"],
      },
    };
    const mockScreening = {
      hn_id: 99999901,
      is_project: true,
      category: "创意可视化",
      collection: "创意可视化与仿真",
      reproducibility: 5,
      teaching_value: 5,
      one_liner: "在浏览器中实时还原旧金山国际机场航班与轨交运行的微缩仿真",
      tech_stack: ["TypeScript", "HTML5 Canvas", "WebSocket"],
      reason: "极具感染力的实时数据可视化案例",
    };
    const mockCard = {
      title_cn: "TinySFO：浏览器里的实时微缩机场仿真",
      one_liner: "用极简微缩画风实时驱动航班起降与轨交运行的可视化标杆",
      summary: "这是一个将真实航班与轨道交通数据映射为**浏览器实时微缩场景**的创意项目。",
      architecture_and_stack: "前端通过 **Canvas 2D** 高帧率绘制跑道与航站楼，后端聚合公开 ADS-B 与 transit feed。",
      why_viral: "极高细节密度与**怀旧像素美学**结合，天然适合搭配 LiveATC 音频观看。",
      remix_ideas: [
        "改造成「上海虹桥枢纽 / 京沪高铁」实时微缩沙盘",
        "改造成「校园穿梭巴士与图书馆座位」实时可视化面板",
      ],
      difficulty: "进阶",
      estimated_hours: "6-8 小时",
      target_audience: "具备基础 JS/TS 与前端绘图经验的开发者或高校学生",
      learning_outcomes: [
        "掌握地理坐标到画布像素坐标的投影映射",
        "掌握定时轮询与状态插值动画（Lerp）技巧",
      ],
      tags: ["canvas", "visualization", "simulation", "typescript"],
    };

    const slug = `${timeInfo.dateStr}-hn-${mockCandidate.id}-${slugify(mockCandidate.title)}`;
    const deepEntries = [
      {
        candidate: mockCandidate,
        screening: mockScreening,
        card: mockCard,
        fileSlug: slug,
      },
    ];
    const screenedMap = new Map([[mockCandidate.id, mockScreening]]);

    const result = writeCatalogAndPosts({
      baseDir: tmpDir,
      timeInfo,
      candidates: [mockCandidate],
      screenedMap,
      deepEntries,
      dailyOverview: "今日项目雷达发现多个极具启发性的实时可视化与仿真案例。",
      modelLabel: "Gemini (初筛: gemini-3.5-flash-lite / 拆解: gemini-3.8-flash)",
      usageSummary: "总计 1,500 tokens · 预估 $0.0020 (mock)",
    });

    const projectFile = path.join(tmpDir, "content", "projects", `${slug}.md`);
    const digestFile = path.join(
      tmpDir,
      "content",
      "digests",
      `${timeInfo.dateStr}-hn-project-radar.md`
    );
    const apiJson = JSON.parse(
      fs.readFileSync(path.join(tmpDir, "static", "api", "projects.json"), "utf8")
    );
    const seenJson = JSON.parse(
      fs.readFileSync(path.join(tmpDir, "data", "seen-ids.json"), "utf8")
    );
    const mdContent = fs.readFileSync(projectFile, "utf8");

    if (!mdContent.startsWith("---\n") || !mdContent.includes("title: \"TinySFO")) {
      throw new Error("Frontmatter 校验失败");
    }
    if (!fs.existsSync(digestFile)) {
      throw new Error("未生成雷达日报文件");
    }
    if (!Array.isArray(apiJson) || apiJson.length !== 1 || apiJson[0].hn_id !== 99999901) {
      throw new Error("static/api/projects.json 校验失败");
    }
    if (!seenJson["99999901"]?.shortlisted) {
      throw new Error("data/seen-ids.json 校验失败");
    }

    console.log(
      `✅ 离线自检通过: 生成 ${result.writtenFiles.length} 个 Markdown 文件，JSON 目录条目 ${result.catalogCount} 条，北京时间 ${timeInfo.displayTime}`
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

  log("INFO", `========== 启动 HN 项目雷达 (${timeInfo.displayTime}) ==========`);
  if (FLAGS.dryRun) {
    log("INFO", "当前为 --dry-run 模式：将执行真实抓取与上下文富化，不调用 AI，不写盘");
  }

  if (!FLAGS.dryRun && !CONFIG.apiKey) {
    log("ERROR", "缺少 GEMINI_API_KEY (或 LLM_API_KEY) 环境变量，任务终止");
    process.exit(1);
  }

  // 读取历史 seen-ids.json
  const seenPath = path.join(ROOT_DIR, "data", "seen-ids.json");
  let seenIds = {};
  if (!FLAGS.ignoreSeen && fs.existsSync(seenPath)) {
    try {
      seenIds = JSON.parse(fs.readFileSync(seenPath, "utf8")) || {};
    } catch (_) {
      seenIds = {};
    }
  }

  // Stage 0: 多源采集
  const candidates = await collectCandidates(seenIds);
  if (candidates.length === 0) {
    log("WARN", "今日未发现新的候选项目（可能全部已处理或低于阈值）");
    return;
  }

  // Stage 1: 上下文富化
  log(
    "INFO",
    `Stage 1: 富化上下文（HN 评论 / GitHub README / 网页 Meta，并发 ${CONFIG.concurrency}）...`
  );
  const enriched = await mapWithConcurrency(
    candidates,
    Math.min(4, Math.max(2, CONFIG.concurrency)),
    enrichCandidate
  );

  const ghCount = enriched.filter((c) => Boolean(c.githubInfo)).length;
  const commentCount = enriched.filter((c) => Boolean(c.topCommentsText)).length;
  const webCount = enriched.filter((c) => Boolean(c.webMeta)).length;
  log(
    "SUCCESS",
    `Stage 1 完成: 含社区评论 ${commentCount}/${enriched.length} · 含 GitHub ${ghCount}/${enriched.length} · 含网页 Meta ${webCount}/${enriched.length}`
  );

  if (FLAGS.dryRun) {
    console.log("\n📋 [--dry-run 候选项目预览]");
    enriched.forEach((c, idx) => {
      const extras = [
        c.topCommentsText ? "HN评论" : null,
        c.githubInfo ? `GitHub(${c.githubInfo.stars}⭐)` : null,
        c.webMeta?.description ? "Meta" : null,
      ]
        .filter(Boolean)
        .join("+");
      console.log(
        `${idx + 1}. [${c.sourceType}] (${c.score}分/${c.comments}评) ${c.title}`
      );
      console.log(`   URL: ${c.url} | 富化: ${extras || "仅标题"}`);
    });
    console.log("\n✅ --dry-run 完成（未调用 AI，未修改本地文件）");
    return;
  }

  // Stage 2: Gemini 批量初筛打分
  log("INFO", `Stage 2: 调用 ${modelLabel} 对 ${enriched.length} 个候选项目打分...`);
  const screenedList = await screenCandidates(enriched);
  const screenedMap = new Map();
  for (const item of screenedList) {
    if (item && item.hn_id) {
      screenedMap.set(Number(item.hn_id), item);
    }
  }

  const shortlisted = enriched
    .filter((c) => {
      const s = screenedMap.get(c.id);
      return (
        s &&
        s.is_project === true &&
        Number(s.teaching_value) >= CONFIG.minTeachingScore &&
        Number(s.reproducibility) >= CONFIG.minReproScore
      );
    })
    .sort((a, b) => {
      const sa = screenedMap.get(a.id);
      const sb = screenedMap.get(b.id);
      const weightedA = sa.teaching_value * 2 + sa.reproducibility;
      const weightedB = sb.teaching_value * 2 + sb.reproducibility;
      return weightedB - weightedA || b.score - a.score;
    })
    .slice(0, CONFIG.maxDeepProjects);

  log(
    "SUCCESS",
    `Stage 2 完成: 识别项目 ${Array.from(screenedMap.values()).filter((s) => s.is_project).length} 项，入围深度拆解 ${shortlisted.length} 项`
  );

  // Stage 3: 深度课程案例卡 + 今日趋势概览
  log(
    "INFO",
    `Stage 3: 为 ${shortlisted.length} 个精选项目生成课程借鉴卡片 (并发 ${CONFIG.concurrency})...`
  );
  const deepResults = await mapWithConcurrency(
    shortlisted,
    CONFIG.concurrency,
    async (candidate) => {
      const screening = screenedMap.get(candidate.id);
      try {
        const card = await generateDeepCard(candidate, screening);
        const fileSlug = `${timeInfo.dateStr}-hn-${candidate.id}-${slugify(candidate.title)}`;
        log("INFO", `  ✓ 入库: ${card.title_cn || candidate.title}`);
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

  const dailyOverview = await generateDailyOverview(enriched, screenedMap);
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
    usageSummary: costInfo.summaryText,
  });
  log(
    "SUCCESS",
    `写入完成: 新增/更新 ${writeRes.writtenFiles.length} 个 Markdown，累计案例库 ${writeRes.catalogCount} 项，已记录去重 ID ${writeRes.seenCount} 条`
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
      execSync(`git commit -m "radar: HN Project Radar ${timeInfo.dateStr}"`, {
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
