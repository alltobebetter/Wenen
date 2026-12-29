/* 纸上 Wenen 界面多语言：简体中文（zh，默认）/ English（en）/ 繁體中文（tw）。
   代码值即 settings.lang 的取值。静态文案在 index.html 上以 data-i18n /
   data-i18n-ph / data-i18n-aria / data-i18n-title 标注，动态文案由 app.js
   经 t() 取词；applyLocale 统一刷新静态节点与编辑区空状态文案。 */

export const LANGUAGES = ["zh", "en", "tw"];

export const HTML_LANG = {
  zh: "zh-CN",
  en: "en",
  tw: "zh-TW",
};

const NUMBER_LOCALE = {
  zh: "zh-CN",
  en: "en-US",
  tw: "zh-TW",
};

const MONTH_ABBR_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* 字典键一一对应三语；zh 为基准文案（与改造前界面一字不动），
   tw 用台湾用词（設定、搜尋、字型、檔案、恢復、游標、捲動、儲存、介面等），
   不是简转繁字形。seedParagraphs 是首次打开时的示例页内容，随界面语言一起出厂。 */
export const messages = {
  zh: {
    docTitle: "纸上 · Wenen",
    docDesc: "一页暖纸，一个人写字。除此之外，没有工具栏。",
    untitled: "无题",
    titleAria: "标题",
    editorAria: "正文",
    editorEmpty: "开始写，想什么就写什么",
    hudSettings: "设置",
    findLabel: "查找",
    findPrevAria: "上一个匹配",
    findNextAria: "下一个匹配",
    findCloseAria: "关闭查找",
    findPrevTitle: "上一个",
    findNextTitle: "下一个",
    findCloseTitle: "关闭",
    panelTitle: "设置与工具",
    panelCloseAria: "关闭设置与工具",
    panelNavAria: "设置分类",
    appearance: "外观",
    writing: "写作",
    tools: "工具",
    file: "文件",
    about: "关于",
    aboutDesc: "行到水穷处，坐看云起时。",
    versionLabel: "版本",
    versionHint: "纸上 Wenen",
    storageLabel: "保存在本机",
    storageHint: "文字只保存在这台设备的浏览器里，不上传任何地方。",
    navNote: "文字会自动保存在这台设备上。",
    appearanceDesc: "纸面的样子，由字体、字号与主题决定。",
    fontLabel: "字体",
    fontHint: "标题与正文共用",
    fontSerif: "思源宋体",
    fontWenkai: "霞鹜文楷",
    sizeLabel: "字号",
    sizeHint: "正文大小，16–26",
    sizeDownAria: "减小字号",
    sizeUpAria: "增大字号",
    themeLabel: "主题",
    themeHint: "浅色纸面或夜间深色",
    themeLight: "浅色",
    themeNight: "深色",
    langLabel: "语言",
    langHint: "界面显示语言",
    writingDesc: "写字时的手感：光标、淡化与滚动。",
    caretLabel: "光标",
    caretHint: "移动速度与停顿后的闪烁",
    caretGroupAria: "光标动效",
    caretSoft: "柔和",
    caretClassic: "利落",
    caretSolid: "常亮",
    focusLabel: "专注",
    focusHint: "淡化非当前段落",
    focusGroupAria: "专注模式",
    focusOn: "淡化旁段",
    focusOff: "全部清晰",
    scrollLabel: "滚动",
    scrollHint: "光标移出舒适区时轻推页面",
    scrollGroupAria: "打字机滚动",
    typewriterOn: "打字机",
    typewriterOff: "自由滚动",
    goalLabel: "字数目标",
    goalHint: "在底部显示进度，0 为不显示",
    goalDownAria: "减小字数目标",
    goalUpAria: "增大字数目标",
    goalNone: "不设",
    toolsDesc: "清理、查找与替换，只改动正文里的文字。",
    toolCleanName: "清理空行",
    toolCleanDesc: "删除所有空行，以及只含空格的空白行。",
    toolCleanBtn: "清理",
    toolTrimName: "清除段首空格",
    toolTrimDesc: "去掉每一段开头的空格与全角缩进，段内文字不受影响。",
    toolTrimBtn: "清除",
    toolFindDesc: "在正文中查找，不区分英文大小写。",
    findInputAria: "查找内容",
    findPrevTitleTool: "上一个（Shift+Enter）",
    findNextTitleTool: "下一个（Enter）",
    toolRegexName: "正则替换",
    toolRegexDesc: "如 \\s+$ 匹配行尾空白；留空表示删除匹配，可用 $1、$2 引用分组。",
    regexFindAria: "正则表达式",
    regexReplaceAria: "替换为",
    regexIgnoreCase: "忽略大小写",
    regexRunBtn: "全部替换",
    fileDesc: "把这一页带出纸上，或换一张干净的纸。",
    downloadTitle: "下载文件",
    downloadDesc: "导出为文件",
    newPageTitle: "新建一页",
    newPageDesc: "清空本页，需要时再点一次确认",
    newPageBtn: "新建",
    confirmClear: "确认清空",
    importTitle: "导入文件",
    importDesc: "从 .txt 或 .md 读入这一页（会覆盖当前内容）",
    importAction: "导入",
    snapshotTitle: "保存快照",
    snapshotDesc: "手动存一份当前内容，随时可以恢复",
    snapshotBtn: "保存",
    snapshotSaved: "已存快照",
    saved: "已保存",
    savedAt: "已保存 {time}",
    saving: "保存中…",
    saveFailed: "无法保存到本机",
    saveBlocked: "其他标签有新版本，已暂停覆盖",
    countPlain: "{chars} 字",
    countWithGoal: "{chars} / {goal} 字",
    findNoResults: "无结果",
    findQuery: "查找「{q}」",
    cleanBlankNone: "没有需要清理的空行",
    cleanBlankDone: "已清理 {n} 个空行",
    trimLeadNone: "没有需要清除的段首空格",
    trimLeadDone: "已清除 {n} 段的段首空格",
    regexEmpty: "请输入正则表达式",
    regexInvalid: "正则表达式有误：{message}",
    regexNoMatch: "没有匹配到任何内容",
    regexDone: "已替换 {n} 处",
    importTooLarge: "文件过大，请拆分到 2MB 以内再导入",
    historyHead: "历史快照",
    historyRestore: "恢复",
    historyDelete: "删除",
    historyDeleteConfirm: "确认删除",
    historyDeleted: "已删除该快照",
    historyMeta: "{month}月{day}日 {time} · {title}（{chars} 字）",
    seedTitle: "一页纸",
    seedParagraphs: [
      "这里只有一页纸。",
      "写下今天的想法，或者一段长久以来的心事。文字会自动保存，不必去找保存按钮，也不用担心错过任何一瞬间——就像在纸上写字一样，把注意力留给文字本身。",
      "愿这页纸安静、柔软，陪你写完想写的一切。",
    ],
  },
  en: {
    docTitle: "Wenen",
    docDesc: "A warm page, and one person writing. Nothing else — no toolbar.",
    untitled: "Untitled",
    titleAria: "Title",
    editorAria: "Body",
    editorEmpty: "Start writing — whatever comes to mind",
    hudSettings: "Settings",
    findLabel: "Find",
    findPrevAria: "Previous match",
    findNextAria: "Next match",
    findCloseAria: "Close find",
    findPrevTitle: "Previous",
    findNextTitle: "Next",
    findCloseTitle: "Close",
    panelTitle: "Settings & tools",
    panelCloseAria: "Close settings & tools",
    panelNavAria: "Settings categories",
    appearance: "Appearance",
    writing: "Writing",
    tools: "Tools",
    file: "File",
    about: "About",
    aboutDesc: "“Where the waters end, sit and watch the clouds arise.”",
    versionLabel: "Version",
    versionHint: "Wenen",
    storageLabel: "Saved locally",
    storageHint: "Your writing stays in this browser on this device — nothing is uploaded.",
    navNote: "Your writing is saved automatically on this device.",
    appearanceDesc: "How the page looks — decided by font, size and theme.",
    fontLabel: "Font",
    fontHint: "Used for both the title and the body",
    fontSerif: "Noto Serif SC",
    fontWenkai: "LXGW WenKai",
    sizeLabel: "Text size",
    sizeHint: "Body text size, 16–26",
    sizeDownAria: "Decrease text size",
    sizeUpAria: "Increase text size",
    themeLabel: "Theme",
    themeHint: "Light paper or dark night",
    themeLight: "Light",
    themeNight: "Dark",
    langLabel: "Language",
    langHint: "Interface language",
    writingDesc: "How writing feels — the cursor, dimming and scrolling.",
    caretLabel: "Cursor",
    caretHint: "Movement speed, and blinking after a pause",
    caretGroupAria: "Cursor motion",
    caretSoft: "Soft",
    caretClassic: "Crisp",
    caretSolid: "Steady",
    focusLabel: "Focus",
    focusHint: "Dim every paragraph but the current one",
    focusGroupAria: "Focus mode",
    focusOn: "Dim others",
    focusOff: "Show all clearly",
    scrollLabel: "Scrolling",
    scrollHint: "Gently nudge the page when the cursor leaves the comfort zone",
    scrollGroupAria: "Typewriter scrolling",
    typewriterOn: "Typewriter",
    typewriterOff: "Free scrolling",
    goalLabel: "Word goal",
    goalHint: "Progress shows at the bottom; 0 hides it",
    goalDownAria: "Lower word goal",
    goalUpAria: "Raise word goal",
    goalNone: "None",
    toolsDesc: "Clean up, find and replace — only the body text changes.",
    toolCleanName: "Remove blank lines",
    toolCleanDesc: "Deletes all empty lines, including lines that only contain spaces.",
    toolCleanBtn: "Clean",
    toolTrimName: "Remove leading spaces",
    toolTrimDesc: "Removes the spaces and full-width indentation at the start of each paragraph; the words inside stay untouched.",
    toolTrimBtn: "Remove",
    toolFindDesc: "Searches the body text; English letters are matched case-insensitively.",
    findInputAria: "Text to find",
    findPrevTitleTool: "Previous (Shift+Enter)",
    findNextTitleTool: "Next (Enter)",
    toolRegexName: "Regex replace",
    toolRegexDesc: "e.g. \\s+$ matches trailing whitespace; leave the replacement empty to delete matches; use $1, $2 for groups.",
    regexFindAria: "Regular expression",
    regexReplaceAria: "Replace with",
    regexIgnoreCase: "Ignore case",
    regexRunBtn: "Replace all",
    fileDesc: "Take this page out of Wenen, or start over with a clean sheet.",
    downloadTitle: "Download file",
    downloadDesc: "Export this page as a file",
    newPageTitle: "New page",
    newPageDesc: "Clears this page — click again to confirm",
    newPageBtn: "New",
    confirmClear: "Click again to clear",
    importTitle: "Import file",
    importDesc: "Load a .txt or .md file into this page (replaces the current content)",
    importAction: "Import",
    snapshotTitle: "Save snapshot",
    snapshotDesc: "Save the current page manually, restore it anytime",
    snapshotBtn: "Save",
    snapshotSaved: "Snapshot saved",
    saved: "Saved",
    savedAt: "Saved {time}",
    saving: "Saving…",
    saveFailed: "Couldn't save to this device",
    saveBlocked: "Another tab has a newer version; overwriting paused",
    countPlain: "{chars} chars",
    countWithGoal: "{chars} / {goal} chars",
    findNoResults: "No results",
    findQuery: 'Find "{q}"',
    cleanBlankNone: "No blank lines to clean",
    cleanBlankDone: "Removed {n} blank lines",
    trimLeadNone: "No leading spaces to remove",
    trimLeadDone: "Removed leading spaces from {n} paragraphs",
    regexEmpty: "Enter a regular expression",
    regexInvalid: "Invalid regular expression: {message}",
    regexNoMatch: "No matches found",
    regexDone: "Replaced {n} matches",
    importTooLarge: "File too large — split it to under 2 MB, then import again",
    historyHead: "History snapshots",
    historyRestore: "Restore",
    historyDelete: "Delete",
    historyDeleteConfirm: "Confirm delete",
    historyDeleted: "Snapshot deleted",
    historyMeta: "{month} {day}, {time} · {title} ({chars} chars)",
    seedTitle: "A blank page",
    seedParagraphs: [
      "There is only this one page here.",
      "Write down today's thoughts, or something you've carried for a long time. The words save themselves — no save button to look for, nothing slipping by in a missed moment — just like writing on paper, keep your attention on the words themselves.",
      "May this page stay quiet and gentle, and keep you company until you've written it all.",
    ],
  },
  tw: {
    docTitle: "紙上 · Wenen",
    docDesc: "一頁暖紙，一個人寫字。除此之外，沒有工具列。",
    untitled: "無題",
    titleAria: "標題",
    editorAria: "內文",
    editorEmpty: "開始寫，想寫什麼就寫什麼",
    hudSettings: "設定",
    findLabel: "搜尋",
    findPrevAria: "上一個符合",
    findNextAria: "下一個符合",
    findCloseAria: "關閉搜尋",
    findPrevTitle: "上一個",
    findNextTitle: "下一個",
    findCloseTitle: "關閉",
    panelTitle: "設定與工具",
    panelCloseAria: "關閉設定與工具",
    panelNavAria: "設定分類",
    appearance: "外觀",
    writing: "寫作",
    tools: "工具",
    file: "檔案",
    about: "關於",
    aboutDesc: "行到水窮處，坐看雲起時。",
    versionLabel: "版本",
    versionHint: "紙上 Wenen",
    storageLabel: "儲存在本機",
    storageHint: "文字只儲存在這台裝置的瀏覽器裡，不上傳任何地方。",
    navNote: "文字會自動儲存在這台裝置上。",
    appearanceDesc: "紙面的樣子，由字型、字號與主題決定。",
    fontLabel: "字型",
    fontHint: "標題與內文共用",
    fontSerif: "思源宋體",
    fontWenkai: "霞鶩文楷",
    sizeLabel: "字號",
    sizeHint: "內文大小，16–26",
    sizeDownAria: "縮小字號",
    sizeUpAria: "放大字號",
    themeLabel: "主題",
    themeHint: "淺色紙面或夜間深色",
    themeLight: "淺色",
    themeNight: "深色",
    langLabel: "語言",
    langHint: "介面顯示語言",
    writingDesc: "寫字時的手感：游標、淡化與捲動。",
    caretLabel: "游標",
    caretHint: "移動速度與停頓後的閃爍",
    caretGroupAria: "游標動效",
    caretSoft: "柔和",
    caretClassic: "利落",
    caretSolid: "常亮",
    focusLabel: "專注",
    focusHint: "淡化非目前段落",
    focusGroupAria: "專注模式",
    focusOn: "淡化其他段落",
    focusOff: "全部清晰",
    scrollLabel: "捲動",
    scrollHint: "游標移出舒適區時輕推頁面",
    scrollGroupAria: "打字機捲動",
    typewriterOn: "打字機",
    typewriterOff: "自由捲動",
    goalLabel: "字數目標",
    goalHint: "在底部顯示進度，0 為不顯示",
    goalDownAria: "減少字數目標",
    goalUpAria: "增加字數目標",
    goalNone: "不設",
    toolsDesc: "清理、搜尋與取代，只改動內文裡的文字。",
    toolCleanName: "清除空行",
    toolCleanDesc: "刪除所有空行，以及只含空白的行。",
    toolCleanBtn: "清理",
    toolTrimName: "清除段首空白",
    toolTrimDesc: "去掉每一段開頭的空白與全形縮排，段內文字不受影響。",
    toolTrimBtn: "清除",
    toolFindDesc: "在內文中搜尋，不區分英文大小寫。",
    findInputAria: "要搜尋的內容",
    findPrevTitleTool: "上一個（Shift+Enter）",
    findNextTitleTool: "下一個（Enter）",
    toolRegexName: "正則替換",
    toolRegexDesc: "如 \\s+$ 比對行尾空白；留空表示刪除符合項目，可用 $1、$2 引用群組。",
    regexFindAria: "正則表示式",
    regexReplaceAria: "取代為",
    regexIgnoreCase: "忽略大小寫",
    regexRunBtn: "全部取代",
    fileDesc: "把這一頁帶出紙上，或換一張乾淨的紙。",
    downloadTitle: "下載檔案",
    downloadDesc: "匯出為檔案",
    newPageTitle: "新增一頁",
    newPageDesc: "清空本頁，需要時再點一次確認",
    newPageBtn: "新增",
    confirmClear: "確認清空",
    importTitle: "匯入檔案",
    importDesc: "從 .txt 或 .md 讀入這一頁（會覆蓋目前內容）",
    importAction: "匯入",
    snapshotTitle: "儲存快照",
    snapshotDesc: "手動存一份目前內容，隨時可以恢復",
    snapshotBtn: "儲存",
    snapshotSaved: "已存快照",
    saved: "已儲存",
    savedAt: "已儲存 {time}",
    saving: "儲存中…",
    saveFailed: "無法儲存到本機",
    saveBlocked: "其他分頁有新版本，已暫停覆蓋",
    countPlain: "{chars} 字",
    countWithGoal: "{chars} / {goal} 字",
    findNoResults: "無結果",
    findQuery: "搜尋「{q}」",
    cleanBlankNone: "沒有需要清理的空行",
    cleanBlankDone: "已清除 {n} 個空行",
    trimLeadNone: "沒有需要清除的段首空白",
    trimLeadDone: "已清除 {n} 段開頭的空白",
    regexEmpty: "請輸入正則表示式",
    regexInvalid: "正則表示式有誤：{message}",
    regexNoMatch: "沒有符合的內容",
    regexDone: "已取代 {n} 處",
    importTooLarge: "檔案過大，請拆分到 2MB 以內再匯入",
    historyHead: "歷史快照",
    historyRestore: "恢復",
    historyDelete: "刪除",
    historyDeleteConfirm: "確認刪除",
    historyDeleted: "已刪除該快照",
    historyMeta: "{month}月{day}日 {time} · {title}（{chars} 字）",
    seedTitle: "一頁紙",
    seedParagraphs: [
      "這裡只有一頁紙。",
      "寫下今天的想法，或者一段長久以來的心事。文字會自動儲存，不必去找儲存按鈕，也不用擔心錯過任何一瞬間——就像在紙上寫字一樣，把注意力留給文字本身。",
      "願這頁紙安靜、柔軟，陪你寫完想寫的一切。",
    ],
  },
};

/* 按浏览器语言推断默认界面语言：en 开头 → en；zh-TW / zh-HK 开头 → tw；其余 → zh */
export function inferLocale(navLang) {
  const s = String(navLang || "").toLowerCase();
  if (s.startsWith("en")) return "en";
  if (s.startsWith("zh-tw") || s.startsWith("zh-hk")) return "tw";
  return "zh";
}

function browserLang() {
  return typeof navigator !== "undefined" ? navigator.language : "";
}

let current = inferLocale(browserLang());

export function getLocale() {
  return current;
}

export function setLocale(locale) {
  if (LANGUAGES.includes(locale)) current = locale;
  return current;
}

/* 取词并填充 {name} 占位；缺词回退 zh，再缺则返回键名本身（便于发现漏译而不是留空） */
export function t(key, params) {
  const template = messages[current]?.[key] ?? messages.zh[key] ?? key;
  if (typeof template !== "string") return template;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, name) => (params[name] ?? m));
}

export function formatNumber(n) {
  return Number(n).toLocaleString(NUMBER_LOCALE[current] || "zh-CN");
}

export function getSeedParagraphs() {
  const list = messages[current]?.seedParagraphs || messages.zh.seedParagraphs;
  return [...list];
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/* 历史快照日期：zh 沿用原「09月05日 HH:MM」，tw 用「9月5日」不补零，
   en 用「Sep 5, HH:MM」式（月份缩写 + 不补零的日）。HH:MM 均为本地时间。 */
export function formatHistoryMeta(date, title, chars) {
  const d = date instanceof Date ? date : new Date(date);
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (current === "en") {
    return t("historyMeta", { month: MONTH_ABBR_EN[d.getMonth()], day: d.getDate(), time, title, chars: String(chars) });
  }
  if (current === "tw") {
    return t("historyMeta", { month: d.getMonth() + 1, day: d.getDate(), time, title, chars: String(chars) });
  }
  return t("historyMeta", { month: pad2(d.getMonth() + 1), day: pad2(d.getDate()), time, title, chars: String(chars) });
}

/* 把当前语言刷到 DOM：静态文本 / placeholder / aria-label / title 属性，
   以及编辑区空状态（CSS 走 attr(data-empty-text)）与页面标题、meta 描述。 */
export function applyLocale(locale) {
  if (locale) setLocale(locale);
  if (typeof document === "undefined") return;
  document.documentElement.lang = HTML_LANG[current];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t(el.getAttribute("data-i18n-ph"));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
  });
  const editor = document.getElementById("editor");
  if (editor) editor.dataset.emptyText = t("editorEmpty");
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", t("docDesc"));
}
