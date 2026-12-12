# Chrome 应用商店上架文案（草稿）

> 提交入口：<https://chrome.google.com/webstore/devconsole> → 新建项目 → 上传 zip → 填写「商品详情 / 隐私权规范」
> 本文件是文案底稿，字数已按商店限制核对过。上架前把所有 `【待填】` 替换掉。

---

## 1. 基本信息

| 字段 | 内容 |
|---|---|
| **名称**（≤75 字符） | `云效工时统计 – 工时合计 / 热力图 / 日报导出`（26 字符） |
| **备选名称** | `云效工时统计`（更短，图标下不折行） |
| **默认语言** | 简体中文（zh-CN） |
| **版本** | 0.1.0 |
| **主分类** | 工作流与规划（Workflow & Planning） |
| **备选分类** | 办公（Productivity / Tools） |
| **官方网站** | 【待填：代码仓库地址】 |
| **支持页面** | 【待填：仓库 Issues 地址】 |
| **隐私权政策网址** | 【待填：PRIVACY.md 的公开链接，商店必填，必须可匿名访问】 |
| **定价** | 免费 |
| **地区** | 全部 |
| **是否含远程代码** | 否（所有 JS 均随包提供，无 CDN、无 eval、无动态加载） |

---

## 2. 简短描述（Summary，上限 132 字符）

**采用：**

```
在云效 Projex 里一键统计工时：列表页自动合计、日历热力图、团队对比、导出日报周报，全部本地计算，不上传任何数据。
```

（60 字符，未超限）

**备选 A：**

```
云效工时统计：把散在自定义字段里的工时实时算出来——列表合计、日历热力图、团队对比、一键导出日报周报。数据只在本地处理。
```

（60 字符）

**备选 B（更强调痛点）：**

```
云效原生工时统计一直是 0？本插件自动识别你们组织的工时字段，实时合计、出图、导出日报周报，全程本地计算不上传。
```

（56 字符）

---

## 3. 详细描述（Description）

```
云效（阿里云 DevOps / Projex）自带的工时统计，在很多组织里打开永远是 0 —— 因为团队并没有使用云效原生的「工时登记」，真实工时其实记在自定义字段上（比如「预计工时」「实际工时」）。云效不会把自定义字段当工时统计，于是这些数字散落在几百行工作项列表里，月底报工时只能导出 Excel 自己拉公式。

「云效工时统计」就是来干这件事的：它自动认出你们组织的工时字段，把散落的数字实时合计出来，并且换一个组织、换一套字段名依然能用。


■ 主要功能

· 列表页合计条
  在工作项列表页底部常驻一条统计：共 N 条 · 预计 X h · 实际 Y h · 偏差 Z h。
  按设置中的默认时间范围和已选成员统计，可复用覆盖该范围的月度缓存。

· 统计面板（快捷键 Alt+H）
  任务数 / 预计工时 / 实际工时 / 偏差 / 日均工时 / 逾期率，六个概览卡一屏看完。
  时间范围支持今天、昨天、本周、上周、下周、本月、上月、近 7 天、近 30 天与自定义区间。
  支持按任务状态多选，个人和小组统计、导出与合计条共用选择。切换状态无需重新查询。

· 后台自动同步与断点续查
  Chrome 运行期间每 15 分钟检查本月个人和小组工时，按需更新本地缓存。
  同步默认开启，可在「设置 → 统计偏好」关闭。自动同步只读，依赖已有的云效登录会话。
  手动查询可以暂停，暂停或中断后可从已完成的成员和分页继续查询。

· 日历热力图
  按周排列，颜色深浅代表当日工时。工作日不足「每日标准工时」的格子会高亮描边，
  哪天漏记了一眼就能看出来；点某一天可把明细表筛到那天。

· 分组统计
  按项目 / 类别 / 状态 / 成员四个维度切换，横向条形图 + 数值排行。

· 团队对比
  按你在云效的访问权限查看成员工时。小组排名可在总工时和人均工时之间切换。

· 导出日报周报
  一键复制 Markdown（按项目分组的表格 + 合计行，直接贴进日报），
  或导出 CSV（带 BOM，Excel 打开不乱码）。

· 批量补填工时
  明细表的「预计」「实际」两列都可直接编辑，支持「按预计工时一键填充」。
  默认只做只读预演（dry-run），确认写入时会逐条列出「字段 + 旧值 → 新值」，
  写入前先读原值、写入后再复核，绝不静默改动你的数据。


■ 字段自动识别，不写死任何 ID

不同组织的自定义字段 ID 各不相同。本插件在运行时读取字段元数据、按字段名与类型自动匹配工时字段与日期字段，
识别结果缓存在本地。如果你们的字段名比较特别，也可以在设置页手动指定，手动指定后自动探测不会覆盖。


■ 隐私

· 不收集、不上传、不共享任何数据，插件没有服务器。
· 所有网络请求只发往 devops.aliyun.com，使用你浏览器中已有的登录状态，插件不接触账号密码。
· 设置、身份与字段映射、通讯录、成员与小组配置、工时快照和查询断点只保存在本机 chrome.storage.local。
· 最多保留 12 份快照和 4 份断点。断点在查询开始 2 小时后失效，下次保存快照或断点时清理。
· 「清除全部本地数据」和卸载扩展都会清除本地设置、快照和断点。
· 没有分析埋点、没有远程配置、没有第三方 SDK、没有远程代码、没有广告。
· 申请 storage、alarms 和 devops.aliyun.com 单一域名的访问权限，未申请 <all_urls>。


■ 使用前提

· 需要 Chrome 114 或更高版本。
· 需要你已登录云效，且你的组织把工时记录在工作项的自定义字段上。
· 本插件为第三方独立工具，与阿里云 / 云效官方无任何隶属或合作关系。
```

---

## 4. 五条卖点（用于详情页要点 / 首图文案）

1. **云效原生工时是 0，这里不是** —— 自动识别工时记在哪个自定义字段上，把散落的数字实时合计出来。
2. **列表页底部常驻合计条** —— 按设置中的默认时间范围统计，优先读取匹配的本地快照。
3. **日历热力图一眼找出漏记的那天** —— 工作日不达标的格子高亮描边，不用再逐行核对。
4. **日报周报一键导出** —— Markdown 直接贴进日报，CSV 带 BOM，Excel 打开不乱码。
5. **零上传、零埋点、零依赖** —— 只连 devops.aliyun.com，数据全在本机；写回云效默认只预演，逐条确认。

---

## 5. 单一用途说明（Single Purpose，审核必填）

> 填在「隐私权规范 → 单一用途」栏。审核关注点：用途必须**单一、具体、与功能一致**。

**中文：**

```
本扩展用于统计和维护阿里云云效（devops.aliyun.com）的工作项工时。
用户可在云效页面查看合计、每日分布和小组排名，导出 Markdown 或 CSV。
后台自动同步只读取当前账号有权查看的数据，更新本月快照。暂停或中断的查询可从本地断点继续。
只有用户主动开启写入并在面板确认更改后，才会写回工时或计划日期。

本扩展程序不在其他任何网站上运行，不提供与工时统计无关的功能。
```

**English:**

```
The extension helps users track and maintain work hours on Alibaba Cloud DevOps (Yunxiao, devops.aliyun.com).
It shows totals, daily breakdowns and group rankings and exports results as Markdown or CSV.
Read-only background sync refreshes monthly snapshots using data the signed-in user may access.
Local checkpoints let users resume interrupted queries. The extension writes hours or planned dates
only when users enable writing and confirm their edits in the panel.

The extension runs on no other website and offers no functionality unrelated to work-hour statistics.
```

---

## 6. 权限用途说明（Permission Justification，审核必填）

> 每一项权限在开发者后台都有独立输入框，逐条粘贴。

### `storage`

**中文：**

```
扩展使用 chrome.storage.local 在本机保存统计所需的数据，不使用云端同步。
(1) 偏好设置包含默认视图和日期范围、统计与排名口径、自动同步、显示和写入选项。
(2) 用户和组织身份、工时及日期字段映射用于核对查询范围，避免反复探测字段。
(3) 通讯录、已选成员和自定义小组按组织保存，供用户选择统计对象。
(4) 最多保存 12 份完整快照，包含标准化工作项和更新时间。可在本地复用月快照计算较短区间的工时。
(5) 最多保存 4 份断点，包含已取得的标准化工作项和成员、分页等查询进度，便于暂停或中断后续查。
断点从查询开始起 2 小时后失效，过期记录在下次保存快照或断点时清理。
「清除全部本地数据」和卸载扩展都会删除本地设置、快照和断点。
```

**English:**

```
The extension uses chrome.storage.local to store data on the user's device without cloud sync.
(1) Preferences include the default view and range, calculation and ranking settings, sync, display and write options.
(2) User and organisation identity and field mappings verify the query scope and avoid repeated field detection.
(3) Contacts, member selections and groups are stored by organisation for choosing whose hours to include.
(4) Up to 12 complete snapshots contain normalised work items and refresh times. Monthly snapshots can supply shorter ranges.
(5) Up to four checkpoints contain normalised work items and query progress by member and page, so interrupted queries can resume.
Checkpoints expire two hours after a query starts. The next snapshot or checkpoint save removes expired records.
Clearing all local data or uninstalling the extension deletes preferences, snapshots and checkpoints.
```

### `alarms`

**中文：**

```
Chrome 运行期间，alarms 每 15 分钟唤醒后台服务。开启自动同步时，扩展检查个人和已配置小组的本月快照，
按需更新，减少打开统计面板时的等待。浏览器启动和打开云效页面时也会检查。
同步只读，默认开启，用户可在「设置 → 统计偏好 → 后台自动同步」关闭。
```

**English:**

```
Chrome uses the alarms API to wake the service worker every 15 minutes. When background sync is enabled,
the extension checks the current month's personal and group snapshots and refreshes them as needed
to reduce waiting time. It also checks at browser startup and when a Yunxiao page opens.
Sync is read-only and enabled by default. Users can turn it off in Settings → Statistics preferences → Background sync.
```

### `host_permissions: https://devops.aliyun.com/*`

**中文：**

```
扩展仅访问 devops.aliyun.com，在云效页面注入统计界面，使用已有登录会话读取用户有权查看的工作项。
自动同步优先使用已打开的云效标签页。无可用页面时，后台服务只尝试调用该域名的身份和工作项列表接口。
后台服务会先核验当前登录账号和组织与本地身份一致，并确认有可用的字段映射，再读取工作项。
浏览器自行管理登录会话，扩展不读取或存储登录 Cookie。同步不会打开新标签页或写入云效。
手动写回工时和计划日期须由用户开启写入并在面板确认变更。
```

**English:**

```
The extension injects its statistics UI into Yunxiao pages and uses the existing browser session
to read authorised work items. Access is limited to devops.aliyun.com.
Automatic sync first tries an open Yunxiao tab. If none is available, the service worker can call
only the identity and work-item list endpoints on this domain. Before requesting work items,
it checks that the signed-in account and organisation match the verified local identity and that
field mappings are available. The browser manages the session. The extension never reads or stores
login cookies. Sync never opens a tab or writes to Yunxiao. Writing hours or planned dates requires
the user to enable writing and confirm the edits in the panel.
```

### 未申请的权限（如审核问到，可直接答复）

`tabs` / `activeTab` / `cookies` / `history` / `downloads` / `scripting` / `<all_urls>` 均未申请。

- 导出文件通过页面内的 Blob + `a[download]` 完成，无需 `downloads` 权限。
- 后台服务用 `chrome.tabs.query` 查找已获主机权限的云效标签页，通过 `chrome.tabs.sendMessage` 通知其中一个页面同步。
  同步不会创建或重载标签页。只有用户在非云效页面点击工具栏图标时才会通过 `chrome.tabs.create` 打开云效。
- content script 通过 `manifest.json` 静态声明注入，因此不需要 `scripting` 权限。

---

## 7. 数据用途披露（Privacy practices 页勾选）

| 商店问题 | 勾选 / 答复 |
|---|---|
| 是否收集个人身份信息 | 否 |
| 是否收集健康信息 | 否 |
| 是否收集财务和付款信息 | 否 |
| 是否收集身份验证信息 | 否 |
| 是否收集个人通讯内容 | 否 |
| 是否收集位置信息 | 否 |
| 是否收集网页浏览记录 | 否 |
| 是否收集用户活动（点击流、鼠标位置等） | 否 |
| 是否收集网站内容（文本、图片等） | 否（标准化工作项保存在本机快照和查询断点中，不发送给开发者或第三方） |
| 我不会将或使用用户数据用于与单项用途无关的目的 | ✅ 声明 |
| 我不会将或使用用户数据来确定信誉度或用于放贷 | ✅ 声明 |
| 我不会将用户数据出售给第三方 | ✅ 声明 |
| 是否使用远程代码 | 否 |

> 提示：因为「不收集任何数据」，Privacy practices 里的收集项全部选「否」即可；
> 但**隐私权政策网址仍是必填项**，必须提供一个可匿名访问的 URL（把 PRIVACY.md 发布出去）。

---

## 8. 截图脚本（5 张，1280×800 PNG）

> 商店要求 1280×800 或 640×400，至少 1 张、最多 5 张。
> 拍摄前请务必：把浏览器窗口调到 1280×800、**关闭无关插件与书签栏**、
> **打码或替换所有真实的项目名 / 人名 / 工作项编号**（建议用测试组织或改浏览器缩放后手动涂抹）。
> 每张图顶部留出 ~120px 空白，用于叠加一句大字说明文案。

| # | 画面 | 拍什么 / 怎么摆 | 叠加文案 |
|---|---|---|---|
| **1** | **列表页合计条**（首图，最重要） | 云效工作项列表页，展示 20+ 行任务，工时列可见；页面底部是插件的合计条：`共 77 条 · 预计 95 h · 实际 89 h · 偏差 -6 h`，右侧「详细统计」按钮。用箭头或高亮框圈出合计条。 | 「列表页底部自动合计，不受分页限制」 |
| **2** | **统计面板概览 + 日历热力图** | 按 Alt+H 打开面板，范围选「本月」。上方六个概览卡数字饱满（任务数 / 预计 / 实际 / 偏差 / 日均 / 逾期率），下方日历热力图深浅分明，且**至少有一个工作日格子是高亮描边的欠缺状态**。 | 「一屏看完本月工时，哪天漏记一眼看出」 |
| **3** | **分组统计 + 明细表** | 面板滚到中部：分组统计切到「按项目」，横向条形图排行清晰；下方明细表显示编号 / 标题 / 项目 / 状态 / 预计 / 实际等列，表头排序箭头可见。 | 「按项目、类别、状态、成员任意维度拆开看」 |
| **4** | **团队对比** | 成员选择器展开，勾选 3–4 个同事（**名字务必替换为「同事 A/B/C」之类**），统计结果按人分行呈现，能看出工时分布差异。 | 「团队工时分布，按人出数」 |
| **5** | **导出与安全写入** | 左半：Markdown 复制结果或 CSV 在 Excel 中打开的样子（中文不乱码）；右半：写入确认弹窗，逐条列出「编号 标题：2 → 4」，并且能看到「当前为只读预演（dry-run）」的提示。 | 「日报周报一键导出；写回云效默认只预演，逐条确认」 |

### 可选素材

- **小型宣传图块**（440×280，用于商店搜索结果卡片）：深蓝→青渐变底 + 插件图标 + 「云效工时统计」白色大字 + 一行小字「工时合计 · 热力图 · 日报导出」。
- **大型宣传图块**（1400×560，可选）：左侧文案，右侧统计面板截图去背斜放。
- 图标已生成于 `icons/`，商店上传用 `icons/icon128.png`；如需 440×280 宣传图，可参考 `tools/gen_icons.py` 的配色（`#11388C` → `#1ACDD6`）。

---

## 9. 上架前自检清单

- [ ] 打包 zip 时**不要**包含 `.git/`、`docs/`、`tools/`、`README.md`（可保留 `PRIVACY.md`）
- [ ] `manifest.json` 的 `version` 与本文件一致
- [ ] 全库 grep 不到硬编码的组织 id / 用户 id / 字段 id
- [ ] `for f in src/*.js *.js; do file -b "$f"; done` 全部是 UTF-8/ASCII text
      （源码里混进裸 NUL 会让 grep/diff 把文件当二进制跳过，上面那条 grep 自检就会假阴性）
- [ ] 隐私权政策 URL 可匿名打开
- [ ] 5 张截图分辨率均为 1280×800，且已脱敏（无真实人名 / 项目名 / 客户名）
- [ ] 在干净的 Chrome Profile 上装一次 zip 包，确认全流程可用、控制台无报错
