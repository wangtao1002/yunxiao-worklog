# 隐私政策 / Privacy Policy

**插件名称 / Extension:** 云效工时统计（Yunxiao Work-Hours Stats）
**版本 / Version:** 1.0.0
**生效日期 / Effective date:** 2026-12-12

---

## 中文版

### 一句话总结

**本插件不收集、不上传、不共享、不出售任何数据。** 它没有服务器，也没有开发者能看到的后台。
所有计算都在你自己的浏览器里完成。

### 1. 我们收集什么数据

**没有。** 插件不收集任何个人信息、不生成任何用户标识、不做任何统计上报。

这里的「收集」指把数据传给开发者或任何第三方。插件不做这件事——它没有服务器可传。
（为了显示面板标题和做「只看我」筛选，插件会把**你自己的云效昵称与 userId** 缓存在本机，
详见第 3 节；这份数据只留在你的电脑上，不上传、不共享。）

具体来说，插件**不会**收集下列任何一类数据：

- 个人身份信息（手机号、地址、账号密码等）
- 健康信息、财务信息、身份验证信息（密码、凭据、令牌）
- 个人通讯内容（邮件、短信、聊天记录）
- 位置信息
- 网页浏览历史、访问记录
- 用户操作行为（点击流、页面停留、功能使用频次等）

### 2. 数据发往哪里

**只发往 `https://devops.aliyun.com`，不发往任何其它域名。**

插件通过浏览器中已有的云效登录会话读取你有权访问的工作项。**后台自动同步默认开启**，
可在「设置 → 统计偏好 → 后台自动同步」关闭。自动同步只读取数据，不会写回云效。

- Chrome 扩展在浏览器启动、打开云效页面时以及运行期间每 15 分钟检查个人和已配置小组的本月缓存，按需更新。
  扩展优先通过已打开的云效标签页查询。如果没有可用页面，后台服务会尝试调用云效的身份和工作项列表接口。
  只有登录账号、组织与本机已确认的身份一致，且已有可用字段映射时，后台服务才会查询工作项。同步不会自动打开标签页。
- 油猴版需要保持云效页面打开。它在打开页面时及之后每 15 分钟检查本月缓存。

- 插件**没有**任何自有服务器、后端、API、数据库或日志服务。
- 插件**不会**把云效数据、统计结果、导出内容发送到开发者或任何第三方。
- 插件不读取、保存账号密码或登录 Cookie，也不请求 `cookies` 权限。浏览器根据自身策略在云效请求中携带已有会话。

### 3. 数据存在哪里

扩展版使用 Chrome 的 `chrome.storage.local`，油猴版使用 `GM_setValue`，**数据只保存在你这台电脑上**，
不会同步到云端（未使用 `chrome.storage.sync`），不会离开你的设备。

存储的内容仅限：

| 内容 | 用途 |
|---|---|
| 偏好设置 | 每日标准工时、默认视图与时间范围、归集口径、各组织选中的任务状态、小组排名方式、主题、合计条和后台自动同步开关、写入模式及工时字段写入接口地址（`_writeEndpoint`） |
| 字段映射缓存 | 你所在组织的工时/日期字段 identifier 与名称的对应关系，避免每次重新探测 |
| 通讯录缓存 | 你主动从当前视图导入或手动添加的同事 userId、显示名、头像 URL，用于成员选择（头像 URL 只作为元数据保存，界面上一律显示首字母占位块，不会去加载远程图片） |
| 身份缓存 | 你自己的 userId、云效显示名、头像 URL，以及所属组织的 id 与名称，按组织分桶保存。用于面板标题、「只看我」筛选，以及接口抖动时的降级回退 |
| 成员选择 | 你在团队统计里勾选的同事 userId，按组织分桶保存 |
| 自定义小组 | 你创建的小组名称、组 ID 和成员 userId，按组织分桶保存在本机，用于小组工时统计 |
| 区间统计快照 | 最多 12 份完整查询结果，包含标准化的工作项数据和更新时间。可从符合相同统计条件的月快照计算较短区间的结果 |
| 查询断点 | 最多 4 份，包含已查询的标准化工作项和查询进度（范围、成员、页码、起始时间、暂停状态及错误提示），用于暂停或中断后继续查询 |

个人和小组的日期筛选、个人任务搜索词和小组工时口径按账号和组织保存在本机。只有点击「保存」才会把奖金总额保存在本机，可在试算页点击「清除已存」删除。未保存的试算金额、组长选择和手动名次在关闭面板后清空。奖金信息不会写回云效。大屏不显示奖金或个人明细。

**插件不会对本地缓存和已保存的奖金总额另行加密。** 共用电脑时，请使用独立的浏览器个人资料。
只有你主动操作时，插件才会导出文件或复制内容。奖金 CSV 含成员姓名和金额，小组配置 JSON 含成员姓名和 ID，写入失败详情可能含组织、工作项和错误信息。分享前请检查内容。

### 4. 数据保留与删除

- 查询完成后删除对应断点。断点从查询开始起 2 小时后失效，过期记录在下次保存快照或断点时清理。
- 快照和断点超过数量上限时先移除较早的记录。其他设置和缓存保留在本机，直至更新或删除。
- 在设置页选择「**清除全部本地数据**」会一并删除设置、快照和断点。卸载 Chrome 扩展也会清除该扩展的本地存储。

### 5. 我们不做的事

- ❌ 没有分析工具、没有埋点、没有崩溃上报（无 Google Analytics、无 Sentry 等）
- ❌ 没有远程配置、没有远程开关、没有云端下发的规则
- ❌ 没有第三方 SDK、没有 CDN、没有外部脚本、样式或图片（所有代码与资源都打包在插件内；
  通讯录头像也不从阿里的头像 CDN 拉取，一律用本地渲染的首字母占位块）
- ❌ 没有远程代码执行：不使用 `eval`，不动态加载脚本
- ❌ 不投放广告，不做用户画像，不销售或出租数据
- ❌ 不在 `devops.aliyun.com` 以外的任何网站上运行

### 6. 权限说明（逐条）

Chrome 扩展使用以下权限。

| 权限 | 为什么需要 |
|---|---|
| `storage` | 使用 `storage.local` 在本机保存设置、身份和字段映射、通讯录、成员和小组配置、区间快照及查询断点。 |
| `alarms` | 每 15 分钟唤醒后台服务。开启自动同步时，检查并更新本月工时缓存。 |
| `host_permissions: https://devops.aliyun.com/*` | 仅在云效页面注入统计界面，查找可用于同步的云效标签页，并通过该域名访问已授权的云效接口。后台服务只读取身份和工作项列表。 |

**未申请**：`tabs`、`activeTab`、`cookies`、`history`、`bookmarks`、`downloads`、`<all_urls>` 等。

### 7. 写入行为说明

只有你在面板里手动提交并确认的改动才会写回云效。可编辑字段包括预计工时、实际工时、计划开始时间和计划完成时间。

- **默认为「只读预演（dry-run）」**，只有手动开启「允许写回云效」后才能提交写入。
- 每次写入前弹出确认框，**逐条列出编号、标题、字段名、旧值 → 新值**，
  标题写明本次涉及哪几个字段。
- 写入前先读取当前值，**值未变化的自动跳过**；写入后再次读取复核，不一致即报失败。
- 后台自动同步在两种写入模式下都只读。

### 8. 变更

隐私政策如有变更，会随插件版本更新在本文件中说明，并在版本说明中提示。

### 9. 联系方式

问题或疑虑请通过 Chrome 应用商店的「支持」页面，或本项目代码仓库的 Issue 反馈。

### 10. 关联声明

本插件是第三方独立工具，与阿里云、云效（Alibaba Cloud DevOps / Yunxiao）官方**无任何隶属或合作关系**。
你对云效数据的访问范围完全由你的云效账号权限决定，插件不会、也无法扩大这个范围。

---

## English Version

### In one sentence

**This extension collects nothing, uploads nothing, shares nothing, and sells nothing.**
It has no server and no developer-facing backend. All processing happens locally in your own browser.

### 1. What data we collect

**None.** The extension collects no personal information, generates no user identifier, and sends no telemetry.

"Collect" here means sending data to the developer or any third party. The extension does not do
that — it has no server to send anything to. (To render the panel header and the "only me" filter it
does cache **your own** Yunxiao display name and userId locally; see section 3. That data stays on
your machine and is never uploaded or shared.)

Specifically, it does **not** collect any of the following:

- Personally identifiable information (phone number, address, account credentials)
- Health information, financial information, or authentication information (passwords, credentials, tokens)
- Personal communications (emails, messages, chat logs)
- Location data
- Web browsing history
- User activity (clickstream, dwell time, feature usage metrics)

### 2. Where data is sent

**Only to `https://devops.aliyun.com`. Nowhere else.**

The extension uses your existing Yunxiao session to read work items you are authorised to see.
**Background sync is on by default.** You can turn it off in Settings → Statistics preferences →
Background sync. Automatic sync never writes to Yunxiao.

- The Chrome extension checks the current month's personal and configured group data at browser startup,
  when you open a Yunxiao page and every 15 minutes while Chrome is running. It refreshes the cache as needed.
  It first tries an open Yunxiao tab. If none is available, the service worker can call only Yunxiao's
  identity and work-item list endpoints. It requests work items only if the signed-in account and organisation
  match the verified local identity and the relevant field mappings are available. Sync never opens a tab.
- The userscript checks the cache when a Yunxiao page opens and every 15 minutes while the page stays open.

- The extension has **no** server, backend, API, database, or logging service of its own.
- It **never** transmits Yunxiao data, computed statistics, or exported content to the developer or any third party.
- It does not read or store passwords or login cookies and does not request the `cookies` permission.
  The browser attaches the existing session to Yunxiao requests when its policies allow.

### 3. Where data is stored

The extension uses Chrome's `chrome.storage.local`; the userscript uses `GM_setValue`. **Data stays on your machine**,
is not synced to the cloud (`chrome.storage.sync` is not used), and never leaves your device.

Stored items are limited to:

| Item | Purpose |
|---|---|
| Preferences | Daily target hours, default view and date range, date basis, task statuses per organisation, group ranking method, theme, summary bar and background sync settings, write mode and the work-hour write endpoint (`_writeEndpoint`) |
| Field-mapping cache | The identifiers and names of your organisation's work-hour / date fields, so they need not be re-detected every time |
| Contacts cache | userId, display name and avatar URL of colleagues you explicitly imported from the current view or added by ID, used for member selection in team statistics (the avatar URL is kept as metadata only — the UI always renders a local initial-letter placeholder and never loads the remote image) |
| Identity cache | Your own userId, Yunxiao display name and avatar URL, plus the id and name of your organisation, bucketed per organisation. Used for the panel header, the "only me" filter, and as a fallback when the API is temporarily unreachable |
| Member selection | The userIds of colleagues you ticked for team statistics, bucketed per organisation |
| Custom groups | Group names, group IDs, and member userIds you defined for group statistics, bucketed per organisation and stored locally |
| Range snapshots | Up to 12 complete results containing normalised work items and refresh times. Monthly snapshots can supply shorter date ranges with matching filters. |
| Query checkpoints | Up to four records of normalised work items and query progress, including the range, members, pages, start time, pause state and error messages. These let you resume paused or interrupted queries. |

The extension remembers date filters, personal task search terms and the group hours metric locally for each account and organisation.
It stores the bonus total only when you select Save. You can delete it with “清除已存” in the bonus panel.
Closing the panel clears unsaved amounts, leader selections and manual rankings. The extension never sends bonus data to Yunxiao.
Display mode hides bonuses and individual details.

**The extension adds no encryption to its local cache or saved bonus total.** On a shared computer, use a separate browser profile.
The extension exports files or copies content only when you ask it to. Bonus CSVs contain names and amounts. Group configuration JSON files include member names and IDs.
Write failure reports can include organisation names, work items and error details. Check the content before sharing it.

### 4. Retention and deletion

- Completing a query removes its checkpoint. Checkpoints expire two hours after the query starts.
  The next snapshot or checkpoint save removes expired records.
- When the snapshot or checkpoint limit is exceeded, the extension removes older records first.
  Other settings and cached data remain on your device until updated or deleted.
- “Clear all local data” in Settings removes settings, snapshots and checkpoints together.
  Uninstalling the Chrome extension also removes its local storage.

### 5. What we do not do

- ❌ No analytics, no telemetry, no crash reporting (no Google Analytics, no Sentry, etc.)
- ❌ No remote configuration, no remote kill switch, no server-delivered rules
- ❌ No third-party SDKs, no CDNs, no external scripts, stylesheets or images (all code and assets ship
  inside the package; contact avatars are never fetched from Alibaba's avatar CDN — a locally rendered
  initial-letter placeholder is used instead)
- ❌ No remote code execution: no `eval`, no dynamically loaded scripts
- ❌ No ads, no profiling, no sale or rental of data
- ❌ Runs on no site other than `devops.aliyun.com`

### 6. Permission justification

The Chrome extension requests the following permissions.

| Permission | Why it is needed |
|---|---|
| `storage` | Saves preferences, identity and field mappings, contacts, member and group selections, snapshots and query checkpoints in `storage.local` on your device. |
| `alarms` | Wakes the service worker every 15 minutes to check and refresh the current month's cache when background sync is enabled. |
| `host_permissions: https://devops.aliyun.com/*` | Injects the statistics UI into Yunxiao pages, finds Yunxiao tabs for sync and accesses authorised endpoints on this domain alone. The service worker reads only identity and work-item lists. |

**Not requested:** `tabs`, `activeTab`, `cookies`, `history`, `bookmarks`, `downloads`, `<all_urls>`, and others.

### 7. About the write feature

Only edits you submit and confirm in the panel can be written to Yunxiao. Editable fields are
estimated hours, actual hours, planned start date and planned end date.

- **Dry-run by default.** You must explicitly enable writing to Yunxiao before submitting changes.
- Every write is preceded by a confirmation dialog listing **each item's number, title, old value → new value**.
- The current value is read first and **unchanged values are skipped**; after writing, the value is
  read back and verified — a mismatch is reported as a failure.
- Background sync remains read-only in both modes.

### 8. Changes

Any change to this policy will be documented in this file alongside the extension version and noted in the release notes.

### 9. Contact

Please use the "Support" tab on the Chrome Web Store listing, or open an issue in this project's repository.

### 10. Affiliation

This is an independent third-party tool with **no affiliation to or endorsement by** Alibaba Cloud
or Yunxiao (Alibaba Cloud DevOps). Your access to Yunxiao data is governed entirely by your own
Yunxiao account permissions; the extension does not and cannot broaden that scope.
