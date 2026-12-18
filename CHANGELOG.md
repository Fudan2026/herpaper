# Changelog

本项目的所有重要变更都记录在此文件中。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

All notable changes are documented here, following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and semantic versioning.

## [1.6.0] — 2026-12-18

### Added
- **用户手册 `manual.html`**：给第一次来的人，按上手顺序写——① 检索或导入文献 → ② 建起自己的库 → ③ 写出一条引用；每步附「做成这样就是成功了」，另含备份与隐私、FAQ。
- **给 AI 用的手册 `ai-guide.html` + 机器可读索引 `llms.txt`**：面向机器人、AI 软件和能操作电脑的工具；任务卡 T01–T11 写明打开哪里、点什么、怎样确认做成了、做不成时怎么办；附深链参数（`?view=`、`?q=&source=`）、稳定 DOM 锚点、`localStorage["herpaper.state.v1"]` 结构与操作边界。
- **PhD students 专栏 `phd.html`**：为写论文最多、与导师协作最多的博士生单独设栏；开题综述 / 组会汇报 / 论文写作 / 与导师改稿四个阶段的文献工作流，附分组命名法、一周使用节奏与「今天就能做的三件事」。
- **导师专栏 `advisors.html`**：给课题组导师；统一入门路径、共建课题组文献库、组会与开题材料、写作与投稿把关、数据隐私边界，附可直接复制转发的「学生上手包」与导师-博士生分工表。
- `handbook.css`：四份手册页共用的文档型版式（目录、步骤卡、确认框、表格、任务卡），基于 `promo.css` 设计令牌，无脚本依赖。

### Changed
- `index.html`：顶栏新增「用户手册」入口；检索建库首屏新增四份手册 / 专栏的胶囊链接；首屏底部新增「手册与专栏」入口卡。
- `promo.html`：不再只是讲座介绍页——导航新增「手册与专栏」，首屏新增「用户手册」「给 AI 用的手册」按钮，并新增 `#handbook` 四栏入口区；讲座、核心能力等内容保留。
- `style.css`：新增 `.hero-links`、`.hb-item` 等入口样式；`promo.css` 新增 `.hb-card` 入口卡样式。
- `herpaper-i18n.js`：为 `index.html` 新增的手册 / 专栏文案补齐英文词条（i18n 覆盖审计继续 100%）。
- `sw.js`：离线壳缓存（`herpaper-shell-v3`）加入四份手册页、`handbook.css` 与 `llms.txt`；动态接口 `/api/`、`/zotero/`、`/share/` 直接绕过 Service Worker。
- `tests/app-static.test.js`：把四份手册页与 `handbook.css` 加入同步契约集合；新增 `tests/handbook.test.js` 对手册结构、入口链接与三步顺序做静态校验。
- `README.md`：新增「手册与专栏」章节、架构文件表与测试命令（`node --test "tests/*.test.js"`，修正 Node 22 下 `tests/` 目录写法）。

### Fixed
- `core.js`：补上 EndNote 导出文件（`.enw`，`%0/%T/%A/%J/%D/%V/%N/%P/%R/%X/%K` 标签）的解析。此前导入框接受 `.enw`，但解析器只认 RIS / WoS 标签，导入会提示「未识别的文件格式」。新增 `parseEndNote`（空行分隔多条记录，支持续行与 `%K` 关键词），`parseAny` 按扩展名或文件内容分发；`tests/core-parsers.test.js` 新增两条用例。
- `sw.js`：修复 Service Worker 把动态接口也当静态壳缓存的问题。旧逻辑 `SHELL.some(p => url.pathname.endsWith(p.replace(/^\.\//, '')))` 因列表里有 `'./'` 而恒为真，`/api/shares`、`/api/state` 等 GET 请求被 cache-first 命中旧响应——在 serve.py 模式下会造成刚生成的共享链接在列表里不出现、页面读到旧库状态。现在 `/api/`、`/zotero/`、`/share/` 不经 SW，壳路径匹配也改为只匹配根路径与具体文件；缓存名升到 `herpaper-shell-v3`；`tests/handbook.test.js` 新增回归用例。

### Notes
- 本次未改 SuPro 仓库（`/Users/Admin/supro`）本身。SuPro 上游同步脚本若要在内嵌版显示同样的手册入口，需要把 `manual.html`、`ai-guide.html`、`phd.html`、`advisors.html`、`handbook.css` 一并加入其同步清单（仓库内 `tests/app-static.test.js` 的 `SYNCED` 集合已登记这 5 个文件）。

## [1.5.0] — 2026-11-14

### Added
- 记住上次离开的视图（独立站点；带 `?view=` 或 `?q=` 的链接仍优先）。
- 检索页的「接着写 / 去整理」：文稿和文献库都还在，打开就能继续。
- 检索结果若已在库中，按钮变为「已在库中」，避免重复入库。

## [Unreleased] — v1.0.0 候选 · current wave

### Added
- OSS 仓库基建：双语 `README.md`、MIT `LICENSE`、`CHANGELOG.md`、`CONTRIBUTING.md`。
- 测试套件 `tests/`（node:test 零依赖）：WoS/RIS/BibTeX/CSV/CSL-JSON 解析器、7 种引文样式、CSL 往返、i18n 字典对界面静态文案的 100% 覆盖审计；`.github/workflows/ci.yml`。
- 独立模式中英文切换（supro 嵌入态仍由平台 locale 控制）。
- 暗色模式（跟随系统 + 手动切换持久化）。
- 命令面板 Ctrl/Cmd+K（库内检索、跳转九视图、常用动作）与快捷键（`/` 聚焦检索、`g1..g9` 切视图、`?` 帮助）。
- 引文网络 SVG 力导向图（视图 03，零依赖）。
- PWA：`manifest.webmanifest` + `sw.js` 离线缓存（仅独立托管时注册）。
- localStorage 配额守卫：写入失败自动导出 JSON 备份。
- promo 页 SEO / Open Graph 元数据。

### Fixed
- supro 嵌入下检索结果键盘可达性与焦点管理（骨架屏、`aria-live` toast、`focus-visible`）。

## [0.5.0] — 2026-11-12

- 2026 福启林杯备赛功能：arXiv (q-fin) 与 Semantic Scholar 两个检索源、顶栏设备日期徽章（截图合规凭据）、连续使用打卡、库内对比矩阵、反馈草稿导出、promo 页大赛专区。

## [0.4.0] — 2026-11-11

- 自愿开启的 SuPro 云端同步：默认关闭（本地优先、零云成本），视图 02 开关卡持久化 `herpaper.cloudsync.enabled`。
- CI：每次推送 main 触发 `repository_dispatch: herpaper-updated`，驱动 supro.si 重新拉取部署。

## [0.3.0] — 2026-11-10

- Zotero v3 增量同步（Local API 23119 / Web API）、CSL-JSON 内部规范与互通、OpenAlex 引文链条（参考文献 / 施引文献批量入库）。
- 静态托管模式（GitHub Pages）：跳过本地 API 探测，直接连接开放学术索引；可分享的预填检索 URL。
- 最终单色产品图标（AI 生成人像）应用于应用与 promo 页。

## [0.1.0] — 2026-11-10

- 首个可用版本（PaperDesk）：检索建库、WoS/EndNote/Zotero 文件导入、跨平台同步、全记录深链、引文报告、管理分析、只读共享、边写边引、投稿模板、期刊匹配九视图。
