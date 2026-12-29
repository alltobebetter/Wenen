import { t, setLocale, applyLocale, inferLocale, formatNumber, getSeedParagraphs, formatHistoryMeta, HTML_LANG, LANGUAGES, pad } from "./i18n.js";

const DOC_KEY = "wenen-doc-v1";
const SETTINGS_KEY = "wenen-settings-v1";

const paper = document.getElementById("paper");
const editor = document.getElementById("editor");
const titleInput = document.getElementById("title");
const countEl = document.getElementById("count");
const saveStateEl = document.getElementById("saveState");
const panel = document.getElementById("panel");
const panelToggle = document.getElementById("panelToggle");
const sizeValueEl = document.getElementById("sizeValue");
const sizeDownBtn = document.getElementById("sizeDown");
const sizeUpBtn = document.getElementById("sizeUp");
const goalValueEl = document.getElementById("goalValue");
const goalDownBtn = document.getElementById("goalDown");
const goalUpBtn = document.getElementById("goalUp");
const setButtons = [...document.querySelectorAll("[data-set]")];
const sheetEl = paper.querySelector(".sheet");
const caretLayer = document.getElementById("caretLayer");
const caretEl = document.getElementById("caret");

// 标题输入框的光标测量镜像（隐藏，不参与布局）
const titleMirror = document.createElement("span");
titleMirror.className = "title-mirror";
titleMirror.setAttribute("aria-hidden", "true");
sheetEl.appendChild(titleMirror);

const BLOCK_TAGS = new Set([
  "P", "DIV", "LI", "BLOCKQUOTE", "PRE", "SECTION", "ARTICLE",
  "H1", "H2", "H3", "H4", "H5", "H6",
]);

// 首次打开（localStorage 里还没有文档）时的示例页：按当前界面语言出厂，
// 只在 loadDocument 走种子分支时取词；已保存的文档是用户内容，不随语言切换

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = motionQuery.matches;
// 系统设置中途变更时实时跟随（恢复原生光标 / 关平滑滚动等由 applySettings 生效）
motionQuery.addEventListener?.("change", (e) => {
  reducedMotion = e.matches;
  applySettings();
});

/* ---------- 设置 ---------- */

const DEFAULT_SETTINGS = {
  font: "serif",
  size: 20,
  theme: "light",
  focus: "on",
  typewriter: "on",
  caret: "soft",
  goal: 0,
  lang: "zh",
};
const FONT_VALUES = new Set(["serif", "wenkai"]);
const THEME_VALUES = new Set(["light", "night", "system"]);
const TOGGLE_VALUES = new Set(["on", "off"]);
const CARET_VALUES = new Set(["soft", "classic", "solid"]);
// 无存档 / 存档里语言非法或缺失时的缺省语言：按浏览器语言推断（见 i18n.js 的 inferLocale）
// 旧版本存下的光标样式名（流光 / 柔和 / 利落）迁移到现在的三档
const LEGACY_CARET = { glow: "soft", smooth: "soft", blink: "classic" };
const SIZE_MIN = 16;
const SIZE_MAX = 26;

// 存储里的值可能来自旧版本、手动修改或损坏的 JSON：逐项校验，不合法的回退到默认值
function normalizeSettings(raw) {
  const next = { ...DEFAULT_SETTINGS };
  next.lang = inferLocale(typeof navigator !== "undefined" ? navigator.language : "");
  if (!raw || typeof raw !== "object") return next;
  if (LANGUAGES.includes(raw.lang)) next.lang = raw.lang;
  if (FONT_VALUES.has(raw.font)) next.font = raw.font;
  if (THEME_VALUES.has(raw.theme)) next.theme = raw.theme;
  if (TOGGLE_VALUES.has(raw.focus)) next.focus = raw.focus;
  if (TOGGLE_VALUES.has(raw.typewriter)) next.typewriter = raw.typewriter;
  if (CARET_VALUES.has(raw.caret)) next.caret = raw.caret;
  else if (typeof raw.caret === "string" && LEGACY_CARET[raw.caret]) next.caret = LEGACY_CARET[raw.caret];
  if (typeof raw.size === "number" || (typeof raw.size === "string" && raw.size.trim() !== "")) {
    const size = Math.round(Number(raw.size));
    if (Number.isFinite(size)) next.size = Math.min(SIZE_MAX, Math.max(SIZE_MIN, size));
  }
  if (typeof raw.goal === "number" || (typeof raw.goal === "string" && raw.goal.trim() !== "")) {
    const goal = Math.round(Number(raw.goal) / 500) * 500;
    if (Number.isFinite(goal)) next.goal = Math.min(10000, Math.max(0, goal));
  }
  return next;
}

let settings = (() => {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"));
  } catch {
    return normalizeSettings(null);
  }
})();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* 隐私模式等情况下静默跳过 */
  }
}

function effectiveTheme() {
  return settings.theme === "system"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "night"
      : "light"
    : settings.theme;
}

// 跟随系统时系统深浅色变化实时生效
window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
  if (settings.theme === "system") applySettings();
});

function applySettings() {
  paper.dataset.font = settings.font;
  // 全局字体：正文与整个界面（设置 / HUD / 查找条）使用同一字体
  document.body.dataset.font = settings.font;
  paper.dataset.focus = settings.focus;
  document.body.dataset.theme = effectiveTheme();
  paper.style.setProperty("--fs", `${settings.size}px`);
  sizeValueEl.textContent = String(settings.size);
  if (goalValueEl) {
    goalValueEl.textContent = settings.goal > 0 ? formatNumber(settings.goal) : t("goalNone");
    goalDownBtn.disabled = settings.goal <= 0;
    goalUpBtn.disabled = settings.goal >= 10000;
  }
  sizeDownBtn.disabled = settings.size <= SIZE_MIN;
  sizeUpBtn.disabled = settings.size >= SIZE_MAX;

  setButtons.forEach((btn) => {
    const on = settings[btn.dataset.set] === btn.dataset.value;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
  });

  // 界面语言：同步 <html lang> 并把静态文案刷到当前语言（面板未打开时分段滑块量不到尺寸，
  // 打开面板时 updateSegThumbs 会重新对齐）；动态文案在下方一并重绘
  document.documentElement.lang = HTML_LANG[settings.lang] || "zh-CN";
  setLocale(settings.lang);
  applyLocale();

  // 光标模式（系统"减少动态效果"时退回原生光标），并按新字体 / 字号重新定位
  paper.dataset.caret = caretMode();
  lastCaretSigKey = null;
  refreshCaret(false);

  // 语言切换后把不走 [data-i18n] 的动态文案刷到当前语言（字数 / 保存状态 /
  // 工具状态条 / 查找条 / 历史快照 / 「确认清空」按钮）；其余设置变更时重绘一遍也无副作用
  updateSelectionCount();
  paintSaveState();
  repaintToolStatus();
  if (findbarShown) findbarQuery.textContent = t("findQuery", { q: findInput.value });
  if (confirmingNewPage) newPageBtn.textContent = t("confirmClear");
  renderHistoryList();
}

/* ---------- 文档：纯文本段落 ----------
   模型：paragraphs 是字符串数组，每个元素是一段纯文本，段内的 "\n" 表示段内换行
   （Shift+Enter）。DOM 里段落是 <p>，段内换行用 <br> 表示。 */

function cleanupText(text) {
  return text.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ");
}

function textOf(node) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeName === "BR") return "\n";
  let out = "";
  node.childNodes.forEach((child) => {
    out += textOf(child);
  });
  return out;
}

/* 浏览器会在段尾 / 空行放一个占位换行，否则这一行没有高度、光标也落不上去。
   white-space: pre-wrap 下，段尾的占位是文本节点末尾多出来的一个 "\n"（如 "abc\n\n" 表示
   "abc" 后跟一个空行）；渲染成 <br> 结构时是末尾多出来的一个占位 <br>（"abc<br><br>"）。
   两种形态在 textOf 之后都以 "\n" 结尾，去掉最后一个就是真正的段落文本：
   <p><br></p> → ""；"abc\n\n" → "abc\n"；"abc\n\ndef" → "abc\n\ndef"。 */
function blockText(el) {
  let text = textOf(el);
  if (text.endsWith("\n")) text = text.slice(0, -1);
  return cleanupText(text);
}

function serialize() {
  const blocks = [];
  let inline = "";

  const flushInline = () => {
    if (inline === "") return;
    let text = inline;
    if (text.endsWith("\n")) text = text.slice(0, -1);
    blocks.push(cleanupText(text));
    inline = "";
  };

  editor.childNodes.forEach((node) => {
    if (node.nodeType === 3) {
      inline += node.textContent;
    } else if (node.nodeName === "BR") {
      inline += "\n";
    } else if (BLOCK_TAGS.has(node.tagName)) {
      flushInline();
      blocks.push(blockText(node));
    } else {
      inline += textOf(node);
    }
  });
  flushInline();
  return blocks.length ? blocks : [""];
}

function plainText(blocks = serialize()) {
  return blocks.join("\n\n");
}

/* 文档缓存：按版本号失效，计数与保存共用同一份序列化结果（编辑路径各处 bump） */
let docVersion = 0;
let docCache = null;

function bumpDocVersion() {
  docVersion += 1;
  docCache = null;
}

function countNonWs(text) {
  let n = 0;
  for (const ch of text) {
    if (!/\s/.test(ch)) n += 1;
  }
  return n;
}

function getDocCache() {
  if (docCache && docCache.version === docVersion) return docCache;
  const blocks = serialize();
  let count = 0;
  let hasText = false;
  for (const block of blocks) {
    if (block.trim()) hasText = true;
    count += countNonWs(block);
  }
  docCache = { version: docVersion, blocks, count, empty: !hasText };
  return docCache;
}

function renderParagraphs(paragraphs) {
  bumpDocVersion();
  const list = Array.isArray(paragraphs) && paragraphs.length ? paragraphs : [""];
  const frag = document.createDocumentFragment();
  list.forEach((raw) => {
    const text = typeof raw === "string" ? raw.replace(/\r\n?/g, "\n") : "";
    const p = document.createElement("p");
    text.split("\n").forEach((line, i) => {
      if (i > 0) p.appendChild(document.createElement("br"));
      if (line) p.appendChild(document.createTextNode(line));
    });
    // 整段为空，或段尾是换行：补一个占位 <br> 撑起最后一行
    if (!text || text.endsWith("\n")) p.appendChild(document.createElement("br"));
    frag.appendChild(p);
  });
  editor.replaceChildren(frag);
}

const DOC_VERSION = 2;

function normalizeParagraphs(input, legacy) {
  if (!Array.isArray(input)) return null;
  return input.map((p) => {
    if (typeof p === "string") {
      // 兼容旧版本（v1）：旧版把空段落的占位 <br> 存成了 "\n"；从 v2 起 "\n" 只表示真正的段内空行
      const text = cleanupText(p);
      return legacy && text === "\n" ? "" : text;
    }
    if (typeof p === "number" || typeof p === "boolean") return String(p);
    return "";
  });
}

function backupRawDoc(rawDoc) {
  if (!rawDoc) return;
  try {
    localStorage.setItem("wenen-doc-backup-v1", rawDoc);
  } catch {
    /* 静默跳过 */
  }
}

function loadDocument() {
  let doc = null;
  const rawDoc = localStorage.getItem(DOC_KEY);
  try {
    doc = JSON.parse(rawDoc || "null");
  } catch {
    // 解析失败先留一份原始备份，再走种子文档，避免原串被直接覆盖丢失
    backupRawDoc(rawDoc);
    doc = null;
  }

  if (doc && typeof doc === "object") {
    const paragraphs = normalizeParagraphs(doc.paragraphs, doc.v !== DOC_VERSION);
    const hasTitle = typeof doc.title === "string";
    if (hasTitle || paragraphs) {
      titleInput.value = hasTitle ? doc.title : "";
      renderParagraphs(paragraphs || [""]);
      if (typeof doc.updatedAt === "number" && Number.isFinite(doc.updatedAt)) {
        lastSavedAt = doc.updatedAt;
        setSaveState("saved", doc.updatedAt);
      }
      refreshCaret(false);
      refreshFind({ resetIndex: true });
      return;
    }
  }

  backupRawDoc(rawDoc);
  titleInput.value = t("seedTitle");
  renderParagraphs(getSeedParagraphs());
  saveNow();
  refreshCaret(false);
  refreshFind({ resetIndex: true });
}

/* ---------- 保存（自动，防抖） ---------- */

let saveTimer = null;
// HUD 保存状态的当前形态：语言切换时按它重绘对应语言的文案（at 为最后一次保存的时间戳）
let saveUiState = { kind: "saved", at: 0 };
function setSaveState(kind, at = 0) {
  saveUiState = { kind, at };
  paintSaveState();
}
function paintSaveState() {
  const { kind, at } = saveUiState;
  if (kind === "saving") saveStateEl.textContent = t("saving");
  else if (kind === "failed") saveStateEl.textContent = t("saveFailed");
  else if (kind === "blocked") saveStateEl.textContent = t("saveBlocked");
  else if (at) {
    const d = new Date(at);
    saveStateEl.textContent = t("savedAt", { time: `${pad(d.getHours())}:${pad(d.getMinutes())}` });
  } else saveStateEl.textContent = t("saved");
}
let dirty = false; // 有尚未写入 localStorage 的修改
let lastSavedAt = 0; // 本标签已知的最新文档版本时间戳（跨标签防覆盖用）
let pendingExternal = false; // 已知有外部新版但本页聚焦/未保存，失焦后补加载

function storedDocTs() {
  try {
    const doc = JSON.parse(localStorage.getItem(DOC_KEY) || "null");
    return doc && typeof doc.updatedAt === "number" && Number.isFinite(doc.updatedAt) ? doc.updatedAt : 0;
  } catch {
    return 0;
  }
}

// 失焦后若期间有外部新版：本地未保存内容先存快照保底，再加载外部版本
function maybeLoadExternalOnBlur() {
  setTimeout(() => {
    if (!pendingExternal) return;
    const active = document.activeElement;
    if (active === editor || active === titleInput) return;
    pendingExternal = false;
    if (dirty) captureSnapshot();
    loadDocument();
    updateCount();
  }, 0);
}

function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  // 其他标签已存了更新版本：中止覆盖（单线程下检查+写入之间不会插入别的标签）
  if (storedDocTs() > lastSavedAt) {
    pendingExternal = true;
    if (!dirty) {
      loadDocument();
      updateCount();
      return;
    }
    setSaveState("blocked");
    return;
  }
  const ts = Date.now();
  const payload = JSON.stringify({
    v: DOC_VERSION,
    title: titleInput.value,
    paragraphs: getDocCache().blocks,
    updatedAt: ts,
  });
  const write = () => localStorage.setItem(DOC_KEY, payload);
  try {
    write();
  } catch (err) {
    // 配额不足：逐份淘汰最旧的历史快照后重试主文档写入
    let recovered = false;
    if (err && (err.name === "QuotaExceededError" || err.code === 22 || err.code === 1014)) {
      let hist = loadHistory();
      while (hist.length && !recovered) {
        hist = hist.slice(0, -1);
        saveHistory(hist);
        try {
          write();
          recovered = true;
        } catch {
          /* 继续淘汰下一份 */
        }
      }
    }
    if (!recovered) {
      // dirty 保持 true：下次保存仍会重试，不假装已存
      setSaveState("failed");
      return;
    }
  }
  lastSavedAt = ts;
  dirty = false;
  setSaveState("saved", ts);
}

const SCROLL_KEY = "wenen-scroll-v1";

function saveScrollPos() {
  try {
    localStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
  } catch {
    /* 静默跳过 */
  }
}

const CARET_KEY = "wenen-caret-v1";

function snapEndInfo(node, offset) {
  const block = directBlock(node, offset);
  if (!block) return null;
  let index = paragraphTextIndex(block, node, offset);
  if (index == null) {
    const { text } = collectBlockSegments(block);
    index = offset === 0 ? 0 : text.length;
  }
  return { para: [...editor.children].indexOf(block), index };
}

function saveCaretPos() {
  try {
    const sel = window.getSelection();
    if (!sel || !sel.anchorNode || !editor.contains(sel.anchorNode)) return;
    const anchor = snapEndInfo(sel.anchorNode, sel.anchorOffset);
    const focus = snapEndInfo(sel.focusNode, sel.focusOffset);
    if (!anchor || !focus) return;
    localStorage.setItem(CARET_KEY, JSON.stringify({ aPara: anchor.para, aIdx: anchor.index, fPara: focus.para, fIdx: focus.index }));
  } catch {
    /* 静默跳过 */
  }
}

function restoreCaretPos() {
  try {
    const raw = JSON.parse(localStorage.getItem(CARET_KEY) || "null");
    if (!raw) return;
    const point = (paraIdx, idx, preferEnd) => {
      const block = editor.children[Math.min(Math.max(paraIdx | 0, 0), editor.children.length - 1)];
      if (!block) return null;
      const { text, segments } = collectBlockSegments(block);
      const clamped = Math.min(Math.max(idx | 0, 0), text.length);
      return pointForOffset(segments, clamped, preferEnd);
    };
    const anchorPt = point(raw.aPara, raw.aIdx, false);
    const focusPt = point(raw.fPara, raw.fIdx, true);
    if (!anchorPt || !focusPt) return;
    const sel = window.getSelection();
    const reversed = raw.fPara < raw.aPara || (raw.fPara === raw.aPara && raw.fIdx < raw.aIdx);
    if (reversed) sel.setBaseAndExtent(focusPt.node, focusPt.offset, anchorPt.node, anchorPt.offset);
    else sel.setBaseAndExtent(anchorPt.node, anchorPt.offset, focusPt.node, focusPt.offset);
    updateActive();
  } catch {
    /* 静默跳过 */
  }
}

function scheduleSave() {
  dirty = true;
  setSaveState("saving");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 250);
}

/* ---------- 字数与占位符 ---------- */

function updateSelectionCount() {
  const sel = window.getSelection();
  if (sel && !sel.isCollapsed && sel.toString()) {
    countEl.textContent = t("countSelected", { chars: formatNumber(countNonWs(sel.toString())) });
    return;
  }
  updateCount();
}

function updateCount() {
  const cache = getDocCache();
  const titleCount = countNonWs(titleInput.value);
  const chars = cache.count + titleCount;
  countEl.textContent = settings.goal > 0
    ? t("countWithGoal", { chars: formatNumber(chars), goal: formatNumber(settings.goal) })
    : t("countPlain", { chars: formatNumber(chars) });
  editor.dataset.empty = String(cache.empty);
}

/* ---------- 当前段落与专注淡化 ---------- */

function directBlock(node, offset) {
  // 光标落到文末时，锚点可能是编辑器本身（offset=子节点数），需回退到最后一个子块
  if (node === editor) {
    const kids = editor.children;
    if (!kids.length) return null;
    const idx = Math.min(Math.max((offset ?? kids.length) - 1, 0), kids.length - 1);
    return kids[idx];
  }
  let el = node?.nodeType === 1 ? node : node?.parentElement;
  while (el && el.parentElement !== editor) el = el.parentElement;
  return el && el.parentElement === editor ? el : null;
}

let lastActiveBlock = null;

function clearActive() {
  if (lastActiveBlock) {
    lastActiveBlock.classList.remove("active");
    lastActiveBlock.previousElementSibling?.classList.remove("prev");
  }
  editor.classList.remove("has-active");
  lastActiveBlock = null;
}

function updateActive() {
  const sel = window.getSelection();
  // 以"活动端"（focus：光标真正闪烁的位置）为准，选区反向拖动时也能淡化正确的段落
  const node = sel?.focusNode || sel?.anchorNode;
  const block =
    node && editor.contains(node) ? directBlock(node, sel.focusNode ? sel.focusOffset : sel.anchorOffset) : null;
  if (block === lastActiveBlock) return;
  clearActive();
  editor.classList.toggle("has-active", Boolean(block));
  lastActiveBlock = block;
  if (!block) return;
  block.classList.add("active");
  block.previousElementSibling?.classList.add("prev");
}

/* ---------- 打字机滚动：只在光标溢出舒适区时轻推 ---------- */

let keyboardNav = false;

function maybeTypewriterScroll() {
  if (settings.typewriter !== "on") return;
  if (!editor.classList.contains("is-focused")) return;
  if (composing) return;

  const sel = window.getSelection();
  if (!sel?.isCollapsed || !editor.contains(sel.anchorNode)) return;

  let centerY = null;
  const range = sel.getRangeAt(0).cloneRange();
  range.collapse(true);
  const rects = range.getClientRects();
  if (rects.length) {
    const r = rects[rects.length - 1];
    centerY = r.top + r.height / 2;
  }

  if (centerY === null) {
    const block = directBlock(sel.anchorNode);
    if (!block) return;
    const r = block.getBoundingClientRect();
    centerY = r.top + r.height / 2;
  }

  const topBand = window.innerHeight * 0.18;
  const bottomBand = window.innerHeight * 0.62;
  if (centerY >= topBand && centerY <= bottomBand) return;

  const targetY = Math.max(
    0,
    window.scrollY + centerY - window.innerHeight * 0.42,
  );
  const distance = Math.abs(targetY - window.scrollY);
  window.scrollTo({
    top: targetY,
    /* 小距离直接到位，避免连续平滑滚动互相打架 */
    behavior: reducedMotion || distance < 120 ? "auto" : "smooth",
  });
}

/* ---------- 编辑器行为 ---------- */

let composing = false;

try {
  document.execCommand("defaultParagraphSeparator", false, "p");
} catch {
  /* 不支持的浏览器会自动退回块级序列化 */
}

function moveCaretTo(node, offset) {
  const range = document.createRange();
  range.setStart(node, offset);
  range.collapse(true);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

function caretToEnd() {
  const sel = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
  updateActive();
  refreshCaret(true);
}

/* ---------- 自绘光标（仿 VS Code）：快速到位再柔和收尾 + 停顿后闪烁 ----------
   VS Code 的光标是绝对定位的 div：位置变化靠 CSS transition 滑过去；打字 / 移动时保持实心，
   停下 500ms 后才开始闪。动效参数按通用动效规范取"短而克制"（见 style.css 注释）。
   原生光标在正文里始终隐藏（caret-color: transparent），IME 组字期间也由自绘光标跟随；
   只有系统开启"减少动态效果"时才恢复原生光标。 */

const CARET_BLINK_DELAY = 500; // 停顿多久后开始闪（与 VS Code 的 BLINK_INTERVAL 一致）
const CARET_HALF_WIDTH = 1; // 2px 宽光标骑在字符边界上：左移 1px

let caretShown = false;
let lastCaretPos = null;
let caretAnimUntil = 0;
let caretBlinkTimer = null;

function caretMode() {
  return reducedMotion ? "native" : settings.caret;
}

function clearCaretBlink() {
  clearTimeout(caretBlinkTimer);
  caretBlinkTimer = null;
  caretLayer.classList.remove("is-blinking");
}

function scheduleCaretBlink() {
  clearCaretBlink();
  if (caretMode() === "native" || settings.caret === "solid") return;
  caretBlinkTimer = setTimeout(() => {
    if (caretShown) caretLayer.classList.add("is-blinking");
  }, CARET_BLINK_DELAY);
}

function setCaretParts(x, y, height) {
  caretEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  caretEl.style.height = `${height.toFixed(2)}px`;
}

function showCaret(pos, animate) {
  const sheetRect = sheetEl.getBoundingClientRect();
  const x = pos.left - sheetRect.left - CARET_HALF_WIDTH;
  const y = pos.top - sheetRect.top;
  const instant = !animate || !caretShown;

  // 目标位置没变（布局回调的重复刷新）：直接跳过，别打断正在滑的过渡
  if (
    caretShown &&
    lastCaretPos &&
    Math.abs(lastCaretPos.x - x) < 0.5 &&
    Math.abs(lastCaretPos.y - y) < 0.5 &&
    Math.abs(lastCaretPos.height - pos.height) < 0.5
  ) {
    scheduleCaretBlink();
    return;
  }
  lastCaretPos = { x, y, height: pos.height };
  if (!instant) caretAnimUntil = performance.now() + 180;

  if (instant) {
    // 首次出现 / 失焦后重新出现 / 布局变化：直接定位，不能让光标从旧位置"飞"过来
    caretLayer.classList.add("is-instant");
    caretLayer.classList.remove("is-blinking");
  }
  setCaretParts(x, y, pos.height);
  caretLayer.classList.add("is-visible");
  if (instant) {
    void caretLayer.offsetWidth; // 先让无过渡的定位落地，之后的移动才带过渡
    caretLayer.classList.remove("is-instant");
  }
  caretShown = true;
  scheduleCaretBlink();
}

function hideCaret() {
  if (!caretShown && !caretLayer.classList.contains("is-visible")) return;
  caretShown = false;
  lastCaretPos = null;
  lastCaretSigKey = null;
  clearCaretBlink();
  caretLayer.classList.remove("is-selecting");
  caretLayer.classList.add("is-instant");
  caretLayer.classList.remove("is-visible");
  void caretLayer.offsetWidth;
  caretLayer.classList.remove("is-instant");
}

// 焦点离开文字区（正文 / 标题）之后才藏光标。标题和正文之间切换时保持同一根光标，
// 由新获得焦点的一方把它滑到新位置（标题和正文在同一个 .sheet 里，坐标是连续的）。
// 用 setTimeout(0) 等焦点切换（blur → focus）完成后再判断新的 activeElement。
function scheduleHideCaret() {
  setTimeout(() => {
    const active = document.activeElement;
    if (active !== editor && active !== titleInput) hideCaret();
  }, 0);
}

let caretRefreshRaf = 0;
let lastCaretSigKey = null;

function scheduleCaretRefresh() {
  if (caretRefreshRaf) return;
  caretRefreshRaf = requestAnimationFrame(() => {
    caretRefreshRaf = 0;
    refreshCaret(true);
  });
}

function getCaretSigKey() {
  const active = document.activeElement;
  if (active === titleInput) {
    return (
      "t:" +
      (titleInput.selectionStart ?? -1) +
      ":" +
      (titleInput.selectionEnd ?? -1) +
      ":" +
      (titleInput.selectionDirection || "") +
      ":" +
      titleInput.value +
      ":" +
      titleInput.scrollLeft
    );
  }
  if (active === editor) {
    const sel = window.getSelection();
    if (!sel || !sel.focusNode) return "e:none";
    return { f: sel.focusNode, fo: sel.focusOffset, a: sel.anchorNode, ao: sel.anchorOffset, c: sel.isCollapsed, comp: composing };
  }
  return "x";
}

function sameCaretSig(a, b) {
  if (!a || !b) return false;
  if (typeof a === "string" || typeof b === "string") return a === b;
  return a.f === b.f && a.fo === b.fo && a.a === b.a && a.ao === b.ao && a.c === b.c && a.comp === b.comp;
}

function refreshCaret(animate = true) {
  if (caretMode() === "native") {
    hideCaret();
    return;
  }
  const sigKey = getCaretSigKey();
  if (caretShown && sameCaretSig(sigKey, lastCaretSigKey)) return;
  lastCaretSigKey = sigKey;
  const active = document.activeElement;
  let pos = null;
  let selecting = false;

  if (active === titleInput) {
    // 标题输入框：没有 DOM Range 可用，用隐藏镜像按 selectionStart/End 量出光标位置
    const start = titleInput.selectionStart ?? titleInput.value.length;
    const end = titleInput.selectionEnd ?? start;
    selecting = start !== end;
    pos = measureTitleCaret(selecting);
  } else if (active === editor) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.focusNode) {
      if (!composing) hideCaret();
      return;
    }

    const collapsed = sel.isCollapsed;
    // IME 拼字过程中 Chrome 会先给出"整段拼音被选中"的瞬时选态（compositionupdate 之后、input 之前）。
    // 这时不能把光标藏掉/重置，否则紧接着的定位会走"瞬间到位"，拼音期间就没有滑动动效了。
    if (composing && !collapsed) return;

    if (!editor.contains(sel.focusNode) || !editor.contains(sel.anchorNode)) {
      hideCaret();
      return;
    }

    // 有选区时，光标落在"活动端"（鼠标拖动 / Shift+方向键最后到达的那一端：可能是左侧也可能是右侧），
    // 和输入法、多数编辑器的习惯一致；选区折叠后活动端就是唯一的光标位置。
    selecting = !collapsed;
    pos = measureCaretAt(sel.focusNode, sel.focusOffset);
  } else {
    hideCaret();
    return;
  }

  if (!pos) {
    hideCaret();
    return;
  }
  caretLayer.classList.toggle("is-selecting", selecting);
  showCaret(pos, animate);
}

/* 标题输入框的光标矩形。
   <input> 里拿不到 DOM 选区，用隐藏镜像 span 复刻标题的字体 / 字号 / 字重 / 字距：
   - 光标 x = 输入框内容左缘 − 横向滚动量 + 光标前文字的排版宽度
   - 光标高 = 折叠 Range 在镜像里量到的字体行高（与正文同一套字体度量）
   - 垂直方向与输入框垂直居中（标题 line-height 1.5 > 字体 ascent+descent，原生光标就是这样居中） */
function measureTitleCaret(selecting) {
  const value = titleInput.value;
  const start = titleInput.selectionStart ?? value.length;
  const end = titleInput.selectionEnd ?? start;
  // 选区有方向时，活动端（闪烁光标所在的一端）是反向选择的起点、正向选择的终点
  const caretIndex = selecting && titleInput.selectionDirection === "backward" ? start : end;
  const cs = getComputedStyle(titleInput);
  const inputRect = titleInput.getBoundingClientRect();

  const mirrorSig = [
    cs.fontFamily,
    cs.fontSize,
    cs.fontWeight,
    cs.fontStyle,
    cs.letterSpacing,
    cs.fontVariant,
    cs.textTransform,
  ].join("|");
  if (mirrorSig !== measureTitleCaret._sig) {
    measureTitleCaret._sig = mirrorSig;
    titleMirror.style.fontFamily = cs.fontFamily;
    titleMirror.style.fontSize = cs.fontSize;
    titleMirror.style.fontWeight = cs.fontWeight;
    titleMirror.style.fontStyle = cs.fontStyle;
    titleMirror.style.letterSpacing = cs.letterSpacing;
    titleMirror.style.fontVariant = cs.fontVariant;
    titleMirror.style.textTransform = cs.textTransform;
  }
  // 末尾加一个零宽字符：即使光标前是空格，镜像宽度也能把空格算进去
  titleMirror.textContent = `${value.slice(0, caretIndex)}\u200b`;

  let prefixWidth = titleMirror.getBoundingClientRect().width;
  let height = 0;
  const textNode = titleMirror.firstChild;
  if (textNode) {
    const range = document.createRange();
    range.setStart(textNode, caretIndex);
    range.collapse(true);
    const rect = lastVisibleRect(range);
    if (rect) height = rect.height;
  }
  if (!(height > 0)) {
    // 极端兜底：按已知字体度量估算（思源宋体 1.44em，文楷 1.32em）
    height = parseFloat(cs.fontSize) * (settings.font === "wenkai" ? 1.32 : 1.44);
  }

  const paddingLeft = parseFloat(cs.paddingLeft) || 0;
  const scroll = titleInput.scrollLeft || 0;
  let left = inputRect.left + paddingLeft - scroll + prefixWidth;
  // 输入框横向滚动时，光标不能越过左右内缘
  left = Math.min(Math.max(left, inputRect.left), inputRect.right - 2);
  const top = inputRect.top + (inputRect.height - height) / 2;
  return { left, top, height };
}

/* 光标矩形（视口坐标）。在文字边界上，Chrome 折叠 Range 的 client rect 就是原生光标的位置：
   x = 光标左缘，top / height = 光标高度（按首选字体度量）。空行、段尾换行时 Chrome 不给 rect，
   走 fallbackCaret。 */
function measureCaretAt(node, offset) {
  const range = document.createRange();
  try {
    range.setStart(node, offset);
    range.collapse(true);
  } catch {
    return fallbackCaret(node, offset);
  }
  const rect = lastVisibleRect(range);
  if (rect) return { left: rect.left, top: rect.top, height: rect.height };
  return fallbackCaret(node, offset);
}

function fallbackCaret(node, offset) {
  const block = directBlock(node, offset);
  if (!block) return null;
  const blockRect = block.getBoundingClientRect();
  const pointNode = node === editor ? block : node;
  const pointOffset = node === editor ? block.childNodes.length : offset;

  // 1) <br> 占位：Chrome 里 <br> 的矩形恰好就是它所在行的光标矩形（空段落、Shift+Enter 产生的空行都适用）
  const brs = block.querySelectorAll("br");
  if (brs.length) {
    let pointRange = null;
    try {
      pointRange = document.createRange();
      pointRange.setStart(pointNode, pointOffset);
      pointRange.collapse(true);
    } catch {
      pointRange = null;
    }
    if (pointRange) {
      let next = null;
      let prev = null;
      brs.forEach((br) => {
        const brRange = document.createRange();
        brRange.selectNode(br);
        const cmp = pointRange.compareBoundaryPoints(Range.START_TO_START, brRange);
        if (cmp <= 0) {
          if (!next) next = br;
        } else {
          prev = br;
        }
      });
      const chosen = next || prev;
      if (chosen) {
        const r = chosen.getBoundingClientRect();
        if (r.height > 0) return { left: r.left, top: r.top, height: r.height };
      }
    }
  }

  // 2) pre-wrap 下 Chrome 原生 Shift+Enter 产生的 "\n" 文本节点：往前找同一行或上一行可见文字的矩形，
  //    每跨过一个换行就往下加一个行高
  const byText = textNewlineCaret(block, blockRect, pointNode, pointOffset);
  if (byText) return byText;

  const h = defaultCaretHeight();
  const lh = lineHeightPx();
  return { left: blockRect.left, top: blockRect.top + Math.max(0, (lh - h) / 2), height: h };
}

/* 行高与默认光标高只依赖字体+字号，缓存后避免反复 getComputedStyle */
let metricsCache = { key: "", lineHeight: 37, caretHeight: 0 };

function metricsKey() {
  return settings.font + "|" + settings.size;
}

function lineHeightPx() {
  const key = metricsKey();
  if (metricsCache.key === key) return metricsCache.lineHeight;
  const v = parseFloat(getComputedStyle(editor).lineHeight);
  const lh = Number.isFinite(v) && v > 0 ? v : 37;
  metricsCache = { key, lineHeight: lh, caretHeight: 0 };
  return lh;
}

function lastVisibleRect(range) {
  const rects = range.getClientRects();
  for (let i = rects.length - 1; i >= 0; i--) {
    if (rects[i].height > 0) return rects[i];
  }
  return null;
}

function lastTextRect(textNode, end) {
  const range = document.createRange();
  try {
    range.setStart(textNode, 0);
    range.setEnd(textNode, end);
  } catch {
    return null;
  }
  return lastVisibleRect(range);
}

function defaultCaretHeight() {
  const key = metricsKey();
  if (metricsCache.key === key && metricsCache.caretHeight) return metricsCache.caretHeight;
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node;
  let h = 0;
  while ((node = walker.nextNode())) {
    if (!node.textContent) continue;
    const r = lastTextRect(node, node.textContent.length);
    if (r) {
      h = r.height;
      break;
    }
  }
  if (!h) h = Math.round(lineHeightPx() * 0.78);
  metricsCache = { key: metricsKey(), lineHeight: lineHeightPx(), caretHeight: h };
  return h;
}

function textNewlineCaret(block, blockRect, pointNode, pointOffset) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  if (!texts.length) return null;

  let target = null;
  let offset = 0;
  if (pointNode.nodeType === 3) {
    target = pointNode;
    offset = pointOffset;
  } else {
    // 元素锚点（空段落 / 段尾）：换算到相邻的文本节点
    const child = pointNode.childNodes[pointOffset] || null;
    const prev = pointOffset > 0 ? pointNode.childNodes[pointOffset - 1] : null;
    if (child && child.nodeType === 3) {
      target = child;
      offset = 0;
    } else if (child && child.nodeType === 1) {
      target = document.createTreeWalker(child, NodeFilter.SHOW_TEXT).nextNode();
      offset = 0;
    } else if (prev && prev.nodeType === 3) {
      target = prev;
      offset = prev.length;
    } else if (prev && prev.nodeType === 1) {
      const w = document.createTreeWalker(prev, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        target = n;
        offset = n.length;
      }
    }
  }
  const idx = target ? texts.indexOf(target) : -1;
  if (idx < 0) return null;

  const lh = lineHeightPx();
  const countNewlines = (s) => (s.match(/\n/g) || []).length;
  const trailingNewlines = (s) => (s.match(/\n*$/) || [""])[0].length;

  let breaks = 0;
  let ref = null;
  const before = target.textContent.slice(0, offset);
  const trail = trailingNewlines(before);
  const visible = before.slice(0, before.length - trail);
  if (visible) {
    const r = lastTextRect(target, visible.length);
    if (r) {
      ref = r;
      breaks = trail;
    }
  }
  if (!ref) {
    breaks = countNewlines(before);
    for (let i = idx - 1; i >= 0; i--) {
      const t = texts[i];
      const s = t.textContent;
      const tr = trailingNewlines(s);
      const vis = s.slice(0, s.length - tr);
      if (vis) {
        const r = lastTextRect(t, vis.length);
        if (r) {
          ref = r;
          breaks += tr;
          break;
        }
      }
      breaks += countNewlines(s);
    }
  }
  if (!ref) {
    const h = defaultCaretHeight();
    return { left: blockRect.left, top: blockRect.top + Math.max(0, (lh - h) / 2) + breaks * lh, height: h };
  }
  if (breaks === 0) return { left: ref.right, top: ref.top, height: ref.height };
  return { left: blockRect.left, top: ref.top + breaks * lh, height: ref.height };
}

// execCommand("insertText") 在主流浏览器里都能把多行文本转成正确的段落 / <br>；
// 它返回 false 或抛错时，用 Range 手工插入同样的结构（同样遵循占位 <br> 约定）。
function insertPlainTextFallback(text) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  range.deleteContents();

  const fragment = document.createDocumentFragment();
  const nodes = [];
  text.split("\n").forEach((line, i) => {
    if (i > 0) {
      const br = document.createElement("br");
      fragment.appendChild(br);
      nodes.push(br);
    }
    if (line) {
      const t = document.createTextNode(line);
      fragment.appendChild(t);
      nodes.push(t);
    }
  });
  if (nodes.length === 0 || text.endsWith("\n")) {
    const br = document.createElement("br");
    fragment.appendChild(br);
    nodes.push(br);
  }
  range.insertNode(fragment);

  const after = document.createRange();
  after.setStartAfter(nodes[nodes.length - 1]);
  after.collapse(true);
  sel.removeAllRanges();
  sel.addRange(after);

  // 程序化修改不会触发 input，手动同步一次状态
  editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
}

function insertPlainText(text) {
  const value = cleanupText(text);
  if (!value) return;
  let ok = false;
  try {
    ok = document.execCommand("insertText", false, value);
  } catch {
    ok = false;
  }
  if (!ok) insertPlainTextFallback(value);
}

editor.addEventListener("focus", () => {
  editor.classList.add("is-focused");
  updateActive();
  // 等鼠标按下带来的选区更新完成后再定位：
  // 从空白 / 面板点进来时光标本来就是隐藏的，会直接出现；从标题切过来时则平滑滑到正文里
  requestAnimationFrame(() => refreshCaret(true));
});

editor.addEventListener("blur", () => {
  saveCaretPos();
  editor.classList.remove("is-focused");
  clearActive();
  scheduleHideCaret();
  maybeLoadExternalOnBlur();
});

// IME 组字（拼音）期间不切回原生光标：Chrome 会把选区停在拼音末尾，自绘光标照常跟着走，
// 这样打字、组字、上屏全程都是同一根光标，不会突然变成系统默认的 1px 闪烁光标。
editor.addEventListener("compositionstart", () => {
  composing = true;
  refreshCaret(true);
});

editor.addEventListener("compositionupdate", () => {
  scheduleCaretRefresh();
});

editor.addEventListener("compositionend", () => {
  composing = false;
  updateCount();
  updateActive();
  scheduleSave();
  scheduleCaretRefresh();
  requestAnimationFrame(maybeTypewriterScroll);
});

editor.addEventListener("input", (e) => {
  bumpDocVersion();
  if (!composing && !e.isComposing) {
    updateSelectionCount();
    updateActive();
  }
  scheduleCaretRefresh();
  if (!composing && !e.isComposing) requestAnimationFrame(maybeTypewriterScroll);
  if (findInput.value.trim()) scheduleFindRefresh(false);
  scheduleSave();
});

editor.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return;

  // Tab 交给浏览器正常移焦（到 HUD「设置」）；需要全角缩进时用 Ctrl+]
  if ((e.ctrlKey || e.metaKey) && e.key === "]") {
    e.preventDefault();
    insertPlainText("　");
    return;
  }

  // 纯文本：屏蔽加粗 / 斜体 / 下划线，避免编辑区里出现与纯文本模型不一致的格式
  if ((e.ctrlKey || e.metaKey) && !e.altKey && ["b", "i", "u"].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
});

editor.addEventListener("beforeinput", (e) => {
  const type = e.inputType || "";
  if (type.startsWith("format") || type === "insertFromDrop") e.preventDefault();
});

editor.addEventListener("paste", (e) => {
  e.preventDefault();
  const text = e.clipboardData ? e.clipboardData.getData("text/plain") : "";
  if (text) insertPlainText(text);
});

// 拖放：编辑区内部的原生拖动沿用浏览器行为；从外面拖进来的内容只取纯文本
let draggingInside = false;

editor.addEventListener("dragstart", () => {
  draggingInside = true;
});

editor.addEventListener("dragend", () => {
  draggingInside = false;
});

editor.addEventListener("dragover", (e) => {
  if (draggingInside) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
});

editor.addEventListener("drop", (e) => {
  if (draggingInside) return;
  e.preventDefault();
  let range = null;
  if (typeof document.caretPositionFromPoint === "function") {
    const pos = document.caretPositionFromPoint(e.clientX, e.clientY);
    if (pos) {
      range = document.createRange();
      range.setStart(pos.offsetNode, pos.offset);
    }
  } else if (typeof document.caretRangeFromPoint === "function") {
    range = document.caretRangeFromPoint(e.clientX, e.clientY);
  }
  if (range && editor.contains(range.startContainer)) {
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  const file = e.dataTransfer?.files?.[0];
  if (file && file.size <= 2000000 && (file.type.startsWith("text") || /\.(txt|md)$/i.test(file.name))) {
    file
      .text()
      .then((t) => {
        if (t) insertPlainText(t);
      })
      .catch(() => {});
  } else {
    const text = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "";
    if (text) insertPlainText(text);
  }
  editor.focus({ preventScroll: true });
});

/* 双击空白处（短行右侧、行尾空白）：浏览器原生会把光标甩到下一段并只选中换行符，
   视觉上等于什么都没选。按编辑器惯例改为选中光标前的最后一个词段（Intl.Segmenter 切分） */
function paragraphTextIndex(block, node, offset) {
  const { segments } = collectBlockSegments(block);
  if (node.nodeType === 3) {
    const seg = segments.find((s) => s.node === node);
    return seg ? seg.start + offset : null;
  }
  if (node === block) {
    let index = 0;
    for (let i = 0; i < offset && i < block.childNodes.length; i++) {
      index += textOf(block.childNodes[i]).length;
    }
    return index;
  }
  return null;
}

function previousWordSegment(text, index) {
  if (index <= 0) return null;
  const prefix = text.slice(0, index);
  // 终点取光标处（只跳尾部空白）：词段后面的标点一并选入，不排除任何东西
  let end = index;
  while (end > 0 && /\s/.test(prefix[end - 1])) end -= 1;
  if (end === 0) return null;
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    try {
      const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
      let last = null;
      for (const seg of segmenter.segment(prefix.slice(0, end))) {
        if (seg.isWordLike) last = seg;
      }
      if (last) return { start: last.index, end };
    } catch {
      /* 回退到手工扫描 */
    }
  }
  let start = end;
  while (start > 0 && /[\p{L}\p{N}_]/u.test(prefix[start - 1])) start -= 1;
  // 手工回退时起点前的标点不包含（终点之后的标点已由 end 包含）
  if (start === end) {
    // 光标前全是标点：从终点往回扫到词边界为止整段选入
    while (start > 0 && !/\s/.test(prefix[start - 1])) start -= 1;
  }
  return start < end ? { start, end } : null;
}

editor.addEventListener("dblclick", () => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  if (sel.toString().trim() !== "") return;
  const range = sel.getRangeAt(0);
  let block = directBlock(range.startContainer, range.startOffset);
  if (!block) return;
  let index = paragraphTextIndex(block, range.startContainer, range.startOffset);
  if (index === 0) {
    if (sel.isCollapsed || !block.previousElementSibling) return;
    block = block.previousElementSibling;
    index = null;
  }
  const { text, segments } = collectBlockSegments(block);
  if (index == null || index > text.length) index = text.length;
  const seg = previousWordSegment(text, index);
  if (!seg) return;
  const startPt = pointForOffset(segments, seg.start, false);
  const endPt = pointForOffset(segments, seg.end, true);
  if (!startPt || !endPt) return;
  const replacement = document.createRange();
  try {
    replacement.setStart(startPt.node, startPt.offset);
    replacement.setEnd(endPt.node, endPt.offset);
  } catch {
    return;
  }
  sel.removeAllRanges();
  sel.addRange(replacement);
});

// 拖到编辑器以外的地方：什么也不做，防止把图片 / 文件直接拖进页面而离开应用
window.addEventListener("dragover", (e) => {
  if (!editor.contains(e.target)) e.preventDefault();
});

window.addEventListener("drop", (e) => {
  if (!editor.contains(e.target)) e.preventDefault();
});

editor.addEventListener("mousedown", () => {
  keyboardNav = false;
});

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "s") {
    e.preventDefault();
    saveNow();
    return;
  }
  keyboardNav = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", "Enter"].includes(e.key);
});

document.addEventListener("selectionchange", () => {
  // 标题输入框里的光标变化（方向键、鼠标选字、输入法）也走同一条自绘光标通道
  if (document.activeElement === titleInput) {
    scheduleCaretRefresh();
    return;
  }
  const sel = window.getSelection();
  if (!sel?.anchorNode || !editor.contains(sel.anchorNode)) {
    updateCount();
    scheduleHideCaret();
    return;
  }
  if (composing) {
    // 组字期间只让光标跟着拼音走，不改段落淡化、不触发打字机滚动
    scheduleCaretRefresh();
    return;
  }
  updateActive();
  updateSelectionCount();
  scheduleCaretRefresh();
  if (keyboardNav) requestAnimationFrame(maybeTypewriterScroll);
});

/* 点击纸面空白处 / 从正文里拖选到空白处松开：两种情况都会在纸面上派发 click，必须区分开。
   - 真正的"点空白"：回到刚打开页面时的状态——失焦、清掉选区、取消专注淡化，不放置光标
   - 在正文或标题里按下鼠标拖选、在空白处松开：保留选区，不能把光标甩到文末 */
let pointerDownInText = false;

window.addEventListener(
  "pointerdown",
  (e) => {
    pointerDownInText = editor.contains(e.target) || titleInput.contains(e.target);
  },
  true,
);

function leaveEditing() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount) sel.removeAllRanges();
  updateCount();
  const active = document.activeElement;
  if (active === editor || active === titleInput) active.blur();
  editor.classList.remove("is-focused");
  clearActive();
  hideCaret();
}

paper.addEventListener("click", (e) => {
  // 拖选的 mouseup 落在空白处时，click 的 target 是按下与松开的公共祖先（纸面），
  // 但 pointerdown 发生在文字里——这是拖选的一部分，不是点空白
  if (pointerDownInText) return;
  if (e.target.closest("input, button")) return;
  if (editor.contains(e.target)) return;
  leaveEditing();
});

/* 标题输入框：与正文共用同一根自绘光标（隐藏原生光标，靠镜像定位） */
titleInput.addEventListener("focus", () => {
  requestAnimationFrame(() => refreshCaret(true));
});

titleInput.addEventListener("blur", () => {
  updateCount();
  scheduleHideCaret();
  maybeLoadExternalOnBlur();
});

titleInput.addEventListener("input", () => {
  updateCount();
  scheduleSave();
  scheduleCaretRefresh();
});

// 方向键 / Home / End 移动光标、鼠标点选与拖选、选中文字：经统一调度在一帧内量一次
titleInput.addEventListener("keyup", scheduleCaretRefresh);
titleInput.addEventListener("mouseup", scheduleCaretRefresh);
titleInput.addEventListener("select", scheduleCaretRefresh);
titleInput.addEventListener("pointerdown", scheduleCaretRefresh);

// 标题里按 Enter：进入正文开头，键盘流不用再找鼠标
titleInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  editor.focus({ preventScroll: true });
  const first = editor.firstElementChild;
  if (first) moveCaretTo(first, 0);
  else caretToEnd();
  updateActive();
  // 光标从标题滑到正文开头（同一根光标，带过渡）
  refreshCaret(true);
});

/* ---------- 设置面板 ---------- */

// 分段选择器（字体 / 光标 / 主题 / 专注 / 滚动）的选中态滑块：
// 每个分段组注入一个 .seg-thumb，按选中按钮的偏移量与尺寸定位，切换时靠 transform / width 过渡滑过去
const segGroups = [...panel.querySelectorAll(".segmented")].filter((group) => group.querySelector("[data-set]"));
const segThumbs = new Map();

segGroups.forEach((group) => {
  const thumb = document.createElement("span");
  thumb.className = "seg-thumb is-instant";
  thumb.setAttribute("aria-hidden", "true");
  group.prepend(thumb);
  segThumbs.set(group, thumb);
});

let segAnimUntil = 0;

function updateSegThumbs(animate = false) {
  if (animate) segAnimUntil = performance.now() + 400;
  // 先批量读几何、再统一写样式，避免逐组读写交错的同步布局
  const jobs = [];
  for (const group of segGroups) {
    const thumb = segThumbs.get(group);
    const active = group.querySelector("button.is-on");
    if (!active || group.offsetParent === null) {
      // 面板隐藏时量不到尺寸：等面板打开时再定位
      jobs.push({ thumb, hidden: true, on: Boolean(active) });
      continue;
    }
    jobs.push({
      thumb,
      w: active.offsetWidth,
      h: active.offsetHeight,
      x: active.offsetLeft,
      y: active.offsetTop,
    });
  }
  for (const job of jobs) {
    if (job.hidden) {
      job.thumb.style.opacity = job.on ? "1" : "0";
      continue;
    }
    if (!animate) job.thumb.classList.add("is-instant");
    else job.thumb.classList.remove("is-instant");
    job.thumb.style.width = `${job.w}px`;
    job.thumb.style.height = `${job.h}px`;
    job.thumb.style.transform = `translate3d(${job.x}px, ${job.y}px, 0)`;
    job.thumb.style.opacity = "1";
  }
  if (!animate && jobs.length) {
    void jobs[0].thumb.offsetWidth;
    jobs.forEach((job) => job.thumb.classList.remove("is-instant"));
  }
}

/* ---------- 弹窗分类切换：左导航 ↔ 右面板（仅切换显示，控件与逻辑不变） ---------- */

const panelTabs = [...document.querySelectorAll("[data-panel-tab]")];
const panelPanes = [...document.querySelectorAll("[data-panel-pane]")];
const panelScroll = document.querySelector(".panel-scroll");

// 右列滚动条已隐藏：只有确实还有内容没读完时，才在底部亮起渐隐提示
function updateScrollFade() {
  if (!panelScroll) return;
  const max = panelScroll.scrollHeight - panelScroll.clientHeight;
  panelScroll.classList.toggle("show-bottom-fade", max > 4 && panelScroll.scrollTop < max - 4);
}

panelScroll?.addEventListener("scroll", updateScrollFade, { passive: true });
let scrollFadeRaf = 0;
window.addEventListener("resize", () => {
  if (scrollFadeRaf) return;
  scrollFadeRaf = requestAnimationFrame(() => {
    scrollFadeRaf = 0;
    updateScrollFade();
  });
});

function activatePanelPane(name, { focus = false } = {}) {
  const tab = panelTabs.find((t) => t.dataset.panelTab === name);
  panelTabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("is-on", on);
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panelPanes.forEach((pane) => {
    pane.hidden = pane.dataset.panelPane !== name;
  });
  // 面板从隐藏切回可见后，分段滑块需先无过渡地对齐到选中项（隐藏时量不到尺寸）
  requestAnimationFrame(() => {
    updateSegThumbs(false);
    updateScrollFade();
  });
  if (focus) tab.focus();
}

panelTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activatePanelPane(tab.dataset.panelTab));
  tab.addEventListener("keydown", (e) => {
    let next = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (index + 1) % panelTabs.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (index - 1 + panelTabs.length) % panelTabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = panelTabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    activatePanelPane(panelTabs[next].dataset.panelTab, { focus: true });
  });
});

function commitSettings() {
  applySettings();
  saveSettings();
}

function stepSetting(key, delta, min, max) {
  settings[key] = Math.min(max, Math.max(min, settings[key] + delta));
  commitSettings();
}

/* 主题切换用 View Transitions API 做一次整页交叉淡化（约 280ms，Material 的 fade-through 思路：
   旧画面淡出、新画面淡入，避免十几种颜色各自以不同速度渐变而显得零碎）。
   切换期间暂停各元素自带的颜色过渡，否则新快照会拍到过渡起点（旧颜色）。
   浏览器不支持或系统开启"减少动态效果"时，退回各元素原有的 CSS 颜色过渡。 */
function setThemeWithTransition(nextTheme) {
  const commit = () => {
    settings.theme = nextTheme;
    commitSettings();
  };
  if (typeof document.startViewTransition !== "function" || reducedMotion) {
    commit();
    return;
  }
  const root = document.documentElement;
  root.classList.add("theme-switching");
  const transition = document.startViewTransition(commit);
  transition.finished.finally(() => {
    root.classList.remove("theme-switching");
    void root.offsetWidth; // 先让"过渡已恢复"落地，滑块接下来的移动才会带过渡动画
    updateSegThumbs(true);
  });
}

setButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.set;
    const value = btn.dataset.value;
    const changed = settings[key] !== value;
    if (!changed) return;
    if (key === "theme") {
      setThemeWithTransition(value);
      return;
    }
    settings[key] = value;
    commitSettings();
    updateSegThumbs(true);
  });
});

sizeDownBtn.addEventListener("click", () => stepSetting("size", -1, SIZE_MIN, SIZE_MAX));
sizeUpBtn.addEventListener("click", () => stepSetting("size", 1, SIZE_MIN, SIZE_MAX));
goalDownBtn.addEventListener("click", () => stepSetting("goal", -500, 0, 10000));
goalUpBtn.addEventListener("click", () => stepSetting("goal", 500, 0, 10000));

/* ---------- 设置与工具弹窗：开关、焦点管理 ---------- */

const panelCloseBtn = document.getElementById("panelClose");
const modalBackdrop = document.getElementById("modalBackdrop");
let panelCloseTimer = null;

const FOCUSABLE_SELECTOR =
  'button:not(:disabled):not([hidden]), input:not(:disabled):not([type="hidden"]), [href], select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function panelFocusable() {
  return [...panel.querySelectorAll(FOCUSABLE_SELECTOR)].filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function openPanel() {
  clearTimeout(panelCloseTimer);
  panel.classList.remove("is-closing");
  modalBackdrop.classList.remove("is-closing");
  // 锁定背景滚动；按当前滚动条宽度补偿 padding，打开瞬间纸面不会横向跳一下
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.setProperty("--modal-sbw", `${Math.max(0, scrollbarWidth)}px`);
  document.documentElement.classList.add("modal-open");
  updateCustomScrollbar();
  panel.hidden = false;
  modalBackdrop.hidden = false;
  panelToggle.setAttribute("aria-expanded", "true");
  updateSegThumbs(false);
  requestAnimationFrame(updateScrollFade);
  renderHistoryList();
  hideFindbar();
  // 如果之前留有关键词，重新高亮一次
  refreshFind({ resetIndex: false });
  panelCloseBtn.focus({ preventScroll: true });
}

function closePanel({ restoreFocus = false } = {}) {
  panelToggle.setAttribute("aria-expanded", "false");
  resetNewPageConfirm();
  if (panel.hidden) return;

  // 查找：弹窗关掉后，如果有关键词和命中，保留高亮并显示底部查找条
  const query = findInput.value;
  if (query.trim()) refreshFind({ resetIndex: false });
  if (!query.trim() || findMatches.length === 0) clearFind();

  const finish = () => {
    panel.hidden = true;
    modalBackdrop.hidden = true;
    panel.classList.remove("is-closing");
    modalBackdrop.classList.remove("is-closing");
    document.documentElement.classList.remove("modal-open");
    updateCustomScrollbar();
    showFindbarIfNeeded();
  };
  clearTimeout(panelCloseTimer);
  if (reducedMotion) {
    finish();
  } else {
    panel.classList.add("is-closing");
    modalBackdrop.classList.add("is-closing");
    panelCloseTimer = setTimeout(finish, 180);
  }
  if (restoreFocus) panelToggle.focus({ preventScroll: true });
}

panelToggle.addEventListener("click", () => {
  if (!panel.hidden && !panel.classList.contains("is-closing")) {
    closePanel();
    return;
  }
  openPanel();
});

panelCloseBtn.addEventListener("click", () => {
  closePanel({ restoreFocus: true });
});

// 点遮罩关闭（点弹窗内部不关）
modalBackdrop.addEventListener("click", () => {
  closePanel({ restoreFocus: true });
});

// 弹窗打开时锁定滚轮 / 触摸滚动（遮罩盖在页面上，避免背景跟着滚）
modalBackdrop.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
modalBackdrop.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

// Esc 关闭弹窗（或查找条）；Tab 在弹窗内循环，不跑到背景里
document.addEventListener("keydown", (e) => {
  if (!panel.hidden) {
    if (e.key === "Escape") {
      e.preventDefault();
      closePanel({ restoreFocus: true });
      return;
    }
    if (e.key === "Tab") {
      const items = panelFocusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
    return;
  }
  if (e.key === "Escape" && findbarShown) {
    e.preventDefault();
    clearFind();
  }
});

// 点弹窗外（比如 HUD）也关闭：用 composedPath 判断（路径在派发时已定格），
// 点击中途被重渲染移除的元素（如删除/恢复按钮）也不会被误判为点在弹窗外
document.addEventListener("click", (e) => {
  if (panel.hidden) return;
  if (e.composedPath().includes(panel) || e.target.closest?.("#hud")) return;
  closePanel();
});

/* ---------- 下载为纯文本 ---------- */

function safeFileName(raw) {
  let base = String(raw || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/[. ]+$/g, "")
    .trim()
    .slice(0, 80)
    .replace(/[. ]+$/g, "");
  if (!base) return t("untitled");
  // Windows 保留设备名（CON、NUL、COM1…）不能直接当文件名
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base)) base = `_${base}`;
  return base;
}

// Blob URL 不能马上回收：下载交给浏览器的下载管理器是异步的，过早 revoke 会把下载取消。
// 留到下一次下载或页面卸载时再回收。
let lastBlobUrl = null;

function releaseBlobUrl() {
  if (lastBlobUrl) {
    URL.revokeObjectURL(lastBlobUrl);
    lastBlobUrl = null;
  }
}

function downloadTextFile(filename, content) {
  releaseBlobUrl();
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  lastBlobUrl = url;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function downloadExport(kind) {
  const title = titleInput.value.trim();
  const body = plainText().trim();
  if (kind === "md") {
    downloadTextFile(`${safeFileName(title)}.md`, `${title ? `# ${title}\n\n` : ""}${body}\n`);
  } else {
    downloadTextFile(`${safeFileName(title)}.txt`, `${[title, body].filter(Boolean).join("\n\n")}\n`);
  }
}

document.getElementById("downloadBtn").addEventListener("click", () => downloadExport("txt"));
document.getElementById("downloadMdBtn").addEventListener("click", () => downloadExport("md"));

const fullscreenBtn = document.getElementById("fullscreenBtn");

function syncFullscreenBtn() {
  if (fullscreenBtn) fullscreenBtn.textContent = t(document.fullscreenElement ? "fullscreenExit" : "fullscreenBtn");
}

fullscreenBtn?.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
});
document.addEventListener("fullscreenchange", syncFullscreenBtn);

/* ---------- 本地快照历史：仅手动保存，最多 5 份 ---------- */

const HISTORY_KEY = "wenen-history-v1";
const HISTORY_LIMIT = 5;
const historyListEl = document.getElementById("historyList");

let historyCache = null;

function loadHistory() {
  if (historyCache) return historyCache;
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    historyCache = Array.isArray(raw) ? raw.filter((h) => h && Array.isArray(h.paragraphs)) : [];
  } catch {
    historyCache = [];
  }
  return historyCache;
}

function saveHistory(list) {
  let trimmed = list.slice(0, HISTORY_LIMIT);
  let text = JSON.stringify(trimmed);
  while (text.length > 1500000 && trimmed.length > 1) {
    trimmed = trimmed.slice(0, -1);
    text = JSON.stringify(trimmed);
  }
  historyCache = trimmed;
  try {
    localStorage.setItem(HISTORY_KEY, text);
  } catch {
    try {
      historyCache = trimmed.slice(0, 3);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(historyCache));
    } catch {
      /* 配额不足时静默跳过 */
    }
  }
}

function captureSnapshot() {
  const snap = { at: Date.now(), title: titleInput.value, paragraphs: serialize() };
  const list = loadHistory();
  const last = list[0];
  if (last && last.title === snap.title && JSON.stringify(last.paragraphs) === JSON.stringify(snap.paragraphs)) return;
  list.unshift(snap);
  saveHistory(list);
  renderHistoryList();
}

function renderHistoryList() {
  if (!historyListEl) return;
  const list = loadHistory();
  if (!list.length) {
    historyListEl.hidden = true;
    historyListEl.replaceChildren();
    return;
  }
  historyListEl.hidden = false;
  const frag = document.createDocumentFragment();
  const head = document.createElement("p");
  head.className = "history-head";
  head.textContent = t("historyHead");
  frag.appendChild(head);
  list.slice(0, HISTORY_LIMIT).forEach((h, i) => {
    const row = document.createElement("div");
    row.className = "history-item";
    const d = new Date(h.at);
    const chars = countNonWs(plainText(h.paragraphs));
    const meta = document.createElement("span");
    meta.className = "history-meta";
    meta.textContent = formatHistoryMeta(d, h.title || t("untitled"), chars);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tool-run";
    btn.textContent = t("historyRestore");
    btn.dataset.restoreIndex = String(i);
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "tool-run is-danger";
    delBtn.textContent = t("historyDelete");
    delBtn.dataset.deleteIndex = String(i);
    row.append(meta, btn, delBtn);
    frag.appendChild(row);
  });
  historyListEl.replaceChildren(frag);
}

historyListEl?.addEventListener("click", (e) => {
  const delBtn = e.target.closest("[data-delete-index]");
  if (delBtn) {
    if (!delBtn.classList.contains("is-confirming")) {
      delBtn.classList.add("is-confirming");
      delBtn.textContent = t("historyDeleteConfirm");
      setTimeout(() => {
        if (delBtn.isConnected) {
          delBtn.classList.remove("is-confirming");
          delBtn.textContent = t("historyDelete");
        }
      }, 4000);
      return;
    }
    const delIndex = Number(delBtn.dataset.deleteIndex);
    const list = loadHistory();
    list.splice(delIndex, 1);
    saveHistory(list);
    renderHistoryList();
    setToolStatusKey("historyDeleted", null);
    // 焦点落到下一条同位按钮，列表空了则落到「保存」按钮，不掉回 body
    const nextDel = historyListEl.querySelector(`[data-delete-index="${Math.min(delIndex, list.length - 1)}"]`);
    if (nextDel) nextDel.focus({ preventScroll: true });
    else document.getElementById("saveSnapshotBtn")?.focus({ preventScroll: true });
    return;
  }
  const btn = e.target.closest("[data-restore-index]");
  if (!btn) return;
  const snap = loadHistory()[Number(btn.dataset.restoreIndex)];
  if (!snap) return;
  titleInput.value = typeof snap.title === "string" ? snap.title : "";
  applyToolParagraphs(snap.paragraphs);
  clearFind();
  renderHistoryList();
});

/* ---------- 导入 .txt / .md：Markdown 首行一级标题作标题 ---------- */

const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");

function applyImportedText(text) {
  const cleaned = cleanupText(text).trim();
  let body = cleaned;
  const heading = cleaned.match(/^#\s+(.+)\n+/);
  if (heading) {
    titleInput.value = heading[1].trim();
    body = cleaned.slice(heading[0].length).trim();
  }
  const paragraphs = body ? body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [""];
  applyToolParagraphs(paragraphs);
  clearFind();
  closePanel();
  editor.focus({ preventScroll: true });
  const first = editor.firstElementChild;
  if (first) moveCaretTo(first, 0);
}

importBtn?.addEventListener("click", () => importFile?.click());

document.getElementById("saveSnapshotBtn")?.addEventListener("click", () => {
  captureSnapshot();
  setToolStatusKey("snapshotSaved", null);
});

/* ---------- 赞助：二维码图放 public/sponsor/wechat.png、alipay.png 自动显示；
   OKX 收款地址填下面常量（USDT-TRC20）后显示可复制行。都未就绪时整区隐藏 ---------- */

const CRYPTO_ADDRESS = "";

const sponsorSection = document.getElementById("sponsorSection");

function maybeShowSponsor() {
  if (!sponsorSection) return;
  const anyReady = document.querySelector("#sponsorSection .sponsor-row:not([hidden])");
  if (anyReady) sponsorSection.hidden = false;
}

document.querySelectorAll("[data-sponsor-qr]").forEach((img) => {
  const row = img.closest("[data-sponsor-row]");
  const show = () => {
    if (row) row.hidden = false;
    maybeShowSponsor();
  };
  if (img.complete && img.naturalWidth > 0) show();
  else img.addEventListener("load", show);
});

if (CRYPTO_ADDRESS) {
  const cryptoRow = document.getElementById("cryptoRow");
  if (cryptoRow) {
    cryptoRow.hidden = false;
    document.getElementById("cryptoAddrText").textContent = CRYPTO_ADDRESS;
    maybeShowSponsor();
  }
  document.getElementById("copyCryptoBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CRYPTO_ADDRESS);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = CRYPTO_ADDRESS;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* 忽略 */
      }
      ta.remove();
    }
    setToolStatusKey("copied", null);
  });
}
importFile?.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  importFile.value = "";
  if (!file) return;
  if (file.size > 2000000) {
    setToolStatusKey("importTooLarge", null, { error: true });
    return;
  }
  try {
    applyImportedText(await file.text());
  } catch {
    /* 读取失败时不改动当前页 */
  }
});

/* ---------- 新建一页：两次点击确认，避免误清 ---------- */

const newPageBtn = document.getElementById("newPageBtn");
let confirmingNewPage = false;
let confirmTimer = null;

function resetNewPageConfirm() {
  clearTimeout(confirmTimer);
  confirmingNewPage = false;
  newPageBtn.textContent = t("newPageBtn");
  newPageBtn.classList.remove("is-confirming");
}

newPageBtn.addEventListener("click", () => {
  if (!confirmingNewPage) {
    confirmingNewPage = true;
    newPageBtn.textContent = t("confirmClear");
    newPageBtn.classList.add("is-confirming");
    confirmTimer = setTimeout(resetNewPageConfirm, 2800);
    return;
  }
  resetNewPageConfirm();
  titleInput.value = "";
  applyToolParagraphs([""]);
  clearFind();
  closePanel();
  window.scrollTo(0, 0);
  titleInput.focus();
});

/* ---------- 文本工具：清理空行 / 查找 / 正则替换 ---------- */

const findLayer = document.getElementById("findLayer");
const findInput = document.getElementById("findInput");
const findCountEl = document.getElementById("findCount");
const findPrevBtn = document.getElementById("findPrev");
const findNextBtn = document.getElementById("findNext");
const cleanBlankBtn = document.getElementById("cleanBlankBtn");
const regexFindInput = document.getElementById("regexFind");
const regexReplaceInput = document.getElementById("regexReplace");
const regexCaseSwitch = document.getElementById("regexIgnoreCase");
const regexRunBtn = document.getElementById("regexRun");
const toolStatusEl = document.getElementById("toolStatus");
const toolStatusText = document.getElementById("toolStatusText");
const findbar = document.getElementById("findbar");
const findbarQuery = document.getElementById("findbarQuery");
const findbarCount = document.getElementById("findbarCount");
const findbarPrev = document.getElementById("findbarPrev");
const findbarNext = document.getElementById("findbarNext");
const findbarClose = document.getElementById("findbarClose");

let findMatches = [];
let findTotal = 0;
let findActive = 0;
let findbarShown = false;
const MAX_FIND_HITS = 400;

/* ---- 工具状态条 ---- */

// 状态条按词条 + 参数记账（而不是存已翻译好的整句），语言切换时能用 repaintToolStatus 重新取词
let toolStatusState = null;
let toolStatusHideTimer = null;

function hideToolStatus() {
  clearTimeout(toolStatusHideTimer);
  toolStatusHideTimer = null;
  if (toolStatusEl.hidden) return;
  toolStatusEl.classList.remove("is-visible");
  toolStatusHideTimer = setTimeout(() => {
    toolStatusEl.hidden = true;
  }, reducedMotion ? 0 : 240);
}

/* toast 时长按文案长度定（Material 下限 4 秒、上限 10 秒，约 50ms/字）：
   短消息 4 秒，长错误信息最长 10 秒；悬停时暂停计时 */
function toastDurationMs(text, error) {
  const chars = [...text].length;
  return Math.min(10000, Math.max(error ? 6000 : 4000, 3000 + chars * 50));
}

function setToolStatusKey(key, params, { error = false } = {}) {
  toolStatusState = { key, params, error };
  clearTimeout(toolStatusHideTimer);
  toolStatusEl.hidden = false;
  toolStatusEl.classList.toggle("is-error", error);
  toolStatusText.textContent = t(key, params || undefined);
  requestAnimationFrame(() => toolStatusEl.classList.add("is-visible"));
  toolStatusHideTimer = setTimeout(hideToolStatus, toastDurationMs(toolStatusText.textContent, error));
}

function repaintToolStatus() {
  if (!toolStatusState || toolStatusEl.hidden) return;
  toolStatusText.textContent = t(toolStatusState.key, toolStatusState.params || undefined);
}

toolStatusEl.addEventListener("pointerenter", () => clearTimeout(toolStatusHideTimer));
toolStatusEl.addEventListener("pointerleave", () => {
  if (!toolStatusState) return;
  clearTimeout(toolStatusHideTimer);
  toolStatusHideTimer = setTimeout(hideToolStatus, toastDurationMs(toolStatusText.textContent, toolStatusState.error));
});

// 工具改写了整篇正文：重新渲染段落、同步字数与保存，光标与专注淡化回到未编辑状态
function applyToolParagraphs(paragraphs) {
  renderParagraphs(paragraphs);
  updateCount();
  clearActive();
  hideCaret();
  saveNow();
}

// 三件工具共用的提交尾巴：应用 → 状态提示 → 刷新查找
function commitToolChange(after, messageKey, messageParams) {
  applyToolParagraphs(after);
  setToolStatusKey(messageKey, messageParams);
  refreshFind({ resetIndex: true });
}

/* ---- 清理空行 ---- */

function cleanBlankLines() {
  const before = serialize();
  let removed = 0;
  const after = [];
  before.forEach((paragraph) => {
    if (paragraph === "") {
      removed += 1;
      return;
    }
    const kept = [];
    paragraph.split("\n").forEach((line) => {
      if (line.trim() === "") removed += 1;
      else kept.push(line);
    });
    if (kept.length) after.push(kept.join("\n"));
  });

  // 整篇本来就是空的：没有可清理的内容
  if (removed === 0 || (after.length === 0 && before.length === 1 && before[0] === "")) {
    setToolStatusKey("cleanBlankNone", null);
    return;
  }
  commitToolChange(after, "cleanBlankDone", { n: removed });
}

cleanBlankBtn.addEventListener("click", cleanBlankLines);

/* ---- 清除段首空格（每段开头的半角 / 全角空格、Tab） ---- */

const trimLeadBtn = document.getElementById("trimLeadBtn");

function trimLeadingSpaces() {
  const before = serialize();
  let changed = 0;
  const after = before.map((paragraph) => {
    // 空白但不含换行：空格、Tab、全角空格（U+3000）等；段首若有换行保持不动
    const trimmed = paragraph.replace(/^[^\S\n]+/, "");
    if (trimmed !== paragraph) changed += 1;
    return trimmed;
  });
  if (changed === 0) {
    setToolStatusKey("trimLeadNone", null);
    return;
  }
  commitToolChange(after, "trimLeadDone", { n: changed });
}

trimLeadBtn.addEventListener("click", trimLeadingSpaces);

/* ---- 正则替换 ---- */

function runRegexReplace() {
  const pattern = regexFindInput.value;
  if (pattern === "") {
    setToolStatusKey("regexEmpty", null, { error: true });
    regexFindInput.focus();
    return;
  }
  const flags = `g${regexCaseSwitch.getAttribute("aria-checked") === "true" ? "i" : ""}`;
  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (err) {
    setToolStatusKey("regexInvalid", { message: err.message }, { error: true });
    regexFindInput.focus();
    return;
  }

  const before = serialize();
  let total = 0;
  const after = before.map((paragraph) => {
    const matches = paragraph.match(regex);
    if (!matches || matches.length === 0) return paragraph;
    total += matches.length;
    return paragraph.replace(regex, regexReplaceInput.value);
  });

  if (total === 0) {
    setToolStatusKey("regexNoMatch", null);
    return;
  }
  commitToolChange(after, "regexDone", { n: total });
}

regexRunBtn.addEventListener("click", runRegexReplace);

// 忽略大小写开关：即时切换状态（圆点滑动由 CSS 负责）
regexCaseSwitch.addEventListener("click", () => {
  const on = regexCaseSwitch.getAttribute("aria-checked") !== "true";
  regexCaseSwitch.setAttribute("aria-checked", String(on));
  regexCaseSwitch.classList.toggle("is-on", on);
});
[regexFindInput, regexReplaceInput].forEach((input) => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      runRegexReplace();
    }
  });
});

/* ---- 查找：按段落纯文本找匹配，再把字符区间映射回 DOM Range，用叠加色块高亮（不改正文 DOM） ---- */

function collectBlockSegments(block) {
  let text = "";
  const segments = [];
  const walk = (node) => {
    if (node.nodeType === 3) {
      segments.push({ node, start: text.length, end: text.length + node.textContent.length });
      text += node.textContent;
    } else if (node.nodeName === "BR") {
      text += "\n";
    } else {
      node.childNodes.forEach(walk);
    }
  };
  walk(block);
  return { text, segments };
}

function pointForOffset(segments, offset, preferEnd) {
  if (!segments.length) return null;
  if (preferEnd) {
    for (let i = segments.length - 1; i >= 0; i--) {
      const s = segments[i];
      if (offset > s.start && offset <= s.end) return { node: s.node, offset: offset - s.start };
    }
    for (const s of segments) {
      if (s.start >= offset) return { node: s.node, offset: 0 };
    }
    const last = segments[segments.length - 1];
    return { node: last.node, offset: last.end - last.start };
  }
  for (const s of segments) {
    if (offset >= s.start && offset < s.end) return { node: s.node, offset: offset - s.start };
  }
  for (let i = segments.length - 1; i >= 0; i--) {
    const s = segments[i];
    if (offset <= s.end) return { node: s.node, offset: Math.min(s.end - s.start, Math.max(0, offset - s.start)) };
  }
  return { node: segments[0].node, offset: 0 };
}

function computeFindMatches(query) {
  const needle = query.toLowerCase();
  const results = [];
  let total = 0;
  if (!needle) return { matches: results, total: 0 };
  const sheetRect = sheetEl.getBoundingClientRect();

  for (const block of editor.children) {
    const { text, segments } = collectBlockSegments(block);
    if (!segments.length) continue;
    // 正文里的不间断空格在显示上等同于普通空格，查找时统一按普通空格比对
    const haystack = text.replace(/\u00a0/g, " ").toLowerCase();
    let from = 0;
    while (from <= haystack.length - needle.length) {
      const idx = haystack.indexOf(needle, from);
      if (idx < 0) break;
      const startPt = pointForOffset(segments, idx, false);
      const endPt = pointForOffset(segments, idx + needle.length, true);
      if (startPt && endPt) {
        total += 1;
        if (results.length < MAX_FIND_HITS) {
          const range = document.createRange();
          try {
            range.setStart(startPt.node, startPt.offset);
            range.setEnd(endPt.node, endPt.offset);
          } catch {
            total -= 1;
            from = idx + needle.length;
            continue;
          }
          const rects = [...range.getClientRects()]
            .filter((r) => r.width > 0.5 && r.height > 0)
            .map((r) => ({ x: r.left - sheetRect.left, y: r.top - sheetRect.top, w: r.width, h: r.height }));
          if (rects.length) results.push({ rects });
          else total -= 1;
        }
      }
      from = idx + needle.length;
    }
  }
  return { matches: results, total };
}

function renderFindHits() {
  const total = findMatches.length;
  const frag = document.createDocumentFragment();
  const drawn = [];
  if (total) {
    const limit = Math.min(total, MAX_FIND_HITS);
    for (let i = 0; i < limit; i++) drawn.push(i);
    if (findActive >= limit) drawn.push(findActive);
  }
  drawn.forEach((i) => {
    const active = i === findActive;
    findMatches[i].rects.forEach((r) => {
      const hit = document.createElement("div");
      hit.className = active ? "find-hit is-active" : "find-hit";
      hit.style.transform = `translate3d(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px, 0)`;
      hit.style.width = `${r.w.toFixed(1)}px`;
      hit.style.height = `${r.h.toFixed(1)}px`;
      frag.appendChild(hit);
    });
  });
  findLayer.replaceChildren(frag);
}

function updateFindCount() {
  const total = findTotal;
  const hasQuery = findInput.value.trim() !== "";
  const text = !hasQuery ? "0 / 0" : total ? `${findActive + 1} / ${total}` : t("findNoResults");
  findCountEl.textContent = text;
  if (findbarShown) findbarCount.textContent = total ? `${findActive + 1} / ${total}` : "0 / 0";
}

function refreshFind({ resetIndex = false } = {}) {
  const query = findInput.value;
  const computed = query.trim() ? computeFindMatches(query) : { matches: [], total: 0 };
  findMatches = computed.matches;
  findTotal = computed.total;
  if (resetIndex) findActive = 0;
  else findActive = Math.min(findActive, Math.max(0, findMatches.length - 1));
  renderFindHits();
  updateFindCount();
  if (findbarShown) {
    if (!query.trim() || findMatches.length === 0) hideFindbar();
    else findbarQuery.textContent = t("findQuery", { q: query });
  }
}

function scrollToFindActive() {
  const match = findMatches[findActive];
  if (!match || !match.rects.length) return;
  const sheetTop = sheetEl.getBoundingClientRect().top;
  const y = sheetTop + match.rects[0].y;
  const h = match.rects[0].h;
  const topBand = window.innerHeight * 0.18;
  const bottomBand = window.innerHeight * 0.72;
  if (y >= topBand && y + h <= bottomBand) return;
  const targetY = Math.max(0, window.scrollY + y + h / 2 - window.innerHeight * 0.4);
  window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
}

function goToFind(step) {
  if (!findMatches.length) return;
  findActive = (findActive + step + findMatches.length) % findMatches.length;
  renderFindHits();
  updateFindCount();
  scrollToFindActive();
}

function hideFindbar() {
  findbarShown = false;
  findbar.hidden = true;
}

function clearFind() {
  findMatches = [];
  findTotal = 0;
  findActive = 0;
  findLayer.replaceChildren();
  findInput.value = "";
  findCountEl.textContent = "0 / 0";
  hideFindbar();
}

// 弹窗关闭后，如果查找词有命中：保留正文高亮，并在底部显示查找条方便对照
function showFindbarIfNeeded() {
  if (!panel.hidden) return;
  const query = findInput.value;
  if (!query.trim() || findMatches.length === 0) {
    hideFindbar();
    return;
  }
  findbarShown = true;
  findbar.hidden = false;
  findbarQuery.textContent = t("findQuery", { q: query });
  updateFindCount();
  scrollToFindActive();
}

let findDebounceTimer = null;

function scheduleFindRefresh(resetIndex) {
  clearTimeout(findDebounceTimer);
  findDebounceTimer = setTimeout(() => {
    refreshFind({ resetIndex });
    if (!panel.hidden) scrollToFindActive();
  }, 150);
}

findInput.addEventListener("input", () => scheduleFindRefresh(true));

findInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    if (findMatches.length) goToFind(e.shiftKey ? -1 : 1);
  }
});

[findPrevBtn, findbarPrev].forEach((btn) => btn.addEventListener("click", () => goToFind(-1)));
[findNextBtn, findbarNext].forEach((btn) => btn.addEventListener("click", () => goToFind(1)));
findbarClose.addEventListener("click", clearFind);

// 正文变化（打字、新建一页等）时，查找高亮跟随更新（已并入 editor 的 input 处理器）
/* ---------- 自定义全局滚动条（overlay 拇指，不占布局空间；就绪后才隐藏原生条） ---------- */

const scrollbarOverlay = document.getElementById("scrollbarOverlay");
const scrollbarThumb = document.getElementById("scrollbarThumb");
let scrollbarHideTimer = null;
let scrollbarDrag = null;
let lastScrollbarPointerX = -1;

function scrollbarMetrics() {
  const viewportH = window.innerHeight;
  const scrollH = document.documentElement.scrollHeight;
  const maxScroll = scrollH - viewportH;
  const trackH = viewportH - 6;
  const thumbH = maxScroll > 0 ? Math.min(trackH, Math.max(32, (trackH * viewportH) / scrollH)) : 0;
  return { maxScroll, trackH, thumbH };
}

function updateCustomScrollbar(m) {
  if (!scrollbarOverlay || !scrollbarThumb) return;
  m = m || scrollbarMetrics();
  const modalOpen = document.documentElement.classList.contains("modal-open");
  if (m.maxScroll <= 4 || modalOpen) {
    scrollbarOverlay.classList.remove("is-visible");
    return;
  }
  const travel = Math.max(0, m.trackH - m.thumbH);
  const y = 3 + (window.scrollY / m.maxScroll) * travel;
  scrollbarThumb.style.height = `${m.thumbH}px`;
  scrollbarThumb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
}

function showCustomScrollbar() {
  if (!scrollbarOverlay) return;
  const m = scrollbarMetrics();
  updateCustomScrollbar(m);
  if (m.maxScroll <= 4 || document.documentElement.classList.contains("modal-open")) return;
  scrollbarOverlay.classList.add("is-visible");
  clearTimeout(scrollbarHideTimer);
  if (!scrollbarDrag) {
    // 停滚 800ms 后淡出；指针仍停在右缘热区或拖拽中则保持显现
    scrollbarHideTimer = setTimeout(() => {
      if (scrollbarDrag || lastScrollbarPointerX >= window.innerWidth - 16) {
        showCustomScrollbar();
        return;
      }
      scrollbarOverlay.classList.remove("is-visible");
    }, 800);
  }
}

scrollbarThumb?.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  const m = scrollbarMetrics();
  if (m.maxScroll <= 0) return;
  e.preventDefault();
  try {
    scrollbarThumb.setPointerCapture(e.pointerId);
  } catch {
    /* 合成指针等无捕获场景下忽略，拖动仍由后续 move 跟随 */
  }
  scrollbarDrag = {
    id: e.pointerId,
    startY: e.clientY,
    startScroll: window.scrollY,
    travel: Math.max(0, m.trackH - m.thumbH),
    maxScroll: m.maxScroll,
  };
  scrollbarOverlay.classList.add("is-visible", "is-dragging");
  clearTimeout(scrollbarHideTimer);
});

scrollbarThumb?.addEventListener("pointermove", (e) => {
  if (!scrollbarDrag || e.pointerId !== scrollbarDrag.id || scrollbarDrag.travel <= 0) return;
  const top = scrollbarDrag.startScroll + ((e.clientY - scrollbarDrag.startY) * scrollbarDrag.maxScroll) / scrollbarDrag.travel;
  window.scrollTo({ top, behavior: "auto" });
});

function endScrollbarDrag(e) {
  if (!scrollbarDrag || e.pointerId !== scrollbarDrag.id) return;
  scrollbarDrag = null;
  scrollbarOverlay.classList.remove("is-dragging");
  showCustomScrollbar();
}

scrollbarThumb?.addEventListener("pointerup", endScrollbarDrag);
scrollbarThumb?.addEventListener("pointercancel", endScrollbarDrag);
let scrollbarRaf = 0;

function scheduleScrollbarUpdate() {
  if (scrollbarRaf) return;
  scrollbarRaf = requestAnimationFrame(() => {
    scrollbarRaf = 0;
    showCustomScrollbar();
  });
}

window.addEventListener("scroll", scheduleScrollbarUpdate, { passive: true });
window.addEventListener(
  "pointermove",
  (e) => {
    lastScrollbarPointerX = e.clientX;
    if (!scrollbarDrag && e.clientX >= window.innerWidth - 16) scheduleScrollbarUpdate();
  },
  { passive: true }
);
window.addEventListener("resize", scheduleScrollbarUpdate);
if (typeof ResizeObserver === "function") {
  new ResizeObserver(() => updateCustomScrollbar()).observe(sheetEl);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") updateCustomScrollbar();
});

// 非强制色模式时启用自定义条（触屏靠滑动本身带拇指显现）；强制色模式保留原生条
if (
  scrollbarOverlay &&
  scrollbarThumb &&
  !window.matchMedia("(forced-colors: active)").matches
) {
  document.documentElement.classList.add("custom-scrollbar");
  updateCustomScrollbar();
}

/* ---------- 初始化 ---------- */

function persistNow() {
  saveNow();
  saveScrollPos();
  saveCaretPos();
}

window.addEventListener("beforeunload", persistNow);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persistNow();
});
window.addEventListener("pagehide", persistNow);
// 从 bfcache 恢复时重新校验外部版本
window.addEventListener("pageshow", (e) => {
  if (!e.persisted || storedDocTs() <= lastSavedAt) return;
  const active = document.activeElement;
  if (!dirty && active !== editor && active !== titleInput) {
    loadDocument();
    updateCount();
  } else {
    pendingExternal = true;
  }
});

// 另一个标签页保存了新内容：本页干净且未聚焦时跟随更新；聚焦/未保存时只记标记，
// 失焦后补加载（见 maybeLoadExternalOnBlur），且 saveNow 不会再覆盖新版
window.addEventListener("storage", (e) => {
  if (e.key === HISTORY_KEY) {
    historyCache = null;
    renderHistoryList();
    return;
  }
  if (e.key !== DOC_KEY || e.newValue == null) return;
  if (dirty) {
    pendingExternal = true;
    return;
  }
  const active = document.activeElement;
  if (active === editor || active === titleInput) {
    pendingExternal = true;
    return;
  }
  loadDocument();
  updateCount();
});

// 布局变化（窗口缩放导致换行、字体加载完成、字号 / 字体切换）后重新定位光标，不带过渡
let caretLayoutRaf = 0;
function scheduleCaretReposition() {
  if (caretLayoutRaf) return;
  caretLayoutRaf = requestAnimationFrame(() => {
    caretLayoutRaf = 0;
    // 光标正在滑向新位置时（Enter 新增段落会触发本回调），不要瞬移打断动画
    if (performance.now() > caretAnimUntil) {
      lastCaretSigKey = null;
      refreshCaret(false);
    }
    // 分段滑块正在滑动时不要瞬移对齐（字体切换会触发 ResizeObserver 前来"帮忙"，反而把动画掐断）
    if (performance.now() > segAnimUntil) updateSegThumbs(false);
    // 布局变化后查找高亮的定格矩形会失效：有查询词时一并重算
    if (findInput && findInput.value.trim()) refreshFind({ resetIndex: false });
  });
}

window.addEventListener("resize", scheduleCaretReposition);
if (typeof ResizeObserver === "function") {
  const layoutObserver = new ResizeObserver(scheduleCaretReposition);
  layoutObserver.observe(editor);
  // 面板打开 / 字体加载完成时按钮尺寸可能变化：重新对齐滑块（不带过渡）
  segGroups.forEach((group) => layoutObserver.observe(group));
}
if (document.fonts && typeof document.fonts.addEventListener === "function") {
  document.fonts.addEventListener("loadingdone", scheduleCaretReposition);
}
document.fonts?.ready?.then(() => scheduleCaretReposition());

applySettings();
loadDocument();
updateCount();
updateSegThumbs(false);
clearTimeout(window.__wenenReadyTimer);
document.body.classList.add("app-ready");
restoreCaretPos();

// 恢复上次滚动位置；注册离线缓存（失败不影响使用，字体等仍走网络回退）
try {
  const savedY = Number(localStorage.getItem(SCROLL_KEY) || "0");
  if (Number.isFinite(savedY) && savedY > 0) {
    requestAnimationFrame(() => window.scrollTo(0, savedY));
  }
} catch {
  /* 静默跳过 */
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}
