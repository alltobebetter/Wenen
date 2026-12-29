<p align="center">
  <img src="public/icons/icon.svg" alt="纸上 Wenen 图标" width="88">
</p>

<h1 align="center">纸上 Wenen</h1>

<p align="center">
  <em>行到水穷处，坐看云起时。</em><br>
  一页暖纸，一个人写字。除此之外，没有工具栏。
</p>

<p align="center">
  <strong>使用其他语言阅读：</strong>
  <a href="README.md">English</a> |
  <a href="README.zh-CN.md">简体中文</a> |
  <a href="README.zh-TW.md">繁體中文</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <strong>在线预览：</strong><a href="https://wenen.onnx.click">wenen.onnx.click</a>
</p>

<p align="center">
  <img src="docs/screenshot.png" alt="写作页面" width="720">
</p>

<p align="center">
  <img src="docs/screenshot-dark.png" alt="深色纸面" width="720"><br>
  <em>深色纸面——暖暗褐色，夜里写不刺眼。</em>
</p>

<p align="center">
  <img src="docs/screenshot-settings.png" alt="外观设置" width="720"><br>
  <em>设置藏在右下角的安静按钮后面，需要时才打开。</em>
</p>

<p align="center">
  <img src="docs/screenshot-tools.png" alt="文本工具" width="720"><br>
  <em>文本工具：查找、正则替换，以及只改动文字本身的清理操作。</em>
</p>

## 功能

- **只有一页纸**——标题与纯文本段落落在暖纸上；没有工具栏、富文本、图片，粘贴与拖入只保留纯文本。
- **自动保存到本机**——停顿 250ms 后写入浏览器（失焦、切后台、关闭页面也会立即保存），跨标签打开时有版本保护不会互相覆盖；也可以手动保存最多 5 份快照，随时恢复或删除。
- **写得舒服**——全局字体（思源宋体 / 霞鹜文楷，西文 Newsreader 自托管）、字号 16–26、浅色/深色/跟随系统纸面、专注淡化（只留当前段落清晰）、打字机滚动、可选字数目标（右下角显示进度，选中文字时显示选区字数）；写作页还有一键全屏（在设置「写作」里，隐藏浏览器界面、只留这一页）。
- **会动的自绘光标**——标题与正文全局共用同一根光标（柔和/利落/常亮三档），仿 VS Code 的「先快速到位、再柔和收尾」，停顿 500ms 后才闪烁，拼音组字期间照常跟随；系统开启减少动态效果时退回原生光标。
- **文本工具**——查找（叠加色块高亮，关弹窗后底部查找条保留）、正则替换（支持 `$1`/`$2`）、清理空行、清除段首空格。
- **文件**——导出 `.txt` / `.md`，导入 `.txt` / `.md`（也可以直接把文件拖进页面），打印永远白底深字。
- **界面五语言**——简体中文 / English / 繁體中文 / 日本語 / 한국어，默认跟随浏览器语言。
- **自定义滚动条**——浮在内容之上不占版心，可拖拽，停滚后淡出。
- **离线可用**——PWA 外壳缓存（网络优先），重开时恢复上次光标与滚动位置。

## 环境要求

- Node.js 18 或以上（仅用于本地静态服务器）
- 现代浏览器（Chrome、Edge、Firefox、Safari）

零依赖、零构建。

## 快速开始

```bash
git clone git@github.com:alltobebetter/Wenen.git
cd Wenen
npm start
```

然后打开 <http://localhost:5173>。开发时可用 `npm run dev`，服务器变更会自动重启。

## 使用

- 直接开始写即可——保存是自动的，不必去找保存按钮。
- 底部安静的细条显示字数（与目标进度；选中文字时显示选区字数）、保存状态和「设置」；设置面板分外观 / 写作 / 工具 / 文件 / 关于五类。
- 在标题里按 Enter，光标会落到正文开头。

### 快捷键

| 按键 | 动作 |
|---|---|
| `Ctrl/Cmd + S` | 立即保存 |
| `Ctrl/Cmd + ]` | 插入全角缩进（Tab 本身用于移动焦点） |
| `Shift + Enter` | 段内换行 |
| 标题内 `Enter` | 跳到正文开头 |
| `↑` / `↓` 或 `Enter` / `Shift + Enter` | 查找的上一个 / 下一个匹配 |

## 配置

| 变量 | 默认 | 说明 |
|---|---|---|
| `PORT` | `5173` | 本地服务器端口 |

其余一切——文档、设置、快照、滚动位置——都存在本机浏览器的 `localStorage` 里，清除站点数据即全部清除。

## 项目结构

```
server.js               零依赖静态服务器
public/
  index.html            页面与设置面板
  app.js                编辑器、光标、工具、存储、滚动条
  i18n.js               五语字典（简/英/繁/日/韩）与语言工具
  style.css             纸面主题、动效与打印样式
  sw.js                 离线外壳缓存（网络优先）
  manifest.webmanifest  PWA 清单
  icons/icon.svg        应用图标（圆角三角描边）
  sponsor/              微信 / 支付宝赞助二维码（关于页）
docs/screenshot*.png    截图（en / zh-CN / zh-TW / ja / ko，含深色/设置/工具）
docs/promo/             宣传截图与推广稿
```

## 隐私

文字不会离开这台设备：没有账号、没有同步、没有统计。仅有的网络请求是页面本身，以及首次使用时按字形切片从 Google Fonts 懒加载的中文字体（西文字体已自托管，离线可用）。

## 参与贡献

欢迎 issue 与 pull request。请保持零依赖和这份安静的气质：如果一个功能需要工具栏，它大概属于别处。

<p align="center"><strong>LINUX DO:</strong> <a href="https://linux.do/">linux.do</a></p>
