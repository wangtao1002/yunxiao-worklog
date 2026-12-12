// ==UserScript==
// @name         云效工时统计
// @namespace    https://devops.aliyun.com/
// @version      1.0.0
// @description  在阿里云云效 Projex 里一键统计工时：列表合计、日历热力图、团队对比、导出日报周报。所有数据只在本地处理。
// @author       abner
// @license      MIT
// @match        https://devops.aliyun.com/*
// @run-at       document-idle
// @noframes
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// ==/UserScript==

/* 由 tools/build-userscript.py 从 Chrome 扩展源码生成，请勿直接编辑。
   改代码请改 src/ 下的文件，然后重新跑一次构建。 */

(function (chrome) {
  'use strict';

  window.YXWT = window.YXWT || {};
  window.YXWT.__version = "1.0.0";
  window.YXWT.__optionsHtml = "<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><title>云效工时统计 · 设置<\/title><style>\n  *, *::before, *::after { box-sizing: border-box; }\n\n  :root {\n    color-scheme: only light;\n    --bg: #f1f5f3;\n    --bg-soft: #edf3f0;\n    --card: #ffffff;\n    --border: #dce7e2;\n    --border-strong: #bccfc7;\n    --text: #182c28;\n    --muted: #526c64;\n    --accent: #086f61;\n    --accent-ink: #ffffff;\n    --accent-soft: rgba(8, 111, 97, .11);\n    --danger: #cf3438;\n    --danger-soft: rgba(207, 52, 56, .09);\n    --ok: #1c8b52;\n    --shadow: 0 1px 2px rgba(16, 24, 40, .05), 0 10px 28px rgba(16, 24, 40, .06);\n    --radius: 12px;\n  }\n\n  @media (prefers-color-scheme: dark) {\n    :root:not([data-theme=\"light\"]) {\n      color-scheme: only dark;\n      --bg: #111b1a;\n      --bg-soft: #243530;\n      --card: #182623;\n      --border: #30433d;\n      --border-strong: #48635a;\n      --text: #e5f0ec;\n      --muted: #a5bfb5;\n      --accent: #6be0c1;\n      --accent-ink: #0b211b;\n      --accent-soft: rgba(107, 224, 193, .14);\n      --danger: #ff6f72;\n      --danger-soft: rgba(255, 111, 114, .13);\n      --ok: #4ecb8a;\n      --shadow: 0 1px 2px rgba(0, 0, 0, .45), 0 12px 32px rgba(0, 0, 0, .35);\n    }\n  }\n\n  :root[data-theme=\"dark\"] {\n    color-scheme: only dark;\n    --bg: #111b1a;\n    --bg-soft: #243530;\n    --card: #182623;\n    --border: #30433d;\n    --border-strong: #48635a;\n    --text: #e5f0ec;\n    --muted: #a5bfb5;\n    --accent: #6be0c1;\n    --accent-ink: #0b211b;\n    --accent-soft: rgba(107, 224, 193, .14);\n    --danger: #ff6f72;\n    --danger-soft: rgba(255, 111, 114, .13);\n    --ok: #4ecb8a;\n    --shadow: 0 1px 2px rgba(0, 0, 0, .45), 0 12px 32px rgba(0, 0, 0, .35);\n  }\n\n  body {\n    margin: 0;\n    background: var(--bg);\n    color: var(--text);\n    font-family: -apple-system, \"PingFang SC\", \"Microsoft YaHei\", system-ui, sans-serif;\n    font-size: 14px;\n    line-height: 1.55;\n    -webkit-font-smoothing: antialiased;\n  }\n\n  code, .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }\n  .num, input[type=\"number\"] { font-variant-numeric: tabular-nums; }\n\n  .wrap { max-width: 1100px; margin: 0 auto; padding: 30px 22px 64px; }\n  .settings-layout { display: grid; grid-template-columns: 164px minmax(0, 1fr); gap: 18px; align-items: start; }\n  .settings-nav {\n    position: sticky; top: 20px; display: grid; gap: 3px; padding: 8px;\n    border: 1px solid var(--border); border-radius: var(--radius); background: var(--card);\n  }\n  .settings-nav a {\n    text-decoration: none; color: var(--muted); padding: 8px 10px; border-radius: 7px;\n    font-size: 13px; font-weight: 600;\n  }\n  .settings-nav a:hover, .settings-nav a:focus-visible { color: var(--accent); background: var(--accent-soft); }\n  .settings-main { min-width: 0; }\n\n  /* 顶部 */\n  .hd { display: flex; align-items: center; gap: 14px; margin-bottom: 26px; }\n  .hd .logo { width: 42px; height: 42px; flex: none; border-radius: 11px; box-shadow: var(--shadow); }\n  .hd h1 { margin: 0; font-size: 19px; font-weight: 650; letter-spacing: .2px; }\n  .hd .sub { margin: 3px 0 0; font-size: 12.5px; color: var(--muted); }\n  .hd .ver {\n    margin-left: auto; font-size: 12px; color: var(--muted);\n    border: 1px solid var(--border); border-radius: 999px; padding: 3px 10px; background: var(--card);\n  }\n\n  /* 卡片 */\n  .card {\n    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);\n    box-shadow: var(--shadow); padding: 6px 22px 16px; margin-bottom: 14px; scroll-margin-top: 18px;\n  }\n  .card:target { border-color: var(--accent); }\n  .card > h2 {\n    display: flex; align-items: center; gap: 10px; flex-wrap: wrap;\n    margin: 0; padding: 15px 0 12px; font-size: 16px; font-weight: 650;\n  }\n  .card > h2 .tools { margin-left: auto; display: flex; gap: 8px; }\n  .card > h2::before {\n    content: \"\"; width: 3px; height: 14px; border-radius: 2px; background: var(--accent); flex: none;\n  }\n  .card.danger { border-color: color-mix(in srgb, var(--danger) 40%, var(--border)); }\n  .card.danger > h2::before { background: var(--danger); }\n  .hint { margin: 0 0 14px; font-size: 12.5px; color: var(--muted); }\n\n  /* 设置行 */\n  .row {\n    display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 18px;\n    align-items: center; padding: 13px 0; border-top: 1px solid var(--border);\n  }\n  .row.top { align-items: start; }\n  .lb { font-size: 13px; font-weight: 600; }\n  .lb small { display: block; margin-top: 3px; font-size: 12px; font-weight: 400; color: var(--muted); }\n\n  input[type=\"text\"], input[type=\"number\"], select {\n    width: 100%; max-width: 320px; padding: 7px 10px; font: inherit; font-size: 13px;\n    color: var(--text); background: var(--bg-soft);\n    border: 1px solid var(--border-strong); border-radius: 8px; outline: none;\n  }\n  input[type=\"number\"] { max-width: 130px; }\n  input[type=\"text\"]:focus, input[type=\"number\"]:focus, select:focus {\n    border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); background: var(--card);\n  }\n  input[type=\"checkbox\"], input[type=\"radio\"] { accent-color: var(--accent); width: 15px; height: 15px; margin: 0; }\n  .check { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; }\n  .unit { margin-left: 8px; font-size: 12.5px; color: var(--muted); }\n  .field { display: flex; align-items: center; }\n  .org-scope { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 12px; }\n  .org-scope span { overflow-wrap: anywhere; }\n  .org-scope button { flex: none; }\n\n  .metric-picks { display: flex; flex-wrap: wrap; gap: 8px; max-width: 620px; }\n  .metric-pick {\n    display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px;\n    border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-soft);\n    font-size: 12.5px; cursor: pointer; user-select: none;\n  }\n  .metric-pick.on { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }\n  .metric-pick.fixed { cursor: default; }\n  .metric-pick .required { font-size: 10.5px; color: var(--muted); }\n  .metric-foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 9px; }\n  .metric-note { color: var(--muted); font-size: 12px; }\n\n  .radios { display: flex; flex-direction: column; gap: 9px; }\n  .radios label { display: inline-flex; align-items: flex-start; gap: 9px; cursor: pointer; font-size: 13px; }\n  .radios label span small { display: block; color: var(--muted); font-size: 12px; }\n  .warn {\n    margin-top: 4px; padding: 10px 12px; border: 1px solid var(--danger);\n    background: var(--danger-soft); color: var(--danger);\n    border-radius: 9px; font-size: 12.5px; line-height: 1.65;\n  }\n  .warn strong { font-weight: 650; }\n  /* 读取本地设置失败时整块表单锁死，避免呈现一个「看着能改、其实存不进去」的界面 */\n  .is-disabled { opacity: .5; }\n  [hidden] { display: none !important; }\n\n  /* 按钮 */\n  .btn {\n    font: inherit; font-size: 12.5px; padding: 6px 13px; border-radius: 8px; cursor: pointer;\n    border: 1px solid var(--border-strong); background: var(--card); color: var(--text);\n    transition: background .12s, border-color .12s, opacity .12s;\n  }\n  .btn:hover { border-color: var(--accent); color: var(--accent); }\n  .btn:disabled { opacity: .5; cursor: default; border-color: var(--border-strong); color: var(--muted); }\n  .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }\n  .btn.primary:hover { opacity: .88; color: var(--accent-ink); }\n  .btn.danger { border-color: var(--danger); color: var(--danger); background: transparent; }\n  .btn.danger:hover { background: var(--danger-soft); }\n  .btn.sm { padding: 3px 9px; font-size: 12px; border-radius: 7px; }\n  .btn.link { border: 0; background: none; color: var(--muted); padding: 3px 6px; }\n  .btn.link:hover { color: var(--danger); }\n\n  /* 组织块（字段映射 / 通讯录共用） */\n  .org { border: 1px solid var(--border); border-radius: 10px; background: var(--bg-soft); padding: 14px 16px; margin-bottom: 14px; }\n  .org:last-child { margin-bottom: 0; }\n  .org-hd { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin-bottom: 12px; }\n  .org-hd .oid { font-size: 12px; color: var(--muted); word-break: break-all; }\n  .tag {\n    font-size: 11px; padding: 1px 8px; border-radius: 999px;\n    border: 1px solid var(--border-strong); color: var(--muted); background: var(--card); white-space: nowrap;\n  }\n  .tag.on { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }\n  .org-hd .sp { margin-left: auto; display: flex; gap: 8px; }\n\n  .fm-row { display: grid; grid-template-columns: 116px minmax(0, 1fr) minmax(0, 1fr); gap: 10px; align-items: center; margin-bottom: 8px; }\n  .fm-row .k { font-size: 12.5px; font-weight: 600; }\n  .fm-row .k small { display: block; font-weight: 400; font-size: 11.5px; color: var(--muted); }\n  .fm-row input { max-width: none; background: var(--card); }\n  .fm-foot { display: flex; align-items: center; gap: 10px; margin-top: 12px; }\n  .fm-foot .note { font-size: 12px; color: var(--muted); }\n\n  .people { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px; }\n  .person { display: flex; align-items: center; gap: 10px; padding: 7px 9px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); }\n  .avatar {\n    width: 28px; height: 28px; flex: none; border-radius: 50%; object-fit: cover;\n    background: var(--accent-soft); color: var(--accent);\n    display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 650;\n  }\n  .person .who { min-width: 0; flex: 1; }\n  .person .nm { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .person .uid { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n  .empty {\n    padding: 18px; border: 1px dashed var(--border-strong); border-radius: 10px;\n    color: var(--muted); font-size: 12.5px; text-align: center;\n  }\n\n  /* 页脚 */\n  .foot { margin-top: 26px; font-size: 12px; color: var(--muted); }\n  .foot details { margin-top: 8px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); padding: 0 14px; }\n  .foot summary { cursor: pointer; padding: 10px 0; font-size: 12.5px; color: var(--text); }\n  .foot details p { margin: 0 0 12px; line-height: 1.7; }\n\n  /* toast */\n  .toast {\n    position: fixed; left: 50%; bottom: 26px; transform: translate(-50%, 14px);\n    padding: 9px 18px; border-radius: 999px; font-size: 13px;\n    background: var(--card); color: var(--text); border: 1px solid var(--border-strong);\n    box-shadow: var(--shadow); opacity: 0; pointer-events: none;\n    transition: opacity .16s ease, transform .16s ease; z-index: 2147483000;\n  }\n  .toast.show { opacity: 1; transform: translate(-50%, 0); }\n  .toast.success { border-color: var(--ok); color: var(--ok); }\n  .toast.error { border-color: var(--danger); color: var(--danger); }\n\n  /* 确认弹窗 */\n  .mask {\n    position: fixed; inset: 0; background: rgba(9, 12, 18, .48);\n    display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 2147483001;\n  }\n  .dialog {\n    width: 100%; max-width: 400px; background: var(--card); color: var(--text);\n    border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); padding: 20px;\n  }\n  .dialog h3 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }\n  .dialog p { margin: 0 0 18px; font-size: 13px; color: var(--muted); line-height: 1.65; }\n  .dlg-actions { display: flex; justify-content: flex-end; gap: 10px; }\n\n  @media (max-width: 680px) {\n    .wrap { padding: 22px 14px 42px; }\n    .settings-layout { grid-template-columns: 1fr; gap: 12px; }\n    .settings-nav { position: static; display: flex; flex-wrap: wrap; }\n    .settings-nav a { padding: 6px 8px; }\n    .card { padding-inline: 14px; }\n    .row { grid-template-columns: 1fr; gap: 8px; }\n    .fm-row { grid-template-columns: 1fr; }\n    .fm-row .k { margin-top: 4px; }\n  }\n<\/style><\/head><body>\n<div class=\"wrap\">\n\n  <header class=\"hd\">\n    <svg class=\"logo\" viewBox=\"0 0 48 48\" aria-hidden=\"true\">\n      <defs>\n        <linearGradient id=\"lg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0\" stop-color=\"#158a77\"/>\n          <stop offset=\"1\" stop-color=\"#08554a\"/>\n        <\/linearGradient>\n      <\/defs>\n      <rect x=\"0\" y=\"0\" width=\"48\" height=\"48\" rx=\"11\" fill=\"url(#lg)\"/>\n      <rect x=\"11\" y=\"27\" width=\"6\" height=\"11\" rx=\"2\" fill=\"#fff\" opacity=\".82\"/>\n      <rect x=\"21\" y=\"20\" width=\"6\" height=\"18\" rx=\"2\" fill=\"#fff\" opacity=\".92\"/>\n      <rect x=\"31\" y=\"12\" width=\"6\" height=\"26\" rx=\"2\" fill=\"#fff\"/>\n    <\/svg>\n    <div>\n      <h1>工时统计设置<\/h1>\n      <p class=\"sub\">设置自动保存到当前浏览器<\/p>\n    <\/div>\n    <span class=\"ver\" id=\"ver\">v-<\/span>\n  <\/header>\n\n  <div class=\"warn\" id=\"fatal\" hidden><\/div>\n\n  <div class=\"settings-layout\">\n    <nav class=\"settings-nav\" aria-label=\"设置分类\">\n      <a href=\"#stats\">统计偏好<\/a>\n      <a href=\"#appearance\">悬浮条与主题<\/a>\n      <a href=\"#write\">写入权限<\/a>\n      <a href=\"#fields\">字段映射<\/a>\n      <a href=\"#people\">通讯录<\/a>\n      <a href=\"#local-data\">本地数据<\/a>\n    <\/nav>\n    <main class=\"settings-main\">\n      <div id=\"general\">\n        <section class=\"card\" id=\"stats\">\n          <h2>统计偏好<\/h2>\n          <div class=\"row\">\n            <div class=\"lb\">\n              <label class=\"lb\" for=\"defaultView\">默认打开视图<\/label>\n              <small id=\"defaultViewHint\">适用于工具栏图标、Alt+H 和悬浮条入口<\/small>\n            <\/div>\n            <div><select id=\"defaultView\" aria-describedby=\"defaultViewHint\"><\/select><\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"defaultRange\">默认时间范围<small>用于悬浮统计和首次打开面板。之后面板记住上次选择，修改此项可重设默认区间<\/small><\/label>\n            <div><select id=\"defaultRange\"><\/select><\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <div class=\"lb\">后台自动同步<small>登录云效后生效，只读取数据<\/small><\/div>\n            <div>\n              <label class=\"check\"><input type=\"checkbox\" id=\"autoSync\" aria-describedby=\"autoSyncHint\"><span>每 15 分钟检查并更新本月工时<\/span><\/label>\n              <div class=\"hint\" id=\"autoSyncHint\">扩展版在 Chrome 运行时同步，油猴版需要保持云效页面打开。<\/div>\n            <\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"dateBasis\">默认归集口径<small>把一个工作项算到哪一天头上<\/small><\/label>\n            <div><select id=\"dateBasis\"><\/select><\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"hoursBasis\">统计展示口径<small>热力图、日均工时、未填提醒和分组排序拿哪个字段当基准<\/small><\/label>\n            <div>\n              <select id=\"hoursBasis\"><\/select>\n              <div class=\"hint\" id=\"hoursBasisHint\"><\/div>\n            <\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"dailyTargetHours\">每日标准工时<small>用于日历热力图判断某天工时是否不足<\/small><\/label>\n            <div class=\"field\">\n              <input type=\"number\" id=\"dailyTargetHours\" min=\"0\" max=\"24\" step=\"0.5\" class=\"num\">\n              <span class=\"unit\">小时 / 天<\/span>\n            <\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"workDiffBasis\">达标工时口径<small>“工时偏差”和“截止今日工时偏差”拿哪组工时与工作日目标比较<\/small><\/label>\n            <div>\n              <select id=\"workDiffBasis\"><\/select>\n              <div class=\"hint\" id=\"workDiffBasisHint\"><\/div>\n            <\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <label class=\"lb\" for=\"taskScope\">默认任务状态范围<small>“仅已完成”按云效的实际完成时间判断<\/small><\/label>\n            <div>\n              <select id=\"taskScope\" aria-describedby=\"taskScopeHint\"><\/select>\n              <div class=\"hint\" id=\"taskScopeHint\">在个人或小组统计里点“任务状态”可多选。单独设置的组织优先使用自己的范围。<\/div>\n              <div id=\"orgTaskScopes\"><\/div>\n            <\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <div class=\"lb\">排除已取消<small>状态名里带「取消」的工作项不计入统计<\/small><\/div>\n            <div><label class=\"check\"><input type=\"checkbox\" id=\"excludeCancelled\"><span>统计时排除已取消的工作项<\/span><\/label><\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <div class=\"lb\">未填工时提醒<small>点击顶部提醒筛选待补任务。双口径时优先突出未填预计，实际单独标注<\/small><\/div>\n            <div><label class=\"check\"><input type=\"checkbox\" id=\"warnMissingEst\"><span>提醒没填工时的任务（按上面的统计展示口径）<\/span><\/label><\/div>\n          <\/div>\n        <\/section>\n        <section class=\"card\" id=\"appearance\">\n          <h2>悬浮条与主题<\/h2>\n          <div class=\"row\">\n            <label class=\"lb\" for=\"theme\">主题<\/label>\n            <div><select id=\"theme\"><\/select><\/div>\n          <\/div>\n\n          <div class=\"row\">\n            <div class=\"lb\">列表页合计条<small>在云效工作项列表页底部常驻一条合计<\/small><\/div>\n            <div><label class=\"check\"><input type=\"checkbox\" id=\"showSummaryBar\"><span>显示列表页合计条<\/span><\/label><\/div>\n          <\/div>\n\n          <div class=\"row top\">\n            <div class=\"lb\">悬浮条显示项<small>不选择时沿用当前默认样式；自定义后「范围」固定显示<\/small><\/div>\n            <div>\n              <div class=\"metric-picks\" id=\"summaryBarItems\"><\/div>\n              <div class=\"metric-foot\">\n                <span class=\"metric-note\" id=\"summaryBarItemsNote\"><\/span>\n                <button class=\"btn sm\" id=\"summaryBarItemsReset\" type=\"button\" hidden>恢复默认显示<\/button>\n              <\/div>\n            <\/div>\n          <\/div>\n        <\/section>\n        <section class=\"card\" id=\"write\">\n          <h2>写入权限<\/h2>\n          <div class=\"row top\">\n            <div class=\"lb\">写入模式<small>面板明细里修改工时（预计 / 实际）和计划开始 / 完成时间后如何处理<\/small><\/div>\n            <div class=\"radios\">\n              <label>\n                <input type=\"radio\" name=\"writeMode\" value=\"dryRun\">\n                <span>只读预演（dry-run）<small>只显示「旧值 → 新值」，不向云效发送任何写请求。推荐。<\/small><\/span>\n              <\/label>\n              <label>\n                <input type=\"radio\" name=\"writeMode\" value=\"live\">\n                <span>允许写回云效<small>确认后逐条写入云效的工作项字段。<\/small><\/span>\n              <\/label>\n              <div class=\"warn\" id=\"live-warn\" hidden>\n                <strong>注意：写回云效不可撤销。<\/strong>\n                云效的字段写入接口是从前端脚本里扫出来的，官方未公开，行为可能随云效改版变化。\n                插件会「先读原值 → 写入 → 再读复核」并逐条列出改动，但仍请先在少量工作项上验证，\n                确认无误后再批量提交。误写的值需要你自己在云效里改回来。\n              <\/div>\n            <\/div>\n          <\/div>\n        <\/section>\n      <\/div>\n\n      <section class=\"card\" id=\"fields\">\n        <h2>\n          工时字段映射\n          <span class=\"tools\"><button class=\"btn\" id=\"btn-redetect\" type=\"button\">重新探测<\/button><\/span>\n        <\/h2>\n        <p class=\"hint\">\n          工时字段的 identifier 每个企业都不一样，插件会在云效页面里自动探测并缓存到本地。\n          本页是扩展页面，无法直接访问云效接口，所以这里只展示已缓存的结果；\n          「重新探测」会通知一个已打开的云效标签页重新探测。手动保存后的映射标记为「手动」，自动探测不会再覆盖它。\n        <\/p>\n        <div id=\"fieldmaps\"><\/div>\n      <\/section>\n\n      <section class=\"card\" id=\"people\">\n        <h2>通讯录<\/h2>\n        <p class=\"hint\">\n          云效没有可用的成员搜索接口，团队统计的同事名单靠面板里的「从当前视图导入同事」逐步积累。\n          这里可以删掉不再需要的人。\n        <\/p>\n        <div id=\"contacts\"><\/div>\n      <\/section>\n\n      <section class=\"card danger\" id=\"local-data\">\n        <h2>本地数据<\/h2>\n        <p class=\"hint\">清除后字段映射需要重新探测，通讯录需要重新积累，偏好设置回到默认值。云效上的数据不受影响。<\/p>\n        <button class=\"btn danger\" id=\"btn-clear\" type=\"button\">清除全部本地数据<\/button>\n      <\/section>\n\n      <footer class=\"foot\">\n        <span id=\"foot-ver\">云效工时统计<\/span>\n        <details>\n          <summary>隐私说明<\/summary>\n          <p>\n            本插件不收集、不上传任何数据，也没有任何埋点或远程配置。\n            所有统计都在你的浏览器里完成，网络请求只发往你正在使用的云效（devops.aliyun.com）；\n            设置、字段映射和通讯录只保存在浏览器本地的 chrome.storage.local 里，\n            随时可以用上面的「清除全部本地数据」删掉。插件不含任何第三方脚本或远程资源。\n          <\/p>\n        <\/details>\n      <\/footer>\n    <\/main>\n  <\/div>\n\n<\/div>\n\n<div class=\"toast\" id=\"toast\" role=\"status\" aria-live=\"polite\"><\/div>\n\n<div class=\"mask\" id=\"mask\" hidden>\n  <div class=\"dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"m-title\">\n    <h3 id=\"m-title\"><\/h3>\n    <p id=\"m-body\"><\/p>\n    <div class=\"dlg-actions\">\n      <button class=\"btn\" id=\"m-cancel\" type=\"button\">取消<\/button>\n      <button class=\"btn primary\" id=\"m-ok\" type=\"button\">确定<\/button>\n    <\/div>\n  <\/div>\n<\/div>\n\n\n\n\n\n<\/body><\/html>";

  // ---- options.js（原文照搬，只把 window / document 从全局改成形参）----
  window.YXWT.__optionsApp = function (window, document) {

  'use strict';

  const store = window.YXWT && window.YXWT.store;
  const summaryItems = window.YXWT && window.YXWT.summaryItems;

  const YX_PREFIX = 'https://devops.aliyun.com/';
  const YX_MATCH = 'https://devops.aliyun.com/*';

  const BASIS_OPTIONS = [
    ['planEnd', '计划完成时间'],
    ['finishTime', '实际完成时间'],
    ['planStart', '计划开始时间']
  ];
  const TASK_SCOPE_OPTIONS = [
    ['all', '全部任务（默认）'],
    ['completed', '仅已完成']
  ];
  const WORK_DIFF_BASIS_OPTIONS = [
    ['max', '预计 / 实际逐任务取较大值（默认）'],
    ['estimated', '预计工时'],
    ['actual', '实际工时']
  ];
  const WORK_DIFF_BASIS_HINTS = {
    max: '每个任务分别比较预计和实际工时，取较大值后再合计；适合两种工时并非每条都同时填写的情况。',
    estimated: '只用预计工时合计值与工作日目标比较。',
    actual: '只用实际工时合计值与工作日目标比较。'
  };
  const RANGE_OPTIONS = [
    ['today', '今天'],
    ['yesterday', '昨天'],
    ['thisWeek', '本周'],
    ['lastWeek', '上周'],
    ['nextWeek', '下周'],
    ['thisMonth', '本月'],
    ['lastMonth', '上月'],
    ['last7', '近 7 天'],
    ['last30', '近 30 天']
  ];
  const VIEW_OPTIONS = [
    ['personal', '个人统计'],
    ['team', '小组统计']
  ];
  // 注意：fillSelect 吃的是 [value, label] 数组对，不是对象 —— 写成对象会渲染出一排空白选项
  const HOURS_BASIS_OPTIONS = [
    ['estimated', '预计工时（默认）'],
    ['actual', '实际工时'],
    ['both', '两者都看']
  ];

  // 「实际工时」在云效里是工时登记的累加值，团队不用工时登记的话这一列全是 0，
  // 选了会比不选还难看 —— 这句必须写在设置页上，别让人选完才发现。
  const BASIS_HINTS = {
    estimated: '按「预计工时」字段统计。适合排期驱动、靠计划工时管理进度的团队。',
    actual: '按「实际工时」字段统计。注意：云效里它是工时登记的累加值，团队没在用工时登记的话这一列会全是 0。',
    both: '日均会显示两个数。未填提醒优先突出预计工时，实际工时单独标注。工作日偏差由“达标工时口径”单独控制。'
  };

  const THEME_OPTIONS = [
    ['auto', '跟随系统'],
    ['light', '亮色'],
    ['dark', '暗色']
  ];
  const FIELD_ROWS = [
    { key: 'estimated', label: '预计工时', hint: '数值字段 float' },
    { key: 'actual', label: '实际工时', hint: '数值字段 float' },
    { key: 'planStart', label: '计划开始时间', hint: '日期字段 date' },
    { key: 'planEnd', label: '计划完成时间', hint: '日期字段 date' }
  ];

  // 渲染快照：用来判断外部（面板/内容脚本）改动是否需要重绘，避免打断正在输入的用户
  const state = { cfg: null, fieldMapSig: '', contactsSig: '' };

  // ---------- 基础工具 ----------

  function $(id) {
    return document.getElementById(id);
  }

  // 极简 createElement：只用 textContent，绝不拼 innerHTML
  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        const v = props[k];
        if (v === null || v === undefined || v === false) {
          return;
        }
        if (k === 'class') {
          node.className = String(v);
        } else if (k === 'text') {
          node.textContent = String(v);
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) {
        return;
      }
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function fillSelect(sel, options) {
    sel.textContent = '';
    options.forEach(function (pair) {
      sel.appendChild(el('option', { value: pair[0], text: pair[1] }));
    });
  }

  let toastTimer = 0;

  function toast(msg, type) {
    const box = $('toast');
    if (!box) {
      return;
    }
    box.textContent = msg;
    box.className = 'toast show' + (type ? ' ' + type : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.className = 'toast';
    }, 2200);
  }

  function errText(e) {
    return (e && e.message) ? e.message : '未知错误';
  }

  /**
   * 致命错误：挂横幅，并把整个设置表单锁死。
   * 只挂横幅是不够的——表单看着一切正常但一个 change 监听都没绑，用户把「写入模式」
   * 点成「允许写回云效」会以为切换成功了，实际 prefs 从没写进去（反之亦然，更危险）。
   */
  function fatal(msg) {
    const box = $('fatal');
    box.textContent = msg + ' 请到 chrome://extensions 重新加载本插件后再试；在此之前下面的设置不会被保存。';
    box.hidden = false;
    disableForm();
  }

  function disableForm() {
    const scopes = ['general'];
    scopes.forEach(function (id) {
      const root = document.getElementById(id);
      if (!root) {
        return;
      }
      root.classList.add('is-disabled');
      const nodes = root.querySelectorAll('input,select,textarea,button');
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].disabled = true;
      }
    });
    ['btn-redetect', 'btn-clear'].forEach(function (id) {
      const b = document.getElementById(id);
      if (b) {
        b.disabled = true;
      }
    });
  }

  // ---------- 确认弹窗 ----------

  function confirmDialog(opts) {
    const o = opts || {};
    const mask = $('mask');
    const ok = $('m-ok');
    const cancel = $('m-cancel');

    $('m-title').textContent = o.title || '确认操作';
    $('m-body').textContent = o.body || '';
    ok.textContent = o.okText || '确定';
    cancel.textContent = o.cancelText || '取消';
    ok.className = 'btn ' + (o.danger ? 'danger' : 'primary');
    mask.hidden = false;
    // 破坏性操作（清除映射 / 清除全部本地数据）的初始焦点必须落在「取消」上：
    // 焦点预置在红色按钮上时，顺手一个回车或空格就把通讯录和手动字段映射删干净了，
    // 而且没有撤销。与 src/ui.js 的 confirmDialog 保持一致。
    const prevActive = document.activeElement;
    const initial = o.danger ? cancel : ok;
    try { initial.focus(); } catch (e) { /* 忽略 */ }

    return new Promise(function (resolve) {
      let settled = false;
      const finish = function (val) {
        if (settled) {
          return;
        }
        settled = true;
        mask.hidden = true;
        ok.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
        mask.removeEventListener('mousedown', onMask);
        document.removeEventListener('keydown', onKey, true);
        // 焦点还给触发弹窗的那个按钮，键盘用户不会掉到页面开头
        if (prevActive && typeof prevActive.focus === 'function') {
          try { prevActive.focus(); } catch (e) { /* 忽略 */ }
        }
        resolve(val);
      };
      const onOk = function () { finish(true); };
      const onCancel = function () { finish(false); };
      const onMask = function (ev) { if (ev.target === mask) { finish(false); } };
      const onKey = function (ev) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          finish(false);
          return;
        }
        // 焦点圈：Tab 只在「取消 / 确定」之间转，跑不到弹窗背后仍可点击的表单控件上
        if (ev.key === 'Tab') {
          const list = [cancel, ok];
          let idx = list.indexOf(document.activeElement);
          if (idx < 0) { idx = 0; }
          idx = ev.shiftKey ? idx - 1 : idx + 1;
          if (idx < 0) { idx = list.length - 1; }
          if (idx >= list.length) { idx = 0; }
          ev.preventDefault();
          try { list[idx].focus(); } catch (e) { /* 忽略 */ }
        }
      };
      ok.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
      mask.addEventListener('mousedown', onMask);
      document.addEventListener('keydown', onKey, true);
    });
  }

  // ---------- 常规设置 ----------

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'light' || theme === 'dark') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  function savePrefs(patch) {
    return store.setPrefs(patch).then(function (cfg) {
      state.cfg = cfg;
      toast('已保存', 'success');
      return cfg;
    }, function (e) {
      toast('保存失败：' + errText(e), 'error');
      return null;
    });
  }

  function setWriteMode(dryRun) {
    const radios = document.querySelectorAll('input[name="writeMode"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.checked = (r.value === 'live') ? !dryRun : !!dryRun;
    });
    $('live-warn').hidden = !!dryRun;
  }

  function renderSummaryBarItems(prefs) {
    const p = prefs || {};
    const box = $('summaryBarItems');
    if (!box || !summaryItems) return;
    box.textContent = '';

    const selected = summaryItems.normalize(p.summaryBarItems, p.defaultRange, p.hoursBasis);
    const chosen = Object.create(null);
    selected.forEach(function (key) { chosen[key] = true; });

    summaryItems.available(p.defaultRange, p.hoursBasis).forEach(function (item) {
      const input = el('input', { type: 'checkbox', value: item.key });
      input.checked = !!chosen[item.key];
      const fixed = item.key === 'range' && selected.length > 0;
      input.disabled = fixed;

      const label = el('label', { class: 'metric-pick' + (input.checked ? ' on' : '') + (fixed ? ' fixed' : '') });
      label.appendChild(input);
      label.appendChild(el('span', { text: item.label }));
      if (fixed) label.appendChild(el('span', { class: 'required', text: '必显' }));
      box.appendChild(label);

      input.addEventListener('change', function () {
        const values = [];
        const nodes = box.querySelectorAll('input[type="checkbox"]');
        for (let i = 0; i < nodes.length; i++) if (nodes[i].checked) values.push(nodes[i].value);
        const next = summaryItems.normalize(values, p.defaultRange, p.hoursBasis);
        savePrefs({ summaryBarItems: next }).then(function (cfg) {
          renderSummaryBarItems((cfg || state.cfg).prefs);
        });
      });
    });

    const reset = $('summaryBarItemsReset');
    const note = $('summaryBarItemsNote');
    if (reset) reset.hidden = selected.length === 0;
    if (note) {
      note.textContent = selected.length
        ? '已自定义显示 ' + selected.length + ' 项；范围为必显项。'
        : '未选择：沿用当前统计展示口径对应的默认样式。';
    }
  }

  function renderOrgTaskScopes(cfg) {
    const wrap = $('orgTaskScopes');
    wrap.textContent = '';
    const stats = window.YXWT.stats;
    Object.keys(cfg.prefs.taskScopeByOrg || {}).forEach(function (orgId) {
      const ctx = cfg.contextByOrg[orgId];
      const org = (ctx && ctx.orgName) || '组织 ' + orgId;
      const scope = stats.taskScopeFor(cfg.prefs, orgId);
      const reset = el('button', { class: 'btn sm', type: 'button', text: '恢复默认',
        'aria-label': org + ' 恢复默认任务范围', onClick: async function () {
          try {
            await store.setTaskScope(orgId, null);
            toast('已恢复默认任务范围', 'success');
          } catch (error) {
            toast('恢复失败：' + errText(error), 'error');
          }
        }
      });
      wrap.appendChild(el('div', { class: 'org-scope' }, [
        el('span', { text: org + ' · ' + stats.taskScopeLabel(scope) }), reset
      ]));
    });
  }

  function fillGeneral(cfg) {
    const p = cfg.prefs;
    $('dailyTargetHours').value = String(p.dailyTargetHours);
    $('dateBasis').value = p.dateBasis;
    $('taskScope').value = p.taskScope === 'completed' ? 'completed' : 'all';
    renderOrgTaskScopes(cfg);
    $('workDiffBasis').value = p.workDiffBasis === 'estimated' || p.workDiffBasis === 'actual'
      ? p.workDiffBasis : 'max';
    $('workDiffBasisHint').textContent = WORK_DIFF_BASIS_HINTS[$('workDiffBasis').value] || '';
    $('defaultView').value = p.defaultView === 'team' ? 'team' : 'personal';
    $('defaultRange').value = p.defaultRange;
    $('autoSync').checked = p.autoSync !== false;
    $('theme').value = p.theme;
    $('excludeCancelled').checked = !!p.excludeCancelled;
    $('hoursBasis').value = p.hoursBasis || 'estimated';
    $('hoursBasisHint').textContent = BASIS_HINTS[$('hoursBasis').value] || '';
    $('warnMissingEst').checked = p.warnMissingEst !== false;
    $('showSummaryBar').checked = !!p.showSummaryBar;
    renderSummaryBarItems(p);
    setWriteMode(p.dryRun !== false);
  }

  function bindGeneral() {
    $('dailyTargetHours').addEventListener('change', function () {
      let v = parseFloat(this.value);
      if (!isFinite(v) || v < 0) {
        v = 0;
      }
      if (v > 24) {
        v = 24;
      }
      v = Math.round(v * 100) / 100;
      this.value = String(v);
      savePrefs({ dailyTargetHours: v });
    });

    $('dateBasis').addEventListener('change', function () {
      savePrefs({ dateBasis: this.value });
    });
    $('taskScope').addEventListener('change', function () {
      savePrefs({ taskScope: this.value });
    });
    $('workDiffBasis').addEventListener('change', function () {
      $('workDiffBasisHint').textContent = WORK_DIFF_BASIS_HINTS[this.value] || '';
      savePrefs({ workDiffBasis: this.value });
    });
    $('defaultView').addEventListener('change', function () {
      const select = this;
      const value = select.value;
      savePrefs({ defaultView: value }).then(function (cfg) {
        if (!cfg && select.value === value) {
          select.value = state.cfg.prefs.defaultView === 'team' ? 'team' : 'personal';
        }
      });
    });
    $('defaultRange').addEventListener('change', function () {
      const select = this;
      const before = state.cfg && state.cfg.prefs ? state.cfg.prefs : {};
      const nextItems = summaryItems.normalize(before.summaryBarItems, select.value, before.hoursBasis);
      savePrefs({ defaultRange: select.value, summaryBarItems: nextItems }).then(function (cfg) {
        if (!cfg) select.value = before.defaultRange || 'thisWeek';
        renderSummaryBarItems((cfg || state.cfg).prefs);
      });
    });
    $('autoSync').addEventListener('change', function () {
      const checkbox = this;
      const enabled = checkbox.checked;
      savePrefs({ autoSync: enabled }).then(function (cfg) {
        if (!cfg && checkbox.checked === enabled) checkbox.checked = state.cfg.prefs.autoSync !== false;
      });
    });
    $('summaryBarItemsReset').addEventListener('click', function () {
      savePrefs({ summaryBarItems: [] }).then(function (cfg) {
        renderSummaryBarItems((cfg || state.cfg).prefs);
      });
    });
    $('theme').addEventListener('change', function () {
      applyTheme(this.value);
      savePrefs({ theme: this.value });
    });
    $('excludeCancelled').addEventListener('change', function () {
      savePrefs({ excludeCancelled: this.checked });
    });
    $('hoursBasis').addEventListener('change', function () {
      $('hoursBasisHint').textContent = BASIS_HINTS[this.value] || '';
      const next = this.value;
      const before = state.cfg && state.cfg.prefs ? state.cfg.prefs : {};
      const nextItems = summaryItems.normalize(before.summaryBarItems, before.defaultRange, next);
      savePrefs({ hoursBasis: next, summaryBarItems: nextItems }).then(function (cfg) {
        renderSummaryBarItems((cfg || state.cfg).prefs);
      });
    });
    $('warnMissingEst').addEventListener('change', function () {
      savePrefs({ warnMissingEst: this.checked });
    });
    $('showSummaryBar').addEventListener('change', function () {
      savePrefs({ showSummaryBar: this.checked });
    });

    const radios = document.querySelectorAll('input[name="writeMode"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener('change', function () {
        if (!this.checked) {
          return;
        }
        const dryRun = this.value !== 'live';
        $('live-warn').hidden = dryRun;
        savePrefs({ dryRun: dryRun });
      });
    });
  }

  // ---------- 工时字段映射 ----------

  function fmtTime(ts) {
    if (typeof ts !== 'number' || !isFinite(ts) || ts <= 0) {
      return '';
    }
    const d = new Date(ts);
    const p = function (n) { return n < 10 ? '0' + n : String(n); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function fieldMapCard(orgId, map) {
    const m = map || {};
    const inputs = {};
    const rows = FIELD_ROWS.map(function (row) {
      const cur = m[row.key] || null;
      const idIn = el('input', {
        type: 'text',
        value: cur && cur.id ? String(cur.id) : '',
        placeholder: '字段 identifier，留空表示未识别',
        spellcheck: 'false',
        class: 'mono'
      });
      const nameIn = el('input', {
        type: 'text',
        value: cur && cur.name ? String(cur.name) : '',
        placeholder: '字段名称（仅用于显示）'
      });
      inputs[row.key] = { id: idIn, name: nameIn };
      return el('div', { class: 'fm-row' }, [
        el('div', { class: 'k' }, [row.label, el('small', { text: row.hint })]),
        idIn,
        nameIn
      ]);
    });

    const badge = m.manual
      ? el('span', { class: 'tag on', text: '手动指定' })
      : el('span', { class: 'tag', text: m.lowConfidence ? '自动探测 · 低置信' : '自动探测' });

    const saveBtn = el('button', { class: 'btn primary', type: 'button', text: '保存映射' });
    const clearBtn = el('button', { class: 'btn sm', type: 'button', text: '清除' });

    saveBtn.addEventListener('click', function () {
      const next = { detectedAt: Date.now(), manual: true };
      FIELD_ROWS.forEach(function (row) {
        const id = inputs[row.key].id.value.trim();
        const nm = inputs[row.key].name.value.trim();
        next[row.key] = id ? { id: id, name: nm || row.label } : null;
      });
      // 预计 / 实际指向同一个字段是粘贴时最容易犯的错。面板两列都能编辑，
      // 真写回时会对同一个字段连写两次、后写的静默覆盖先写的，所以直接拒绝保存。
      if (next.estimated && next.actual && next.estimated.id === next.actual.id) {
        toast('「预计工时」和「实际工时」不能填同一个字段 identifier，请检查后重新保存', 'error');
        return;
      }
      saveBtn.disabled = true;
      store.setFieldMap(orgId, next).then(function () {
        return store.get();
      }).then(function (cfg) {
        state.cfg = cfg;
        state.fieldMapSig = JSON.stringify(cfg.fieldMap || {});
        saveBtn.disabled = false;
        badge.className = 'tag on';
        badge.textContent = '手动指定';
        toast('已保存', 'success');
      }, function (e) {
        saveBtn.disabled = false;
        toast('保存失败：' + errText(e), 'error');
      });
    });

    clearBtn.addEventListener('click', function () {
      confirmDialog({
        title: '清除该组织的字段映射？',
        body: '清除后需要重新探测。手动指定过的映射会阻止自动探测覆盖，改错了就用这个按钮清掉重来。',
        okText: '清除',
        danger: true
      }).then(function (ok) {
        if (!ok) {
          return null;
        }
        return store.setFieldMap(orgId, null).then(function () {
          return store.get();
        }).then(function (cfg) {
          state.cfg = cfg;
          renderFieldMaps(cfg);
          toast('已清除', 'success');
          return null;
        }, function (e) {
          toast('清除失败：' + errText(e), 'error');
          return null;
        });
      });
    });

    const detected = fmtTime(m.detectedAt);
    const head = el('div', { class: 'org-hd' }, [
      el('span', { class: 'oid mono', text: '组织 ' + orgId }),
      badge,
      detected ? el('span', { class: 'tag', text: '更新于 ' + detected }) : null,
      el('span', { class: 'sp' }, [clearBtn])
    ]);

    const foot = el('div', { class: 'fm-foot' }, [
      saveBtn,
      el('span', { class: 'note', text: '保存后标记为手动指定，自动探测不再覆盖' })
    ]);

    return el('div', { class: 'org' }, [head].concat(rows, [foot]));
  }

  function renderFieldMaps(cfg) {
    const wrap = $('fieldmaps');
    const all = cfg.fieldMap || {};
    const orgIds = Object.keys(all);
    state.fieldMapSig = JSON.stringify(all);
    wrap.textContent = '';
    if (!orgIds.length) {
      wrap.appendChild(el('div', { class: 'empty' }, [
        '还没有缓存到字段映射。打开一个云效页面用一次统计面板，或点上面的「重新探测」。'
      ]));
      return;
    }
    orgIds.forEach(function (orgId) {
      wrap.appendChild(fieldMapCard(orgId, all[orgId]));
    });
  }

  // 找出所有云效标签页；url 过滤依赖 host_permissions，拿不到就退回全量再自己筛
  function queryYunxiaoTabs() {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) {
        resolve([]);
        return;
      }
      const pick = function (tabs) {
        const list = (tabs || []).filter(function (t) {
          return t && typeof t.id === 'number' && t.id >= 0 &&
            typeof t.url === 'string' && t.url.indexOf(YX_PREFIX) === 0;
        });
        // 活动标签页优先，通常就是用户刚才在看的那个
        list.sort(function (a, b) {
          return (b.active ? 1 : 0) - (a.active ? 1 : 0);
        });
        return list;
      };
      const queryAll = function () {
        try {
          chrome.tabs.query({}, function (all) {
            void chrome.runtime.lastError;
            resolve(pick(all));
          });
        } catch (e) {
          resolve([]);
        }
      };
      try {
        chrome.tabs.query({ url: YX_MATCH }, function (tabs) {
          void chrome.runtime.lastError;
          const hit = pick(tabs);
          if (hit.length) {
            resolve(hit);
            return;
          }
          queryAll();
        });
      } catch (e) {
        queryAll();
      }
    });
  }

  // 只有「对面没有接收者」才算失败要换下一个标签页；
  // 「端口提前关闭」说明消息送到了但对方没回响应，按送达处理（结果走 storage 变化回来）
  function sendToTab(tabId, msg) {
    return new Promise(function (resolve, reject) {
      chrome.tabs.sendMessage(tabId, msg, function (res) {
        const err = chrome.runtime.lastError;
        if (err) {
          const text = err.message || '';
          if (/Receiving end does not exist|Could not establish connection|no tab with id/i.test(text)) {
            reject(new Error(text || '云效页面未加载插件'));
            return;
          }
          resolve(undefined);
          return;
        }
        resolve(res);
      });
    });
  }

  function redetect() {
    const btn = $('btn-redetect');
    btn.disabled = true;
    btn.textContent = '探测中…';

    const done = function () {
      btn.disabled = false;
      btn.textContent = '重新探测';
    };

    queryYunxiaoTabs().then(function (tabs) {
      if (!tabs.length) {
        toast('请先打开一个云效页面（devops.aliyun.com）再重新探测', 'error');
        done();
        return;
      }
      // 逐个试：老标签页可能还没注入 content script
      const tryNext = function (i, lastErr) {
        if (i >= tabs.length) {
          toast('云效页面还没加载插件，请刷新那个标签页后重试' +
            (lastErr ? '（' + errText(lastErr) + '）' : ''), 'error');
          done();
          return;
        }
        sendToTab(tabs[i].id, { type: 'YXWT_REDETECT_FIELDS' }).then(function (res) {
          if (res && res.ok === false) {
            toast('探测失败：' + (res.error || '未知原因'), 'error');
          } else if (res && (res.map || res.ok === true)) {
            toast('探测完成，已更新字段映射', 'success');
          } else {
            // content script 收到了但没回响应，结果会通过 storage 变化自动刷新到本页
            toast('已通知云效页面重新探测，结果会自动刷新到这里', 'info');
          }
          done();
        }, function (e) {
          tryNext(i + 1, e);
        });
      };
      tryNext(0, null);
    }, function (e) {
      toast('重新探测失败：' + errText(e), 'error');
      done();
    });
  }

  // ---------- 通讯录 ----------

  /**
   * 通讯录头像一律用首字母占位块。
   * 云效返回的 avatar 是阿里的头像 CDN（img.alicdn.com / *.aliyuncs.com 之类），
   * 不是 devops.aliyun.com。把它塞进 <img src> 会让这个 chrome-extension:// 页面
   * 向第三方主机发请求，和 PRIVACY.md / README「所有网络请求只发往 devops.aliyun.com、
   * 不含任何远程资源」的声明冲突。avatar 只当元数据存着，不渲染。
   */
  function avatarNode(user) {
    const name = user.name || user.id || '';
    const initial = name ? name.trim().charAt(0) : '?';
    return el('span', { class: 'avatar', text: initial });
  }

  function personNode(orgId, user) {
    const del = el('button', { class: 'btn link', type: 'button', title: '从通讯录删除', text: '删除' });
    del.addEventListener('click', function () {
      del.disabled = true;
      store.removeContact(orgId, user.id).then(function () {
        return store.get();
      }).then(function (cfg) {
        state.cfg = cfg;
        renderContacts(cfg);
        toast('已删除', 'success');
      }, function (e) {
        del.disabled = false;
        toast('删除失败：' + errText(e), 'error');
      });
    });

    return el('div', { class: 'person' }, [
      avatarNode(user),
      el('div', { class: 'who' }, [
        el('div', { class: 'nm', text: user.name || '(未命名)' }),
        el('div', { class: 'uid mono', title: user.id, text: user.id })
      ]),
      del
    ]);
  }

  function renderContacts(cfg) {
    const wrap = $('contacts');
    const all = cfg.contacts || {};
    state.contactsSig = JSON.stringify(all);
    wrap.textContent = '';

    const orgIds = Object.keys(all).filter(function (orgId) {
      const book = all[orgId];
      return book && typeof book === 'object' && Object.keys(book).length > 0;
    });

    if (!orgIds.length) {
      wrap.appendChild(el('div', { class: 'empty' }, [
        '通讯录还是空的。在统计面板里点「从当前视图导入同事」就会把当前列表里的负责人存进来。'
      ]));
      return;
    }

    orgIds.forEach(function (orgId) {
      const book = all[orgId];
      const ids = Object.keys(book).sort(function (a, b) {
        const na = (book[a] && book[a].name) || '';
        const nb = (book[b] && book[b].name) || '';
        return na.localeCompare(nb, 'zh-Hans-CN');
      });
      const people = el('div', { class: 'people' }, ids.map(function (uid) {
        const u = book[uid] || {};
        return personNode(orgId, { id: String(u.id || uid), name: u.name || '', avatar: u.avatar || '' });
      }));
      wrap.appendChild(el('div', { class: 'org' }, [
        el('div', { class: 'org-hd' }, [
          el('span', { class: 'oid mono', text: '组织 ' + orgId }),
          el('span', { class: 'tag', text: ids.length + ' 人' })
        ]),
        people
      ]));
    });
  }

  // ---------- 危险区 ----------

  function clearAll() {
    confirmDialog({
      title: '清除全部本地数据？',
      body: '将删除字段映射、通讯录和所有偏好设置，且不可撤销。云效上的数据不受影响。',
      okText: '确认清除',
      danger: true
    }).then(function (ok) {
      if (!ok) {
        return null;
      }
      return store.clear().then(function () {
        return store.get();
      }).then(function (cfg) {
        state.cfg = cfg;
        applyTheme(cfg.prefs.theme);
        fillGeneral(cfg);
        renderFieldMaps(cfg);
        renderContacts(cfg);
        toast('已清除全部本地数据', 'success');
        return null;
      }, function (e) {
        toast('清除失败：' + errText(e), 'error');
        return null;
      });
    });
  }

  // ---------- 外部改动同步 ----------

  function isEditingIn(selector) {
    const host = document.querySelector(selector);
    const active = document.activeElement;
    if (!host || !active || !host.contains(active)) {
      return false;
    }
    return active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA';
  }

  function onExternalChange(cfg) {
    state.cfg = cfg;
    applyTheme(cfg.prefs.theme);
    if (!isEditingIn('#general')) {
      fillGeneral(cfg);
    } else renderOrgTaskScopes(cfg);
    if (JSON.stringify(cfg.fieldMap || {}) !== state.fieldMapSig && !isEditingIn('#fieldmaps')) {
      renderFieldMaps(cfg);
    }
    if (JSON.stringify(cfg.contacts || {}) !== state.contactsSig) {
      renderContacts(cfg);
    }
  }

  // ---------- 启动 ----------

  function init() {
    let version = '';
    try {
      version = chrome.runtime.getManifest().version || '';
    } catch (e) {
      version = '';
    }
    $('ver').textContent = version ? 'v' + version : '';
    $('foot-ver').textContent = '云效工时统计' + (version ? ' v' + version : '') + ' · 数据只存在本地，无埋点无上传';

    fillSelect($('dateBasis'), BASIS_OPTIONS);
    fillSelect($('taskScope'), TASK_SCOPE_OPTIONS);
    fillSelect($('workDiffBasis'), WORK_DIFF_BASIS_OPTIONS);
    fillSelect($('hoursBasis'), HOURS_BASIS_OPTIONS);
    fillSelect($('defaultView'), VIEW_OPTIONS);
    fillSelect($('defaultRange'), RANGE_OPTIONS);
    fillSelect($('theme'), THEME_OPTIONS);

    if (!store || !summaryItems) {
      fatal('本地设置模块加载失败，设置页无法工作。请在 chrome://extensions 里重新加载本插件。');
      return;
    }

    $('btn-redetect').addEventListener('click', redetect);
    $('btn-clear').addEventListener('click', clearAll);

    store.get().then(function (cfg) {
      state.cfg = cfg;
      applyTheme(cfg.prefs.theme);
      fillGeneral(cfg);
      bindGeneral();
      renderFieldMaps(cfg);
      renderContacts(cfg);
      store.onChange(onExternalChange);
    }, function (e) {
      fatal('读取本地设置失败：' + errText(e));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  };

  /* ================= src/gm-shim.js ================= */
/**
 * gm-shim.js —— 油猴（Tampermonkey）版专用垫片，只被 tools/build-userscript.py 打进 .user.js，
 * 不进 Chrome 扩展包。
 *
 * 它把 GM_* 伪造成扩展版用的那套 chrome.* API，好让 store.js / panel.js / options.js
 * 这些文件在两个版本之间**一行都不用改**——否则维护两套代码，迟早腐烂成两个插件。
 *
 * 关键约束：不能往全局写 chrome。网页里本来就有 window.chrome（Chrome 浏览器自带），
 * 覆盖它可能把云效自己搞坏。所以构建脚本会把所有模块包进一个 IIFE，
 * 把这里导出的对象作为名为 chrome 的**形参**传进去，模块里的 chrome 就解析到形参上，
 * 全局那个原封不动。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  // 扩展版的 chrome.storage.local 是「顶层多个 key」的形状，store.js 只用 get(null) / set(patch) / clear()。
  // 这里统一塞进一个 GM 值：读就是整个对象，写就是浅合并。这样 GM_addValueChangeListener
  // 只需要盯一个 key，跨标签页同步也自然就有了。
  const KEY = 'yxwt.config';

  function readAll() {
    try {
      const raw = GM_getValue(KEY, null);
      if (!raw) return {};
      const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) {
      warn();
      return {};
    }
  }

  function writeAll(obj) {
    // 存字符串而不是对象：Tampermonkey 对对象值会做自己的序列化，跨版本行为不完全一致，
    // 存 JSON 字符串最稳，也方便用户在油猴的「存储」面板里直接看内容。
    GM_setValue(KEY, JSON.stringify(obj || {}));
  }

  function warn() {
    try {
      console.warn('[YXWT] 油猴存储或消息处理异常');
    } catch (ignored) {
      // 控制台不可用时静默
    }
  }

  function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  /** 回调可能被同步调用，统一推到微任务里，跟扩展版的异步语义保持一致 */
  function defer(fn) {
    Promise.resolve().then(fn);
  }

  const listeners = [];

  function emit(changes) {
    if (!changes || !Object.keys(changes).length) return;
    listeners.slice().forEach(function (fn) {
      try {
        fn(changes, 'local');
      } catch (e) {
        warn();
      }
    });
  }

  const local = {
    get: function (keys, cb) {
      // store.js 只会传 null（取全部），其余形态一并兼容，免得以后改了 store 这里就崩
      const done = typeof keys === 'function' ? keys : cb;
      const sel = typeof keys === 'function' ? null : keys;
      const all = readAll();
      let out;
      if (sel === null || sel === undefined) {
        out = clone(all);
      } else if (typeof sel === 'string') {
        out = {};
        out[sel] = clone(all[sel]);
      } else if (Array.isArray(sel)) {
        out = {};
        sel.forEach(function (k) { out[k] = clone(all[k]); });
      } else {
        out = {};
        Object.keys(sel).forEach(function (k) {
          out[k] = all[k] === undefined ? clone(sel[k]) : clone(all[k]);
        });
      }
      if (typeof done === 'function') defer(function () { done(out); });
    },

    set: function (payload, cb) {
      const all = readAll();
      const changes = {};
      Object.keys(payload || {}).forEach(function (k) {
        changes[k] = { oldValue: clone(all[k]), newValue: clone(payload[k]) };
        all[k] = clone(payload[k]);
      });
      writeAll(all);
      if (typeof cb === 'function') defer(cb);
      // 本标签页的监听要自己派发：GM_addValueChangeListener 只通知**别的**标签页
      defer(function () { emit(changes); });
    },

    remove: function (keys, cb) {
      const all = readAll();
      const list = Array.isArray(keys) ? keys : [keys];
      const changes = {};
      list.forEach(function (k) {
        if (!(k in all)) return;
        changes[k] = { oldValue: clone(all[k]) };
        delete all[k];
      });
      writeAll(all);
      if (typeof cb === 'function') defer(cb);
      defer(function () { emit(changes); });
    },

    clear: function (cb) {
      const all = readAll();
      const changes = {};
      Object.keys(all).forEach(function (k) { changes[k] = { oldValue: clone(all[k]) }; });
      writeAll({});
      if (typeof cb === 'function') defer(cb);
      defer(function () { emit(changes); });
    }
  };

  // 别的标签页改了配置 -> 这边跟着刷新。扩展版靠 chrome.storage.onChanged 天然拥有这个能力。
  try {
    if (typeof GM_addValueChangeListener === 'function') {
      GM_addValueChangeListener(KEY, function (name, oldValue, newValue, remote) {
        if (!remote) return;                    // 本页自己写的已经在 set 里派发过了
        let prev = {};
        let next = {};
        try {
          prev = oldValue ? JSON.parse(oldValue) : {};
          next = newValue ? JSON.parse(newValue) : {};
        } catch (e) {
          warn();
        }
        const changes = {};
        const keys = Object.keys(prev).concat(Object.keys(next));
        keys.forEach(function (k) {
          if (changes[k]) return;
          if (JSON.stringify(prev[k]) === JSON.stringify(next[k])) return;
          changes[k] = { oldValue: clone(prev[k]), newValue: clone(next[k]) };
        });
        emit(changes);
      });
    }
  } catch (e) {
    warn();
  }

  // 扩展版里这些是 background / options 页的活。油猴没有那两样东西，
  // 但设置页和面板就在同一个页面里，所以全部退化成本地直调。
  const runtime = {
    // store.js 每次调用后都会读一下它，必须存在且为假值
    lastError: null,

    getManifest: function () {
      return { version: NS.__version || '0.0.0' };
    },

    getURL: function (path) {
      return String(path || '');
    },

    openOptionsPage: function (cb) {
      try {
        if (typeof NS.__openOptions === 'function') NS.__openOptions();
      } catch (e) {
        warn();
      }
      if (typeof cb === 'function') defer(cb);
    },

    // 扩展版里设置页（chrome-extension:// 源）调不了云效接口，得把「重新探测」发给内容脚本。
    // 油猴版里设置页就在云效页面上，本地直接执行，消息通道只是个空壳兼容层。
    onMessage: {
      addListener: function () {},
      removeListener: function () {}
    },
    sendMessage: function (msg, cb) {
      if (typeof cb === 'function') defer(function () { cb({ ok: true }); });
      return Promise.resolve({ ok: true });
    }
  };

  // options.js 的「重新探测字段」原本要先找云效标签页再发消息。这里把它短路到当前页：
  // 报一个假的 tab，sendMessage 直接跑本地探测。
  const FAKE_TAB = { id: 1, url: location.href, title: document.title || '云效' };

  const tabs = {
    query: function (info, cb) {
      const out = location.hostname === 'devops.aliyun.com' ? [FAKE_TAB] : [];
      if (typeof cb === 'function') defer(function () { cb(out); });
    },
    create: function (info, cb) {
      try {
        window.open((info && info.url) || 'https://devops.aliyun.com/projex/workitem', '_blank');
      } catch (e) {
        warn();
      }
      if (typeof cb === 'function') defer(function () { cb(FAKE_TAB); });
    },
    sendMessage: function (tabId, msg, cb) {
      const reply = function (res) {
        if (typeof cb === 'function') defer(function () { cb(res); });
      };
      if (!msg || msg.type !== 'YXWT_REDETECT_FIELDS') {
        reply({ ok: true });
        return;
      }
      if (!NS.detect || typeof NS.detect.fieldMap !== 'function') {
        reply({ ok: false, error: '探测模块未就绪，请刷新云效页面后重试' });
        return;
      }
      try {
        if (typeof NS.detect.clearCache === 'function') NS.detect.clearCache();
      } catch (e) {
        warn();
      }
      Promise.resolve()
        .then(function () { return NS.detect.fieldMap(true); })
        .then(function (map) {
          reply(map ? { ok: true, map: map }
                    : { ok: false, error: '没探测到工时字段：云效里至少要有一个工作项' });
        }, function (e) {
          warn();
          const m = (e && e.message) || String(e);
          reply({ ok: false, error: m === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : m });
        });
    }
  };

  NS.__chromeShim = {
    storage: {
      local: local,
      onChanged: {
        addListener: function (fn) {
          if (typeof fn === 'function') listeners.push(fn);
        },
        removeListener: function (fn) {
          const i = listeners.indexOf(fn);
          if (i >= 0) listeners.splice(i, 1);
        }
      }
    },
    runtime: runtime,
    tabs: tabs
  };
})();


  /* ================= src/util.js ================= */
/**
 * YXWT.util —— 纯工具函数，无网络、无 chrome API、无业务逻辑。
 * 依赖只能向后：本文件是加载链的第一个，不得依赖任何其他 YXWT 模块。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  // daysBetween 的安全阀：再大的区间也只吐 400 天，防止 UI 渲染卡死
  const MAX_DAYS = 400;

  const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})/;

  function pad2(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0));
    return v < 10 ? '0' + v : String(v);
  }

  /**
   * 统一转成 'YYYY-MM-DD'。
   * 接受 Date / 毫秒时间戳 / 'YYYY-MM-DD[ HH:mm:ss]' 字符串。
   * 空值或非法值返回 null（云效的 finishTime 可能是 null，调用方直接透传）。
   */
  function toYMD(dateOrTs) {
    if (dateOrTs === null || dateOrTs === undefined || dateOrTs === '') return null;
    let d = null;
    if (dateOrTs instanceof Date) {
      d = dateOrTs;
    } else if (typeof dateOrTs === 'number') {
      d = new Date(dateOrTs);
    } else {
      const s = String(dateOrTs).trim();
      if (YMD_RE.test(s)) return s.slice(0, 10);
      if (/^\d+$/.test(s)) d = new Date(Number(s));
      else d = new Date(s);
    }
    if (!d || isNaN(d.getTime())) return null;
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /** 'YYYY-MM-DD' -> 本地时间当天 00:00:00 的 Date；非法返回 null */
  function parseYMD(ymd) {
    if (ymd instanceof Date) return isNaN(ymd.getTime()) ? null : new Date(ymd.getFullYear(), ymd.getMonth(), ymd.getDate());
    if (!ymd) return null;
    const m = YMD_RE.exec(String(ymd).trim());
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
    return isNaN(d.getTime()) ? null : d;
  }

  /** 工时展示：整数不带小数点，最多一位小数（0 -> '0'，25.55 -> '25.6'） */
  function fmtHours(n) {
    const v = Number(n);
    if (!isFinite(v) || v === 0) return '0';
    let s = v.toFixed(1);
    if (s.slice(-2) === '.0') s = s.slice(0, -2);
    if (s === '-0') s = '0';
    return s;
  }

  /** 云效 BETWEEN 条件用的时间串 */
  function fmtDateTimeForApi(ymd, endOfDay) {
    const day = toYMD(ymd);
    if (!day) return null;
    return day + (endOfDay ? ' 23:59:59' : ' 00:00:00');
  }

  function addDays(date, n) {
    const base = date instanceof Date ? date : parseYMD(date);
    if (!base) return null;
    const d = new Date(base.getTime());
    d.setDate(d.getDate() + (Number(n) || 0));
    return d;
  }

  /** 周一为一周之始：getDay()===0 的周日要回退 6 天算上一周 */
  function weekStart(date) {
    const base = date instanceof Date ? date : parseYMD(date);
    if (!base) return null;
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    const dow = d.getDay();
    const back = dow === 0 ? 6 : dow - 1;
    d.setDate(d.getDate() - back);
    return d;
  }

  /** 含首尾的日期序列，最多 MAX_DAYS 天（超出直接截断） */
  function daysBetween(startYMD, endYMD) {
    const s = parseYMD(startYMD);
    const e = parseYMD(endYMD);
    if (!s || !e || e.getTime() < s.getTime()) return [];
    const out = [];
    const cur = new Date(s.getTime());
    while (cur.getTime() <= e.getTime() && out.length < MAX_DAYS) {
      out.push(toYMD(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }

  function isWeekend(ymd) {
    const d = parseYMD(ymd);
    if (!d) return false;
    const dow = d.getDay();
    return dow === 0 || dow === 6;
  }

  function monthStart(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function monthEnd(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  }

  /** 时间范围预设，start/end 一律是 'YYYY-MM-DD' 字符串 */
  function rangePresets(today) {
    const now = today instanceof Date ? today : (today ? parseYMD(today) : new Date());
    const base = now && !isNaN(now.getTime()) ? now : new Date();
    const t = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    const y = addDays(t, -1);
    const ws = weekStart(t);
    const lws = addDays(ws, -7);
    const nextWeekStart = addDays(ws, 7);
    const lm = new Date(t.getFullYear(), t.getMonth() - 1, 1);
    return [
      { key: 'today', label: '今天', start: toYMD(t), end: toYMD(t) },
      { key: 'yesterday', label: '昨天', start: toYMD(y), end: toYMD(y) },
      { key: 'thisWeek', label: '本周', start: toYMD(ws), end: toYMD(addDays(ws, 6)) },
      { key: 'lastWeek', label: '上周', start: toYMD(lws), end: toYMD(addDays(lws, 6)) },
      { key: 'nextWeek', label: '下周', start: toYMD(nextWeekStart), end: toYMD(addDays(nextWeekStart, 6)) },
      { key: 'thisMonth', label: '本月', start: toYMD(monthStart(t)), end: toYMD(monthEnd(t)) },
      { key: 'lastMonth', label: '上月', start: toYMD(monthStart(lm)), end: toYMD(monthEnd(lm)) },
      { key: 'last7', label: '近7天', start: toYMD(addDays(t, -6)), end: toYMD(t) },
      { key: 'last30', label: '近30天', start: toYMD(addDays(t, -29)), end: toYMD(t) }
    ];
  }

  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function debounce(fn, ms) {
    const wait = Number(ms) || 0;
    let timer = null;
    function wrapped() {
      const args = arguments;
      const self = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        fn.apply(self, args);
      }, wait);
    }
    wrapped.cancel = function () {
      if (timer) clearTimeout(timer);
      timer = null;
    };
    return wrapped;
  }

  /**
   * 并发受限的 map：同一时刻最多 limit 个在飞，结果按原下标回填。
   * 单项 reject 不影响整体，该位置放 {__error: message}。
   */
  function pmap(arr, fn, limit) {
    const list = Array.isArray(arr) ? arr.slice() : Array.prototype.slice.call(arr || []);
    const size = list.length;
    const max = Math.max(1, Math.min(Number(limit) || 4, size || 1));
    const out = new Array(size);
    if (size === 0) return Promise.resolve(out);

    let next = 0;
    let done = 0;

    return new Promise(function (resolve) {
      function runOne() {
        if (next >= size) return;
        const i = next++;
        let p;
        try {
          p = Promise.resolve(fn(list[i], i));
        } catch (e) {
          p = Promise.reject(e);
        }
        p.then(
          function (v) { out[i] = v; },
          function (err) { out[i] = { __error: (err && err.message) || String(err) }; }
        ).then(function () {
          done++;
          if (done === size) resolve(out);
          else runOne();
        });
      }
      for (let k = 0; k < max; k++) runOne();
    });
  }

  /** Blob 下载，url 用完必须释放 */
  function downloadText(filename, text, mime) {
    const type = mime || 'text/plain;charset=utf-8';
    const blob = new Blob([text === null || text === undefined ? '' : String(text)], { type: type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'download.txt';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    if (a.parentNode) a.parentNode.removeChild(a);
    // 立刻 revoke 在部分 Chrome 版本会打断下载，延后一拍再释放
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /** 优先用异步剪贴板 API，被权限或非安全上下文挡住时降级到 execCommand */
  function copyText(text) {
    const s = text === null || text === undefined ? '' : String(text);
    let p;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        p = navigator.clipboard.writeText(s).then(function () { return true; });
      } else {
        p = Promise.reject(new Error('no clipboard api'));
      }
    } catch (e) {
      p = Promise.reject(e);
    }
    return p.catch(function () { return fallbackCopy(s); });
  }

  function fallbackCopy(s) {
    let ok = false;
    let ta = null;
    try {
      ta = document.createElement('textarea');
      ta.value = s;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, s.length);
      ok = document.execCommand('copy') === true;
    } catch (e) {
      ok = false;
    } finally {
      if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
    }
    return ok;
  }

  NS.util = {
    MAX_DAYS: MAX_DAYS,
    pad2: pad2,
    toYMD: toYMD,
    parseYMD: parseYMD,
    fmtHours: fmtHours,
    fmtDateTimeForApi: fmtDateTimeForApi,
    weekStart: weekStart,
    addDays: addDays,
    daysBetween: daysBetween,
    isWeekend: isWeekend,
    rangePresets: rangePresets,
    escapeHtml: escapeHtml,
    debounce: debounce,
    pmap: pmap,
    downloadText: downloadText,
    copyText: copyText
  };
})();


  /* ================= src/summary-items.js ================= */
/**
 * YXWT.summaryItems —— 悬浮统计可显示的概览指标目录与时间范围过滤规则。
 * 纯逻辑模块：设置页和悬浮条共用，避免两边各维护一份后逐渐不一致。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const CURRENT_RANGES = { thisWeek: true, thisMonth: true };
  const ITEMS = [
    { key: 'range', label: '范围', shortLabel: '范围' },
    { key: 'count', label: '任务数', shortLabel: '条数' },
    // needs：这个指标依赖哪个工时字段。统计口径只用其中一个时，另一边的指标不该出现在浮标上
    { key: 'estimated', label: '预计工时', shortLabel: '预计', needs: 'est' },
    { key: 'actual', label: '实际工时', shortLabel: '实际', needs: 'act' },
    { key: 'diff', label: '偏差', shortLabel: '偏差', needs: 'both' },
    { key: 'avgPerDay', label: '日均工时', shortLabel: '日均' },
    { key: 'overdueRate', label: '逾期率', shortLabel: '逾期率' },
    // 名字跟着统计口径走：用实际工时统计的团队，「未填预计」对他们是另一回事
    { key: 'missingEst', label: '未填预计', shortLabel: '未填预计',
      labelByBasis: { actual: '未填实际', both: '未填工时' } },
    { key: 'workdayTotal', label: '工作日总工时', shortLabel: '工作日总工时' },
    { key: 'workdayDiff', label: '工时偏差', shortLabel: '工时偏差' },
    { key: 'throughToday', label: '截止今日工时', shortLabel: '截止今日工时', currentOnly: true },
    { key: 'throughTodayDiff', label: '截止今日工时偏差', shortLabel: '截止今日工时偏差', currentOnly: true }
  ];

  function basisAllows(item, basis) {
    if (!item.needs) return true;
    const b = basis === 'actual' || basis === 'both' ? basis : 'estimated';
    if (item.needs === 'both') return b === 'both';           // 偏差＝两者相减，只有都用时才成立
    if (item.needs === 'act') return b === 'actual' || b === 'both';
    return b === 'estimated' || b === 'both';
  }

  function available(rangeKey, basis) {
    const current = !!CURRENT_RANGES[String(rangeKey || '')];
    const b = basis === 'actual' || basis === 'both' ? basis : 'estimated';
    return ITEMS.filter(function (item) {
      return (!item.currentOnly || current) && basisAllows(item, b);
    }).map(function (item) {
      const alt = item.labelByBasis && item.labelByBasis[b];
      if (!alt) return item;
      // 复制一份再改名，别把模块级的 ITEMS 改脏（它同时被设置页和浮标读）
      const copy = {};
      Object.keys(item).forEach(function (k) { copy[k] = item[k]; });
      copy.label = alt;
      copy.shortLabel = alt;
      return copy;
    });
  }

  /**
   * 空数组表示兼容旧版默认显示；非空数组表示自定义显示，并强制包含 range。
   * 返回值按指标目录排序、去重，同时剔除当前时间范围不存在的指标。
   */
  function normalize(value, rangeKey, basis) {
    if (!Array.isArray(value) || !value.length) return [];
    const picked = Object.create(null);
    value.forEach(function (key) { picked[String(key || '')] = true; });
    const list = available(rangeKey, basis).filter(function (item) { return !!picked[item.key]; })
      .map(function (item) { return item.key; });
    if (!list.length) return [];
    if (list.indexOf('range') < 0) list.unshift('range');
    return list;
  }

  NS.summaryItems = {
    all: ITEMS.slice(),
    available: available,
    normalize: normalize
  };
})();


  /* ================= src/store.js ================= */
/**
 * YXWT.store —— chrome.storage.local 封装（SPEC 第 2 节）
 * content script 与 options 页面共用，因此不得依赖 DOM / 云效页面上下文。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  const DEFAULTS = {
    version: 1,
    fieldMap: {},        // { [orgId]: FieldMap }
    contacts: {},        // { [orgId]: { [userId]: {id, name, avatar} } }
    // 身份缓存，按组织分桶。不分桶会导致 me() 一次失败就把上个组织的身份/orgId 顶上来，
    // 进而用 A 组织的工时字段 id 去读写 B 组织的工作项（字段 id 跨组织不通用）。
    contextByOrg: {},    // { [orgId]: {userId, name, avatar, orgId, orgName} }
    context: null,       // 最后一次成功识别的身份，仅在推不出当前组织时作降级回退
    // 团队视图里额外纳入的 userId，同样必须按组织分桶：userId 只在本组织有意义
    membersByOrg: {},    // { [orgId]: [userId] }
    groupsByOrg: {},     // { [orgId]: [{id, name, memberIds}] }，自定义小组只保存在本地
    // 按“组织 + 成员 + 口径 + 起止日期”保存的统计快照。只留最近 12 份，避免撑爆 storage.local。
    rangeSnapshots: {},  // { [cacheKey]: {savedAt, rows, ...} }
    prefs: {
      dailyTargetHours: 8,
      dateBasis: 'planEnd',      // 'planEnd' | 'finishTime' | 'planStart'
      taskScope: 'all',          // 未单独配置的组织沿用 'all' | 'completed'
      taskScopeByOrg: {},        // { [orgId]: 'all' | 'completed' | 非空状态名数组 }，不改变区间快照
      // 工作日目标偏差采用的有效工时：逐任务取预计/实际较大值，或固定使用其中一列。
      workDiffBasis: 'max',      // 'max' | 'estimated' | 'actual'
      defaultView: 'personal',  // 'personal' | 'team'
      autoSync: true,
      teamRankMode: 'total',    // 'total' | 'average'
      defaultRange: 'thisWeek',
      // 空数组保持旧版悬浮条样式；非空时按所选概览指标显示，range 由 summaryItems 强制保留。
      summaryBarItems: [],
      members: [],               // 【已废弃】旧的扁平成员数组，仅用于一次性迁移到 membersByOrg
      includeSelf: true,         // 统计里是否包含自己（想「只看某个同事」时可以关掉）
      // 展示指标（热力图 / 日均 / 未填告警 / 分组排序）拿哪个字段当基准。
      // 'estimated' | 'actual' | 'both'。默认预计——0.2.x 之前的行为就是这个。
      hoursBasis: 'estimated',
      showSummaryBar: true,
      excludeCancelled: true,    // 统计时是否排除「已取消」状态
      // 没填「预计工时」的任务是否标红置顶提醒（字段没识别出来时无论开关如何都不提醒）
      warnMissingEst: true,
      theme: 'auto',             // 'auto' | 'light' | 'dark'
      // 写入模式默认只读预演（SPEC 7/11：首次使用必须是 dry-run），
      // 显式给默认值，避免调用方读到 undefined 被当成 false 而真的写回云效。
      dryRun: true
    }
  };

  // 通讯录姓名字段的取值优先级（云效不同接口返回的字段名不一致）
  const NAME_KEYS = ['realName', 'displayName', 'nickName', 'name'];

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function clone(v) {
    if (Array.isArray(v)) {
      return v.map(clone);
    }
    if (isPlainObject(v)) {
      const out = {};
      Object.keys(v).forEach(function (k) {
        out[k] = clone(v[k]);
      });
      return out;
    }
    return v;
  }

  function deepFreeze(v) {
    if (Array.isArray(v) || isPlainObject(v)) {
      Object.keys(v).forEach(function (k) {
        deepFreeze(v[k]);
      });
      Object.freeze(v);
    }
    return v;
  }

  /**
   * 深合并：以 defaults 为骨架，stored 覆盖。
   * - stored 里 defaults 没有的键原样保留（例如 prefs._writeEndpoint）
   * - 结构不符（默认是对象/数组但存的是标量）时退回默认值，防止老脏数据把 UI 打崩
   */
  function deepMerge(defaults, stored) {
    const out = clone(defaults);
    if (!isPlainObject(stored)) {
      return out;
    }
    Object.keys(stored).forEach(function (k) {
      const dv = out[k];
      const sv = stored[k];
      if (sv === undefined) {
        return;
      }
      if (isPlainObject(dv) && isPlainObject(sv)) {
        out[k] = deepMerge(dv, sv);
      } else if (isPlainObject(dv) || (Array.isArray(dv) && !Array.isArray(sv))) {
        return;
      } else {
        out[k] = clone(sv);
      }
    });
    return out;
  }

  function localArea() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      return null;
    }
    return chrome.storage.local;
  }

  // 传回调调用，MV3 的 Promise 形式和回调形式都能兼容；同时统一处理 lastError
  function callArea(method, arg) {
    const area = localArea();
    if (!area) {
      return Promise.reject(new Error('chrome.storage.local 不可用'));
    }
    return new Promise(function (resolve, reject) {
      let ret;
      const done = function (res) {
        const err = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError;
        if (err) {
          reject(new Error(err.message || '读写本地存储失败'));
          return;
        }
        resolve(res);
      };
      try {
        ret = arg === undefined ? area[method](done) : area[method](arg, done);
      } catch (e) {
        reject(e);
        return;
      }
      if (ret && typeof ret.then === 'function') {
        ret.then(resolve, reject);
      }
    });
  }

  function rawGet() {
    return callArea('get', null);
  }

  function rawSet(payload) {
    return callArea('set', payload);
  }

  // 读-改-写串行化，避免多个模块（detect / panel / summarybar / options）并发写互相覆盖
  let queue = Promise.resolve();

  function enqueue(task) {
    const next = queue.then(task, task);
    queue = next.then(function () {}, function () {});
    return next;
  }

  function get() {
    return rawGet().then(function (raw) {
      return deepMerge(DEFAULTS, raw);
    });
  }

  function getPrefs() {
    return callArea('get', 'prefs').then(function (raw) {
      return deepMerge(DEFAULTS.prefs, raw && raw.prefs);
    });
  }

  // 浅合并顶层 key（chrome.storage.set 本身就是顶层覆盖语义）
  function set(patch) {
    if (!isPlainObject(patch) || Object.keys(patch).length === 0) {
      return get();
    }
    const payload = {};
    Object.keys(patch).forEach(function (k) {
      payload[k] = clone(patch[k]);
    });
    return enqueue(function () {
      return rawSet(payload).then(get);
    });
  }

  function setPrefs(patch) {
    if (!isPlainObject(patch) || Object.keys(patch).length === 0) {
      return get();
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const prefs = Object.assign({}, cfg.prefs, clone(patch));
        return rawSet({ prefs: prefs }).then(function () {
          cfg.prefs = prefs;
          return cfg;
        });
      });
    });
  }

  // 选择与默认范围相同或传入 null 时，恢复跟随设置页的默认值。
  function setTaskScope(orgId, scope) {
    const key = String(orgId || '');
    if (!key || key === '__proto__') return Promise.reject(new Error('无法确定当前组织'));
    if (scope !== null && scope !== 'all' && scope !== 'completed' &&
        !(Array.isArray(scope) && scope.length && scope.every(name => typeof name === 'string'))) {
      return Promise.reject(new Error('请至少选择一个任务状态'));
    }
    const value = Array.isArray(scope) ? Array.from(new Set(scope)) : scope;
    return enqueue(async function () {
      const prefs = await getPrefs();
      if (value === null || value === prefs.taskScope) delete prefs.taskScopeByOrg[key];
      else prefs.taskScopeByOrg[key] = value;
      await rawSet({ prefs: prefs });
    });
  }

  // 奖金总额与各面板的筛选独立存储，避免更新常用条件时读写工时快照或覆盖另一个面板。
  const PANEL_PREFIX = 'yxwt-panel:';

  function panelKey(ctx, panel) {
    if (!ctx || !ctx.orgId || !ctx.userId || ctx.stale) return '';
    return PANEL_PREFIX + JSON.stringify([String(ctx.orgId), String(ctx.userId), panel]);
  }

  async function getPanelState(ctx, panel) {
    const key = panelKey(ctx, panel);
    if (!key) return {};
    await queue;
    const raw = await callArea('get', key);
    return isPlainObject(raw[key]) ? clone(raw[key]) : {};
  }

  async function setPanelState(ctx, panel, patch) {
    const key = panelKey(ctx, panel);
    if (!key) throw new Error('请先确认云效账号和组织。');
    if ('bonusCents' in patch && patch.bonusCents !== null &&
        (panel !== 'team' || !Number.isSafeInteger(patch.bonusCents) || patch.bonusCents < 0)) {
      throw new Error('奖金总额无效。');
    }
    const changes = clone(patch);
    return enqueue(async function () {
      const raw = await callArea('get', key);
      const next = { ...raw[key], ...changes };
      if (next.bonusCents === null) delete next.bonusCents;
      if (next.search === '') delete next.search;
      await rawSet({ [key]: next });
    });
  }

  function getFieldMap(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve(null);
    }
    return callArea('get', 'fieldMap').then(function (cfg) {
      const map = cfg.fieldMap && cfg.fieldMap[key];
      return isPlainObject(map) ? map : null;
    });
  }

  /**
   * 写入字段映射。
   * - map 为 null/undefined 表示清除该组织的映射（设置页「重新探测」前置动作）
   * - 已存的是 manual:true 时，非手动来源（探测结果）不得覆盖，直接返回已存的
   */
  function setFieldMap(orgId, map) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve(null);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.fieldMap;
        const old = isPlainObject(all[key]) ? all[key] : null;

        if (map === null || map === undefined) {
          if (!old) {
            return null;
          }
          delete all[key];
          return rawSet({ fieldMap: all }).then(function () {
            return null;
          });
        }
        if (!isPlainObject(map)) {
          return old ? clone(old) : null;
        }
        if (old && old.manual === true && map.manual !== true) {
          return clone(old);
        }

        const next = clone(map);
        next.manual = map.manual === true;
        next.detectedAt = typeof map.detectedAt === 'number' ? map.detectedAt : Date.now();
        all[key] = next;
        return rawSet({ fieldMap: all }).then(function () {
          return clone(next);
        });
      });
    });
  }

  /**
   * 一次性迁移：把旧的扁平 prefs.members 拆进 membersByOrg。
   * 归属判据：成员只能通过成员选择器勾选，而选择器只列当前组织的通讯录，
   * 所以「属于组织 X 的成员」恰好等于 legacy ∩ keys(contacts[X])——按此拆分不会张冠李戴。
   * 返回 null 表示无需迁移。
   */
  function migrateMembers(cfg) {
    const legacy = Array.isArray(cfg.prefs.members) ? cfg.prefs.members : [];
    if (!legacy.length) {
      return null;
    }
    const byOrg = isPlainObject(cfg.membersByOrg) ? clone(cfg.membersByOrg) : {};
    Object.keys(cfg.contacts || {}).forEach(function (org) {
      const book = isPlainObject(cfg.contacts[org]) ? cfg.contacts[org] : {};
      const mine = legacy.filter(function (id) {
        return Object.prototype.hasOwnProperty.call(book, String(id));
      });
      if (!mine.length) {
        return;
      }
      const cur = Array.isArray(byOrg[org]) ? byOrg[org] : [];
      const merged = cur.slice();
      mine.forEach(function (id) {
        if (merged.indexOf(id) < 0) {
          merged.push(id);
        }
      });
      byOrg[org] = merged;
    });
    // 认不出归属的旧 id 直接丢弃：宁可让用户重勾一次，也不能把 A 组织的人算进 B 组织
    return { membersByOrg: byOrg, prefs: Object.assign({}, cfg.prefs, { members: [] }) };
  }

  function getMembers(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve([]);
    }
    return enqueue(function () {
      return callArea('get', ['prefs', 'contacts', 'membersByOrg']).then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const patch = migrateMembers(cfg);
        if (!patch) {
          const cur = cfg.membersByOrg[key];
          return Array.isArray(cur) ? clone(cur) : [];
        }
        return rawSet(patch).then(function () {
          const cur = patch.membersByOrg[key];
          return Array.isArray(cur) ? clone(cur) : [];
        });
      });
    });
  }

  function setMembers(orgId, ids) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve([]);
    }
    const list = (Array.isArray(ids) ? ids : []).map(String).filter(Boolean);
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const patch = migrateMembers(cfg);
        const byOrg = patch ? patch.membersByOrg : clone(cfg.membersByOrg);
        byOrg[key] = list.slice();
        const payload = { membersByOrg: byOrg };
        if (patch) {
          payload.prefs = patch.prefs;
        }
        return rawSet(payload).then(function () {
          return list.slice();
        });
      });
    });
  }

  function normalizeGroups(groups, strict) {
    if (!Array.isArray(groups)) {
      if (strict) throw new Error('小组配置必须是数组');
      return [];
    }
    const seen = new Set();
    const out = [];
    groups.forEach(function (group) {
      if (!isPlainObject(group) || !Array.isArray(group.memberIds)) {
        if (strict) throw new Error('小组配置格式无效');
        return;
      }
      const id = typeof group.id === 'string' ? group.id.trim() : '';
      const name = typeof group.name === 'string' ? group.name.trim().replace(/\s+/g, ' ') : '';
      if (!id || id.length > 128 || !name || name.length > 80 || seen.has(id)) {
        if (strict) throw new Error('小组 ID 或名称无效，或小组 ID 重复');
        return;
      }
      const members = [];
      const memberSeen = new Set();
      group.memberIds.forEach(function (rawId) {
        const memberId = typeof rawId === 'string' ? rawId.trim() : '';
        if (!memberId || memberId.length > 256) {
          if (strict) throw new Error('小组成员 ID 无效');
          return;
        }
        if (memberSeen.has(memberId)) return;
        memberSeen.add(memberId);
        members.push(memberId);
      });
      seen.add(id);
      out.push({ id: id, name: name, memberIds: members });
    });
    return out;
  }

  function getGroups(orgId) {
    const key = String(orgId || '');
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return Promise.resolve([]);
    }
    return callArea('get', 'groupsByOrg').then(function (cfg) {
      return normalizeGroups(cfg.groupsByOrg && cfg.groupsByOrg[key], false);
    });
  }

  function setGroups(orgId, groups) {
    const key = String(orgId || '');
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return Promise.reject(new Error('未识别到有效组织，无法保存小组'));
    }
    let list;
    try {
      list = normalizeGroups(groups, true);
    } catch (e) {
      return Promise.reject(e);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const byOrg = clone(cfg.groupsByOrg);
        byOrg[key] = list;
        return rawSet({ groupsByOrg: byOrg }).then(function () {
          return clone(list);
        });
      });
    });
  }

	function validConfigId(value) {
		return typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 256 &&
			!/[\s\u0000-\u001f\u007f]/.test(value) && !['__proto__', 'constructor', 'prototype'].includes(value)
	}

	function validateGroupConfig(orgId, data) {
		if (!validConfigId(orgId) || !isPlainObject(data) || data.type !== 'yxwt-group-config' || data.version !== 1) {
			throw new Error('不是有效的小组配置文件，或文件版本不受支持')
		}
		if (data.orgId !== orgId) throw new Error('配置所属组织与当前组织不一致')
		const groups = normalizeGroups(data.groups, true)
		if (!groups.length) throw new Error('配置中没有小组')
		if (!Array.isArray(data.members)) throw new Error('配置缺少成员 ID 和姓名')
		const members = new Map()
		data.members.forEach(member => {
			if (!isPlainObject(member) || !validConfigId(member.id) || typeof member.name !== 'string' ||
				!member.name.trim() || member.name.trim().length > 80 || members.has(member.id)) {
				throw new Error('成员必须包含有效且不重复的 ID 和姓名，不能只提供姓名')
			}
			members.set(member.id, { id: member.id, name: member.name.trim() })
		})
		const names = new Set()
		const required = new Set()
		groups.forEach(group => {
			if (names.has(group.name)) throw new Error('配置中存在同名小组')
			names.add(group.name)
			group.memberIds.forEach(id => {
				if (!members.has(id)) throw new Error('小组成员缺少 ID 和姓名记录：' + id)
				required.add(id)
			})
		})
		if (required.size !== members.size) throw new Error('配置包含未归属任何小组的成员')
		return { type: 'yxwt-group-config', version: 1, orgId, groups, members: Array.from(members.values()) }
	}

	async function exportGroupConfig(orgId) {
		const cfg = await get()
		const groups = normalizeGroups(cfg.groupsByOrg[orgId], false)
		const book = cfg.contacts[orgId] || {}
		const ids = new Set(groups.flatMap(group => group.memberIds))
		const members = Array.from(ids, id => ({ id, name: (book[id] && book[id].name) || id }))
		return validateGroupConfig(orgId, { type: 'yxwt-group-config', version: 1, orgId, groups, members })
	}

	function importGroupConfig(orgId, data) {
		let config
		try {
			config = validateGroupConfig(orgId, data)
		} catch (error) {
			return Promise.reject(error)
		}
		return enqueue(async () => {
			const cfg = deepMerge(DEFAULTS, await rawGet())
			const groups = normalizeGroups(cfg.groupsByOrg[orgId], false)
			config.groups.forEach(group => {
				const index = groups.findIndex(existing => existing.id === group.id)
				if (index < 0) groups.push(group)
				else groups[index] = group
			})
			if (new Set(groups.map(group => group.name)).size !== groups.length) {
				throw new Error('存在同名但 ID 不同的小组，请先修改小组名称再导入')
			}
			const book = cfg.contacts[orgId] || {}
			config.members.forEach(member => {
				book[member.id] = { id: member.id, name: member.name, avatar: (book[member.id] && book[member.id].avatar) || '' }
			})
			cfg.groupsByOrg[orgId] = groups
			cfg.contacts[orgId] = book
			// 小组和通讯录同次写入，避免只导入小组却没有成员资料。
			await rawSet({ groupsByOrg: cfg.groupsByOrg, contacts: cfg.contacts })
			return { groups: clone(groups), contacts: clone(book) }
		})
	}

  function getContext(orgId) {
    const key = String(orgId || '');
    return callArea('get', key ? 'contextByOrg' : 'context').then(function (cfg) {
      if (key) {
        const hit = cfg.contextByOrg && cfg.contextByOrg[key];
        if (isPlainObject(hit) && hit.userId) {
          return clone(hit);
        }
        return null;
      }
      // 不知道当前组织时才退回「最后一次成功的身份」，调用方必须把它当降级数据处理
      const last = cfg.context;
      return isPlainObject(last) && last.userId ? clone(last) : null;
    });
  }

  function setContext(ctx) {
    if (!isPlainObject(ctx) || !ctx.userId) {
      return Promise.resolve(null);
    }
    const key = String(ctx.orgId || '');
    return enqueue(function () {
      return callArea('get', 'contextByOrg').then(function (raw) {
        const byOrg = isPlainObject(raw.contextByOrg) ? raw.contextByOrg : {};
        if (key) {
          byOrg[key] = clone(ctx);
        }
        return rawSet({ context: clone(ctx), contextByOrg: byOrg }).then(function () {
          return clone(ctx);
        });
      });
    });
  }

  function getContacts(orgId) {
    const key = String(orgId || '');
    if (!key) {
      return Promise.resolve({});
    }
    return callArea('get', 'contacts').then(function (cfg) {
      const book = cfg.contacts && cfg.contacts[key];
      return isPlainObject(book) ? book : {};
    });
  }

  // 把云效各接口返回的人员对象归一成 {id, name, avatar}；不合格的返回 null
  function pickUser(u) {
    if (!isPlainObject(u)) {
      return null;
    }
    if (u.isDeleted === true || u.isDisabled === true) {
      return null;
    }
    const id = String(u.identifier || u.id || '').trim();
    if (!id || id === '__proto__' || id === 'constructor' || id === 'prototype') {
      return null;
    }
    let name = '';
    for (let i = 0; i < NAME_KEYS.length; i++) {
      const v = u[NAME_KEYS[i]];
      if (typeof v === 'string' && v.trim()) {
        name = v.trim();
        break;
      }
    }
    const avatarRaw = u.avatar || u.avatarUrl || '';
    return {
      id: id,
      name: name,
      avatar: typeof avatarRaw === 'string' ? avatarRaw.trim() : ''
    };
  }

  function addContacts(orgId, users) {
    const key = String(orgId || '');
    const list = Array.isArray(users) ? users : (users ? [users] : []);
    if (!key) {
      return Promise.resolve({});
    }
    if (!list.length) {
      return getContacts(key);
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.contacts;
        const book = isPlainObject(all[key]) ? all[key] : {};
        let changed = false;

        list.forEach(function (u) {
          const picked = pickUser(u);
          if (!picked) {
            return;
          }
          const old = isPlainObject(book[picked.id]) ? book[picked.id] : null;
          // 已有的 name/avatar 只有在新值非空时才被覆盖
          const merged = {
            id: picked.id,
            name: picked.name || (old && old.name) || '',
            avatar: picked.avatar || (old && old.avatar) || ''
          };
          if (!old || old.name !== merged.name || old.avatar !== merged.avatar) {
            changed = true;
          }
          book[picked.id] = merged;
        });

        if (!changed) {
          return clone(book);
        }
        all[key] = book;
        return rawSet({ contacts: all }).then(function () {
          return clone(book);
        });
      });
    });
  }

  function removeContact(orgId, userId) {
    const key = String(orgId || '');
    const uid = String(userId || '');
    if (!key || !uid) {
      return Promise.resolve({});
    }
    return enqueue(function () {
      return rawGet().then(function (raw) {
        const cfg = deepMerge(DEFAULTS, raw);
        const all = cfg.contacts;
        const book = isPlainObject(all[key]) ? all[key] : {};
        if (!Object.prototype.hasOwnProperty.call(book, uid)) {
          return clone(book);
        }
        delete book[uid];
        all[key] = book;

        const payload = { contacts: all };
        // 顺手把团队视图里指向该人的选择清掉，免得留下查不到名字的悬空 id。
        // 只动 orgId 这一桶：在 B 组织删同事不该影响 A 组织已勾选的成员。
        const mig = migrateMembers(cfg);
        const byOrg = mig ? mig.membersByOrg : clone(cfg.membersByOrg);
        if (mig) {
          payload.prefs = mig.prefs;
        }
        const members = Array.isArray(byOrg[key]) ? byOrg[key] : [];
        const kept = members.filter(function (m) {
          return String(m) !== uid;
        });
        if (kept.length !== members.length || mig) {
          byOrg[key] = kept;
          payload.membersByOrg = byOrg;
        }
        return rawSet(payload).then(function () {
          return clone(book);
        });
      });
    });
  }

  // 多个云效标签共享本地存储，串行合并快照与断点，避免另一标签的进度被旧副本覆盖。
  function updateRanges(task) {
    return enqueue(function () {
      return typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request('yxwt-range-write', task) : task();
    });
  }

  function getRangeSnapshots() {
    return callArea('get', 'rangeSnapshots').then(function (raw) {
      return isPlainObject(raw.rangeSnapshots) ? raw.rangeSnapshots : {};
    });
  }

  function getRangeSnapshot(cacheKey) {
    const key = String(cacheKey || '');
    if (!key) return Promise.resolve(null);
    return getRangeSnapshots().then(function (all) {
      const hit = all[key];
      return isPlainObject(hit) ? hit : null;
    });
  }

  function setRangeSnapshot(cacheKey, snapshot, startedAt, resume) {
    const key = String(cacheKey || '');
    if (!key || !isPlainObject(snapshot)) return Promise.resolve(null);
    return updateRanges(function () {
      return rawGet().then(function (raw) {
        const all = raw.rangeSnapshots || {};
        if (startedAt && raw.rangeEditedAt > startedAt) throw new Error('工时已变更，请重新查询。');
        const progress = raw.rangeProgress || {};
        const expired = pruneProgress(progress);
        const pending = progress[key];
        if (pending && pending.paused && (!resume || pending.startedAt > startedAt)) {
          throw new Error('该查询已暂停，请点击继续查询。');
        }
        if (startedAt && all[key] && all[key].savedAt > startedAt) return all[key];
        const next = clone(snapshot);
        next.savedAt = typeof next.savedAt === 'number' ? next.savedAt : Date.now();
        all[key] = next;

        const keys = Object.keys(all).sort(function (a, b) {
          return (Number(all[b] && all[b].savedAt) || 0) - (Number(all[a] && all[a].savedAt) || 0);
        });
        keys.slice(12).forEach(function (oldKey) { delete all[oldKey]; });

        const payload = { rangeSnapshots: all };
        if (pending || expired) {
          delete progress[key];
          payload.rangeProgress = progress;
        }
        return rawSet(payload).then(function () { return next; });
      });
    });
  }

  const PROGRESS_TTL = 2 * 60 * 60 * 1000;

  function pruneProgress(progress) {
    const oldest = Date.now() - PROGRESS_TTL;
    let expired = false;
    for (const key of Object.keys(progress)) {
      if (!(progress[key] && progress[key].startedAt > oldest)) {
        delete progress[key];
        expired = true;
      }
    }
    return expired;
  }

  async function getRangeProgress() {
    const raw = await callArea('get', 'rangeProgress');
    const progress = raw.rangeProgress || {};
    pruneProgress(progress);
    return progress;
  }

  function saveRangeProgress(key, draft, resume) {
    return updateRanges(async function () {
      const all = await getRangeProgress();
      const { rangeEditedAt } = await callArea('get', 'rangeEditedAt');
      if (rangeEditedAt > draft.startedAt) throw new Error('工时已变更，请重新查询。');
      if (all[key] && (all[key].startedAt > draft.startedAt || (all[key].paused && !resume))) return;
      all[key] = draft;
      const keys = Object.keys(all).sort((a, b) => all[b].startedAt - all[a].startedAt);
      for (const old of keys.slice(4)) delete all[old];
      await rawSet({ rangeProgress: all });
    });
  }

  function discardRangeProgress(key, startedAt) {
    return updateRanges(async function () {
      const all = await getRangeProgress();
      if (!all[key] || all[key].startedAt !== startedAt) return;
      delete all[key];
      await rawSet({ rangeProgress: all });
    });
  }

  const PLAN_DATE_KEYS = ['planStart', 'planEnd'];

  function inSnapshotRange(ymd, snapshot) {
    if (!ymd) return false;
    if (snapshot.start && ymd < snapshot.start) return false;
    if (snapshot.end && ymd > snapshot.end) return false;
    return true;
  }

  /**
   * 写回云效成功后，把已知的新值（工时、计划日期）同步进所有命中该工作项的本地快照。
   * 不改 savedAt：它表示整段数据最后一次从云效完整拉取的时间，不能被一次局部写回冒充成全量刷新。
   *
   * 计划日期改了，工作项可能换了归属区间，只改字段值会让快照统计错：
   *   - 含这一行的快照：按该快照自己的归集口径重算 date，落到区间外就把这一行删掉；
   *   - 不含这一行、但新日期正落在它区间里的快照：缺的正是这一行，而这里补不回来
   *     （不知道那份快照的成员里有没有这个负责人），只能整份作废，下次访问时重新拉取。
   * 返回 {snapshots: 改动的快照数, rows: 命中的行数, dropped: 作废的快照数}
   */
  function patchRangeSnapshots(patches) {
    const has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    const byId = {};
    (Array.isArray(patches) ? patches : []).forEach(function (patch) {
      const id = String(patch && patch.id || '');
      if (!id) return;
      const next = byId[id] || (byId[id] = { id: id });
      if (has(patch, 'est')) next.est = Number(patch.est) || 0;
      if (has(patch, 'act')) next.act = Number(patch.act) || 0;
      PLAN_DATE_KEYS.forEach(function (k) {
        if (has(patch, k)) next[k] = patch[k] ? String(patch[k]) : null;
      });
    });
    if (!Object.keys(byId).length) return Promise.resolve({ snapshots: 0, rows: 0, dropped: 0 });

    return updateRanges(function () {
      return rawGet().then(function (raw) {
        const all = raw.rangeSnapshots || {};
        let snapshotCount = 0;
        let rowCount = 0;
        let dropped = 0;

        Object.keys(all).forEach(function (key) {
          const snapshot = all[key];
          if (!snapshot || !Array.isArray(snapshot.rows)) return;
          const basis = snapshot.dateBasis || 'planEnd';
          const hit = {};
          let hitCount = 0;
          snapshot.rows = snapshot.rows.filter(function (row) {
            const patch = byId[String(row && row.id || '')];
            if (!patch) return true;
            hit[patch.id] = true;
            hitCount++;
            if (has(patch, 'est')) row.est = patch.est;
            if (has(patch, 'act')) row.act = patch.act;
            PLAN_DATE_KEYS.forEach(function (k) {
              if (has(patch, k)) row[k] = patch[k];
            });
            // 实际完成口径（finishTime）的归属不看计划日期，改了也不挪
            if (!has(patch, basis)) return true;
            row.date = patch[basis];
            return inSnapshotRange(row.date, snapshot);
          });
          // 没有起止日期的快照判断不了新日期落不落在里面，维持原样
          const missesRow = !!(snapshot.start && snapshot.end) && Object.keys(byId).some(function (id) {
            return !hit[id] && has(byId[id], basis) && inSnapshotRange(byId[id][basis], snapshot);
          });
          if (missesRow) {
            delete all[key];
            dropped++;
            return;
          }
          if (hitCount) {
            snapshotCount++;
            rowCount += hitCount;
          }
        });

        // 已完成的分页可能带着写回前的旧值，作废断点，并阻止进行中的旧查询覆盖新值。
        const patch = { rangeProgress: {}, rangeEditedAt: Date.now() };
        if (snapshotCount || dropped) patch.rangeSnapshots = all;
        return rawSet(patch).then(function () {
          return { snapshots: snapshotCount, rows: rowCount, dropped: dropped };
        });
      });
    });
  }

  /**
   * 监听本地配置变化。cb(cfg, changes)，cfg 是合并后的完整配置。
   * 返回取消监听的函数。
   */
  function onChange(cb, onSnapshots) {
    const noop = function () {};
    if (typeof cb !== 'function') {
      return noop;
    }
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.onChanged) {
      return noop;
    }
    const handler = function (changes, areaName) {
      if (areaName !== 'local') {
        return;
      }
      if (changes.rangeSnapshots && onSnapshots) onSnapshots(changes.rangeSnapshots.newValue || {});
      // 本月定时同步、保存分页时无需为每个监听器重新读一遍所有区间。
      if (Object.keys(changes).every(key => key.startsWith(PANEL_PREFIX) ||
          ['rangeProgress', 'rangeEditedAt', 'rangeSnapshots'].includes(key))) return;
      get().then(function (cfg) {
        try {
          cb(cfg, changes);
        } catch (e) {
          console.warn('[YXWT.store] onChange 回调异常');
        }
      }, function () {
        console.warn('[YXWT.store] onChange 读取配置失败');
      });
    };
    chrome.storage.onChanged.addListener(handler);
    return function () {
      chrome.storage.onChanged.removeListener(handler);
    };
  }

  // 设置页「清除全部本地数据」用
  function clear() {
    return enqueue(function () {
      return callArea('clear').then(function () {
        return clone(DEFAULTS);
      });
    });
  }

  NS.store = {
    DEFAULTS: deepFreeze(clone(DEFAULTS)),
    get: get,
    getPrefs: getPrefs,
    set: set,
    setPrefs: setPrefs,
    setTaskScope: setTaskScope,
    getPanelState,
    setPanelState,
    getFieldMap: getFieldMap,
    setFieldMap: setFieldMap,
    getMembers: getMembers,
    setMembers: setMembers,
    getGroups: getGroups,
    setGroups: setGroups,
		validateGroupConfig,
		exportGroupConfig,
		importGroupConfig,
    getContext: getContext,
    setContext: setContext,
    getContacts: getContacts,
    addContacts: addContacts,
    removeContact: removeContact,
    getRangeSnapshot: getRangeSnapshot,
    getRangeSnapshots: getRangeSnapshots,
    getRangeProgress: getRangeProgress,
    saveRangeProgress: saveRangeProgress,
    discardRangeProgress: discardRangeProgress,
    setRangeSnapshot: setRangeSnapshot,
    patchRangeSnapshots: patchRangeSnapshots,
    onChange: onChange,
    clear: clear
  };
})();


  /* ================= src/api.js ================= */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  const PROJEX_BASE = '/projex/api';
  const ME_PATH = '/uiless/api/sdk/users/me';
  const WORKITEM_LIST_PATH = '/workitem/workitem/list';
  const CHARSET_KEY = '_input_charset';
  const NOT_LOGGED_IN = 'YXWT_NOT_LOGGED_IN';
  const MAX_PAGE_SIZE = 200;
  const DEFAULT_PAGE_SIZE = 200;
  const DEFAULT_MAX_PAGES = 20;
  const META_MAX_DEPTH = 12;
  const ORG_ID_RE = /[0-9a-f]{24}/i;

  /**
   * 工时写入端点（**已在真实云效上抓包实证**，不是猜的）。
   *
   * 关键认知：云效的工时**不走通用字段接口**。虽然「预计工时 / 实际工时」在
   * 工作项列表里以自定义字段的形式读得到，但写入有专门的端点，
   * body 里还要带记录人、是否含休息日这些工时特有的参数。
   * 之前按 `field/value` 的形状写，云效一律回 400。
   *
   * 实测抓到的预计工时请求（2026-08-22，云效前端自己发的）：
   *   POST /projex/api/workitem/workitem/time/estimate?_input_charset=utf-8
   *   {"workitemIdentifier":"...","spentTime":3,"type":null,"description":"",
   *    "recordUserIdentifier":"<当前用户id>","forCreate":false,"containsRestDay":false}
   *
   * 注意 spentTime 是**数字**不是字符串。
   */
  const HOUR_WRITERS = {
    est: {
      key: 'timeEstimate',
      method: 'POST',
      path: '/workitem/workitem/time/estimate',
      body: function (workitemId, hours, ctx) {
        return {
          workitemIdentifier: String(workitemId),
          spentTime: hours,
          type: null,
          description: '',
          recordUserIdentifier: String((ctx && ctx.userId) || ''),
          // 该工作项之前没有预计工时时是「新建」，有值时是「更新」。
          // 判断错了云效会回 400，所以调用方会用相反的值再试一次。
          // 恒为 false。三次抓包（详情页改、列表就地改、有值/无值）云效**从来没发过 true**。
        // 曾经对「原来没值」的情况自作主张发 true，结果它去创建「工时登记记录」了，
        // 而不是设置工作项的预计工时字段 —— 工时明细里多出几条记录，
        // 列表里的「预计工时」列却始终是空的。forCreate 应该是指
        // 「是否在工作项创建时一并设置」，编辑已有工作项一律 false。
        forCreate: false,
          containsRestDay: false
        };
      }
    },
    act: {
      key: 'timeRecord',
      method: 'POST',
      path: '/workitem/workitem/time',
      // ⚠️ 语义与预计工时完全不同：这是「登记一条工时记录」，值是**累加**的，不是赋值。
      // 实测抓包（2026-08-22，云效前端自己发的）：
      //   POST /projex/api/workitem/workitem/time?_input_charset=utf-8
      //   {"workitemIdentifier":"...","type":null,"actualTime":3,"description":"",
      //    "recordUserIdentifier":"<用户id>","gmtStart":"2026-08-22T11:27:41+08:00",
      //    "gmtEnd":"2026-08-22T11:27:41+08:00","containsRestDay":false}
      // 所以调用方传进来的是「目标总量」，这里写的是「目标 − 当前」的增量。
      accumulative: true,
      body: function (workitemId, deltaHours, ctx) {
        const at = (ctx && ctx.at) || isoWithOffset(new Date());
        return {
          workitemIdentifier: String(workitemId),
          type: null,
          actualTime: deltaHours,
          description: (ctx && ctx.description) || '',
          recordUserIdentifier: String((ctx && ctx.userId) || ''),
          gmtStart: at,
          gmtEnd: at,
          containsRestDay: false
        };
      }
    }
  };

  /**
   * 普通自定义字段的写入端点，目前只用来写「计划开始 / 计划完成时间」。
   *
   * **已抓包实证**（2026-09-15）：在云效列表页就地改日期，把它自己发出的请求**拦在浏览器里**
   * 录下来（没放行到服务端，刷新后原日期不变）：
   *   POST /projex/api/workitem/workitem/field/value/{workitemId}?_input_charset=utf-8
   *   Content-Type: application/x-www-form-urlencoded
   *   X-Csrf-Token: <页面的 window.csrfToken>     X-Requested-With: XMLHttpRequest
   *   fieldValueList=[{"fieldIdentifier":"80","value":"2026-09-18 00:00:00"}]   （整段 URL 编码）
   * 改计划开始时间只是 fieldIdentifier 换成对应字段 id。
   *
   * 和工时是两套东西：这里是**赋值**语义（不是追加记录），请求体是「表单里塞一个 JSON 字符串」，
   * 不是 JSON 请求体。当年按 JSON 往这个路径写工时回 400，工时本来也不走这里。
   */
  const FIELD_VALUE_PATH = '/workitem/workitem/field/value/';
  const DATE_VALUE_SUFFIX = ' 00:00:00';

  // 云效前端（aone-workitem-fe 的 axios 拦截器）给每个请求都带 X-Csrf-Token，值取 window.csrfToken，
  // 而这个变量是页面内联脚本赋的（公开 bundle 里只读不赋）。content script 在隔离环境里
  // 读不到页面的 window 变量，只能从 DOM 里的内联脚本文本抠。
  // 实测 field/value 不强制校验这个头（不带也写成功了），带上只是和云效自己的请求保持一致。
  const CSRF_RE = /\bcsrfToken["']?\s*[:=]\s*["']([^"'\s]{8,})["']/;

  /** 云效要的是带时区偏移的 ISO，比如 2026-08-22T11:27:41+08:00（不是 UTC 的 Z 结尾） */
  function isoWithOffset(d) {
    const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    const off = -d.getTimezoneOffset();
    const sign = off >= 0 ? '+' : '-';
    const oh = Math.floor(Math.abs(off) / 60);
    const om = Math.abs(off) % 60;
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) +
      'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()) +
      sign + p2(oh) + ':' + p2(om);
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function apiError(message, code, traceId) {
    const err = new Error(message || '云效接口调用失败');
    err.code = code === undefined ? null : code;
    err.traceId = traceId || null;
    return err;
  }

  function notLoggedInError(httpStatus, traceId) {
    return apiError(NOT_LOGGED_IN, httpStatus === undefined ? null : httpStatus, traceId);
  }

  function isNotLoggedIn(err) {
    return !!err && err.message === NOT_LOGGED_IN;
  }

  // 拼 projex 接口地址：补 /projex/api 前缀 + 追加 _input_charset=utf-8（path 里可能已经带 ?）
  function buildProjexUrl(path) {
    let p = String(path || '');
    const hashAt = p.indexOf('#');
    let hash = '';
    if (hashAt >= 0) {
      hash = p.slice(hashAt);
      p = p.slice(0, hashAt);
    }
    if (p.charAt(0) !== '/') {
      p = '/' + p;
    }
    if (p.indexOf(PROJEX_BASE + '/') !== 0 && p !== PROJEX_BASE) {
      p = PROJEX_BASE + p;
    }
    if (!new RegExp('[?&]' + CHARSET_KEY + '=').test(p)) {
      p += (p.indexOf('?') >= 0 ? '&' : '?') + CHARSET_KEY + '=utf-8';
    }
    return p + hash;
  }

  // 云效有 HTTP 200 但 body 是 Spring 错误对象的坑，两种形状都要当失败处理
  function detectHttpShapedError(json) {
    const candidates = [json, json && json.result];
    for (let i = 0; i < candidates.length; i++) {
      const o = candidates[i];
      if (!o || typeof o !== 'object' || Array.isArray(o)) {
        continue;
      }
      const st = o.status;
      if (typeof st !== 'number' || st < 400) {
        continue;
      }
      // 工作项的 status 是对象，这里只认「数字 status + Spring 错误特征字段」
      const looksLikeSpring =
        hasOwn(o, 'error') || hasOwn(o, 'message') || hasOwn(o, 'path') ||
        hasOwn(o, 'timestamp') || hasOwn(o, 'exception');
      if (!looksLikeSpring) {
        continue;
      }
      const msg = (typeof o.error === 'string' && o.error) ||
        (typeof o.message === 'string' && o.message) || '';
      return { status: st, message: msg ? ('云效接口 ' + st + '：' + msg) : ('云效接口 ' + st) };
    }
    return null;
  }

  async function req(path, options) {
    const opts = options || {};
    const base = opts.base || 'projex';
    const method = (opts.method || 'GET').toUpperCase();
    let url = base === 'raw' ? String(path) : buildProjexUrl(path);

    const headers = Object.assign({ Accept: 'application/json, text/plain, */*' }, opts.headers || {});
    const init = { method: method, credentials: 'include', headers: headers };
    if (typeof document === 'undefined') {
      // worker 无法使用云效页面的相对地址；只放行身份和工作项列表两个固定的读取请求。
      if (!(method === 'GET' && url === ME_PATH) &&
          !(method === 'POST' && url === buildProjexUrl(WORKITEM_LIST_PATH))) {
        throw apiError('后台仅允许读取身份和工作项列表', 'YXWT_READ_ONLY', null);
      }
      url = 'https://devops.aliyun.com' + url;
      init.redirect = 'error';
      init.cache = 'no-store';
    }
    if (opts.signal) {
      init.signal = opts.signal;
    }
    if (opts.body !== undefined && opts.body !== null && method !== 'GET' && method !== 'HEAD') {
      if (typeof opts.body === 'string') {
        init.body = opts.body;
      } else {
        init.body = JSON.stringify(opts.body);
      }
      if (!headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }
    }

    let res;
    try {
      res = await fetch(url, init);
    } catch (e) {
      if (e && e.name === 'AbortError') {
        throw e;
      }
      throw apiError('网络请求失败：' + ((e && e.message) || '未知错误'), 'YXWT_NETWORK', null);
    }

    if (res.status === 401 || res.status === 403) {
      throw notLoggedInError(res.status, res.headers.get('x-trace-id'));
    }
    // 被重定向到登录页时同样按未登录处理
    if (res.redirected && /\/(login|signin|passport)/i.test(res.url || '')) {
      throw notLoggedInError(res.status, null);
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    let text;
    try {
      text = await res.text();
    } catch (e) {
      throw apiError('读取云效响应失败：' + ((e && e.message) || '未知错误'), res.status, null);
    }

    const trimmed = text.replace(/^\uFEFF/, '').trim();
    if (contentType.indexOf('text/html') >= 0 || trimmed.charAt(0) === '<') {
      throw notLoggedInError(res.status, null);
    }
    if (!trimmed) {
      if (!res.ok) {
        throw apiError('云效接口 HTTP ' + res.status, res.status, null);
      }
      throw apiError('云效接口返回空响应', res.status, null);
    }

    let json;
    try {
      json = JSON.parse(trimmed);
    } catch (e) {
      throw apiError('云效接口返回了无法解析的内容', res.status, null);
    }

    const traceId = (json && json.traceId) || res.headers.get('x-trace-id') || null;

    const shaped = detectHttpShapedError(json);
    if (shaped) {
      throw apiError(shaped.message, shaped.status, traceId);
    }

    const code = json && json.code;
    if (code !== undefined && code !== null && Number(code) !== 200) {
      const msg = (json && (json.errorMsg || json.msg)) || ('云效接口 ' + code);
      throw apiError(msg, code, traceId);
    }
    if (json && json.success === false) {
      const msg = (json.errorMsg || json.msg) || '云效接口返回失败';
      throw apiError(msg, code === undefined ? res.status : code, traceId);
    }
    if (!res.ok) {
      const msg = (json && (json.errorMsg || json.msg)) || ('云效接口 HTTP ' + res.status);
      throw apiError(msg, res.status, traceId);
    }

    return json;
  }

  // 从任意字符串里抠 organitionId（阿里把 organization 拼错了，两种拼写都兼容）
  function orgIdFromUrl(str) {
    if (!str || typeof str !== 'string') {
      return null;
    }
    const m = str.match(/[?&]organi(?:ti|zati)onId=([0-9a-zA-Z]+)/);
    if (m && m[1]) {
      return m[1];
    }
    const m2 = str.match(/\/organization\/([0-9a-f]{24})(?:[/?#]|$)/i);
    return m2 ? m2[1] : null;
  }

  function orgIdFromDom() {
    if (typeof document === 'undefined') {
      return null;
    }
    const fromLocation = orgIdFromUrl(location.href);
    if (fromLocation) {
      return fromLocation;
    }
    let nodes = [];
    try {
      nodes = document.querySelectorAll('a[href*="organization/"], [data-organization-id], [href*="organitionId"]');
    } catch (e) {
      nodes = [];
    }
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      const dataId = el.getAttribute && el.getAttribute('data-organization-id');
      if (dataId && ORG_ID_RE.test(dataId)) {
        return dataId;
      }
      const href = (el.getAttribute && el.getAttribute('href')) || '';
      const hit = orgIdFromUrl(href);
      if (hit) {
        return hit;
      }
    }
    return null;
  }

  // 注：这里曾经有一级 uiless-devops.aliyun.com/api/sdk/preferences/lastWorkspace 的跨域兜底。
  // 它不在 manifest 的 host_permissions 里，也和 PRIVACY.md / README「只发往 devops.aliyun.com」
  // 的承诺冲突（请求即便被 CORS 拦掉也已经带着 Cookie 离开浏览器），所以整级删掉。
  // orgId 现在只靠同源的三级兜底：sdkConfigs.appUrl → 深搜 sdkConfigs → 扫 DOM。

  function deepFindOrgId(node, depth, seen) {
    if (!node || depth > 4) {
      return null;
    }
    if (typeof node === 'string') {
      return orgIdFromUrl(node);
    }
    if (typeof node !== 'object' || seen.has(node)) {
      return null;
    }
    seen.add(node);
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = node[k];
      if (typeof v === 'string' && /^organi(ti|zati)onId$/i.test(k) && v) {
        return v;
      }
      const hit = deepFindOrgId(v, depth + 1, seen);
      if (hit) {
        return hit;
      }
    }
    return null;
  }

  async function me() {
    const json = await req(ME_PATH, { base: 'raw' });
    const result = (json && json.result) || {};
    const user = result.user || {};
    const userId = user.id || user.identifier || null;
    if (!userId) {
      throw apiError(NOT_LOGGED_IN, json && json.code, json && json.traceId);
    }

    let orgId = orgIdFromUrl((result.sdkConfigs && result.sdkConfigs.appUrl) || '');
    if (!orgId) {
      orgId = deepFindOrgId(result.sdkConfigs, 0, new WeakSet());
    }
    if (!orgId) {
      orgId = orgIdFromDom();
    }

    return {
      userId: String(userId),
      name: user.name || user.realName || user.displayName || user.nickName || '',
      avatar: user.avatarUrl || user.avatar || '',
      email: user.email || '',
      orgId: orgId || null
    };
  }

  async function getUser(userId) {
    const json = await req('/common/user/' + encodeURIComponent(userId));
    const r = (json && json.result) || {};
    return {
      id: String(r.identifier || userId),
      name: r.displayName || r.realName || r.nickName || '',
      avatar: r.avatar || ''
    };
  }

  async function getOrg(orgId) {
    const json = await req('/common/organization/' + encodeURIComponent(orgId));
    const r = (json && json.result) || {};
    return {
      id: String(r.identifier || orgId),
      name: r.name || '',
      logo: r.logo || ''
    };
  }

  async function getView(viewId) {
    const json = await req('/workitem/view/' + encodeURIComponent(viewId));
    return (json && json.result) || null;
  }

  // 云效实体 id 都是 24 位 hex；内置视图（我负责的 / 近期我参与 / 待我验证…）返回的
  // spaceIdentifier 是字面量 'system'，直接拿去查 workitem/list 会恒返回 0 条。
  const REAL_ID_RE = /^[0-9a-f]{24}$/i;

  /**
   * 把 getView 的结果收敛成能直接用来查询的 {spaceType, spaceIdentifier, scope}。
   * 非法 spaceIdentifier（'system' 等）一律回落到 meUserId，避免恒 0 条。
   * 见 docs/API-VERIFY.md「修正一（必现 bug）」。
   */
  /**
   * 视图的 filter 是 JSON 字符串（二维数组），转成 workitem/list 要的 conditionGroups。
   *
   * 这段逻辑很容易写错而且**错了不报错、只是静默返回 0 条**，所以只留这一份实现，
   * panel 和 summarybar 都调它（曾经各写过一份，行为还不一致）。三个必须踩准的点：
   *   1. value 是空数组的条件表示「未启用」，必须整条丢掉，否则查不出东西；
   *   2. value 的元素形如 {label, value}，必须 unwrap 成裸值——实测传对象进去返回 0 条；
   *   3. className / format 藏在 c.field 里，不在 c 上。
   */
  function viewFilterToGroups(filter) {
    let raw = filter;
    if (typeof raw === 'string') {
      if (!raw.trim()) return [[]];
      try { raw = JSON.parse(raw); } catch (e) { return [[]]; }
    }
    if (!Array.isArray(raw) || !raw.length) return [[]];

    const groups = Array.isArray(raw[0]) ? raw : [raw];
    const out = [];
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!Array.isArray(g)) continue;
      const conds = [];
      for (let j = 0; j < g.length; j++) {
        const c = viewConditionToCond(g[j]);
        if (c) conds.push(c);
      }
      if (conds.length) out.push(conds);
    }
    return out.length ? out : [[]];
  }

  function viewPickValue(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'object') {
      // 嵌套对象直接塞进去会静默查不到东西，所以只接受标量的 value / identifier
      if (v.value !== null && v.value !== undefined && typeof v.value !== 'object') return String(v.value);
      if (v.identifier !== null && v.identifier !== undefined && typeof v.identifier !== 'object') {
        return String(v.identifier);
      }
      return null;
    }
    return String(v);
  }

  function viewConditionToCond(c) {
    if (!c || typeof c !== 'object') return null;
    const field = c.field && typeof c.field === 'object' ? c.field : null;
    const fid = c.fieldIdentifier || (field ? field.identifier : '');
    if (!fid) return null;

    const rawValues = Array.isArray(c.value)
      ? c.value
      : (c.value === null || c.value === undefined || c.value === '' ? [] : [c.value]);
    const values = [];
    for (let i = 0; i < rawValues.length; i++) {
      const v = viewPickValue(rawValues[i]);
      if (v !== null && v !== '') values.push(v);
    }
    if (!values.length) return null;   // 未启用的条件

    const cond = {
      fieldIdentifier: String(fid),
      operator: c.operator || 'CONTAINS',
      value: values,
      toValue: viewPickValue(c.toValue)
    };
    const className = (field && field.className) || c.className;
    const format = (field && field.format) || c.format;
    if (className) cond.className = String(className);
    if (format) cond.format = String(format);
    return cond;
  }

  function normalizeViewSpace(view, meUserId) {
    const v = view || {};
    const out = {
      spaceType: v.spaceType ? String(v.spaceType) : 'User',
      spaceIdentifier: '',
      scope: undefined
    };
    const raw = v.spaceIdentifier === null || v.spaceIdentifier === undefined ? '' : String(v.spaceIdentifier);
    out.spaceIdentifier = REAL_ID_RE.test(raw) ? raw : String(meUserId || '');
    if (out.spaceType === 'User') {
      out.scope = v.scope ? String(v.scope) : 'personal';
    }
    return out;
  }

  function toPositiveInt(v, fallback, max) {
    const n = parseInt(v, 10);
    if (!isFinite(n) || n <= 0) {
      return fallback;
    }
    return max && n > max ? max : n;
  }

  async function listWorkitems(opts) {
    const o = opts || {};
    const spaceType = o.spaceType || 'User';
    const pageSize = toPositiveInt(o.pageSize, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    const maxPages = toPositiveInt(o.maxPages, DEFAULT_MAX_PAGES);
    const onProgress = typeof o.onProgress === 'function' ? o.onProgress : null;

    // 外部传对象，这里统一 stringify；空条件也必须是 {"conditionGroups":[[]]}
    const groups = Array.isArray(o.conditionGroups) && o.conditionGroups.length ? o.conditionGroups : [[]];
    const conditions = JSON.stringify({ conditionGroups: groups });
    const orderBy = o.orderBy ? JSON.stringify(o.orderBy) : null;
    // 「按状态分组 / 按类别分组」那排标签选中哪一项，云效是靠这个独立参数发的，
    // 不在 conditions 里。不带它就等于统计整个视图（页面显示 25 条、插件显示 3307 条）。
    // 参数结构示例，状态 ID 由当前视图动态取得。
    //   {"fieldIdentifier":"status","className":"status","format":"list",
    //    "value":["<statusId>"],"operator":"EQUALS"}     ← value 是 identifier 不是名字
    const groupCondition = o.groupCondition ? JSON.stringify(o.groupCondition) : null;

    const items = [];
    let total = 0;
    let truncated = false;
    let page = toPositiveInt(o.startPage, 1, maxPages);
    const offset = (page - 1) * pageSize;

    for (; page <= maxPages; page++) {
      if (o.signal) o.signal.throwIfAborted();
      const body = {
        spaceType: spaceType,
        spaceIdentifier: String(o.spaceIdentifier == null ? '' : o.spaceIdentifier),
        category: o.category || '',
        toPage: page,
        pageSize: pageSize,
        searchType: o.searchType || 'LIST',
        conditions: conditions
      };
      if (spaceType === 'User') {
        body.scope = o.scope || 'personal';
      } else if (o.scope) {
        body.scope = o.scope;
      }
      if (orderBy) {
        body.orderBy = orderBy;
      }
      if (groupCondition) {
        body.groupCondition = groupCondition;
      }

      const json = await req(WORKITEM_LIST_PATH, {
        method: 'POST',
        body: body,
        signal: o.signal
      });

      const arr = Array.isArray(json.result) ? json.result : json.result && json.result.data;
      if (!Array.isArray(arr)) throw new Error('云效返回的工作项列表格式异常，请重试。');
      const reported = Number(json.totalCount != null ? json.totalCount
        : (json.result && json.result.totalCount != null ? json.result.totalCount : NaN));
      for (let i = 0; i < arr.length; i++) {
        items.push(arr[i]);
      }
      const loaded = offset + items.length;
      const knownTotal = Number.isFinite(reported) && reported >= 0;
      total = knownTotal ? reported : loaded;
      if (arr.length < pageSize && loaded < total) {
        throw new Error('云效返回的工作项数量不足，请重试。');
      }

      if (onProgress) {
        try {
          onProgress(loaded, knownTotal ? total : null, arr, page);
        } catch (e) {
          // 进度回调不该影响拉取
        }
      }

      if (arr.length < pageSize || (knownTotal && loaded >= total)) {
        break;
      }
    }

    if (page > maxPages) truncated = true;
    return { items: items, total: total, truncated: truncated };
  }

  // 递归收集所有同时具备 identifier 和 (displayName||name) 的对象
  function collectFieldMeta(node, out, seen, keys, depth) {
    if (!node || typeof node !== 'object' || depth > META_MAX_DEPTH || seen.has(node)) {
      return;
    }
    seen.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        collectFieldMeta(node[i], out, seen, keys, depth + 1);
      }
      return;
    }

    const id = node.identifier != null ? String(node.identifier) : '';
    const name = (typeof node.displayName === 'string' && node.displayName) ||
      (typeof node.name === 'string' && node.name) || '';
    if (id && name) {
      const key = id + '\u0000' + name;
      if (!keys.has(key)) {
        keys.add(key);
        out.push({
          id: id,
          name: name,
          className: node.className || node.fieldClassName || '',
          format: node.format || node.fieldFormat || '',
          type: node.type || node.fieldType || ''
        });
      }
    }

    const props = Object.keys(node);
    for (let i = 0; i < props.length; i++) {
      collectFieldMeta(node[props[i]], out, seen, keys, depth + 1);
    }
  }

  /**
   * 取「按 X 分组」那排标签。返回 [{identifier, name, count}]。
   * 形状照抄云效自己的请求（首轮抓包记录见 docs/API-RESEARCH.md）：
   *   POST /projex/api/workitem/workitem/group/list
   *   {spaceType, spaceIdentifier, category:'Workitem', conditions, size:200,
   *    groupFieldInfo:'{"identifier":"status","className":"status"}', scope}
   */
  async function listGroups(opts) {
    const o = opts || {};
    if (!o.groupField || !o.groupField.identifier) return [];
    const groups = Array.isArray(o.conditionGroups) && o.conditionGroups.length ? o.conditionGroups : [[]];
    const body = {
      spaceType: o.spaceType || 'User',
      spaceIdentifier: String(o.spaceIdentifier == null ? '' : o.spaceIdentifier),
      category: o.category || 'Workitem',
      conditions: JSON.stringify({ conditionGroups: groups }),
      size: 200,
      groupFieldInfo: JSON.stringify({
        identifier: String(o.groupField.identifier),
        className: String(o.groupField.className || o.groupField.identifier)
      })
    };
    if ((o.spaceType || 'User') === 'User') body.scope = o.scope || 'personal';

    const json = await req('/workitem/workitem/group/list', {
      method: 'POST', body: body, signal: o.signal
    });
    const arr = Array.isArray(json.result) ? json.result
      : (json.result && Array.isArray(json.result.data) ? json.result.data : []);
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const g = arr[i] || {};
      // 云效在不同分组维度下键名不完全一致，几种都兜住
      const id = g.identifier != null ? g.identifier
        : (g.value != null ? g.value : (g.id != null ? g.id : null));
      const name = g.displayName || g.name || g.label || (id == null ? '' : String(id));
      if (id == null || id === '') continue;
      out.push({
        identifier: String(id),
        name: String(name),
        count: Number(g.count != null ? g.count : (g.total != null ? g.total : 0)) || 0
      });
    }
    return out;
  }

  /**
   * 按 identifier 重读单个工作项。
   *
   * 这是**云效自己**写完工时后用来刷新那一行的方式（抓包实证：time/estimate 前面
   * 紧跟着就是这个请求）。用它做写后复核，读到的就是列表和刷新页面后看到的同一份数据，
   * 比读 field/value 可靠——工时写进的是工时子系统，自定义字段只是那边同步过来的副本。
   */
  async function getWorkitemById(workitemId, opts) {
    const o = opts || {};
    const json = await req('/workitem/workitem/list', {
      method: 'POST',
      body: {
        toPage: 1,
        pageSize: 1,
        searchType: 'LIST',
        conditions: JSON.stringify({
          conditionGroups: [[{
            fieldIdentifier: 'identifier',
            operator: 'CONTAINS',
            value: [String(workitemId)],
            toValue: null,
            className: 'string',
            format: 'input'
          }]]
        })
      },
      signal: o.signal
    });
    const arr = Array.isArray(json.result) ? json.result
      : (json.result && Array.isArray(json.result.data) ? json.result.data : []);
    return arr[0] || null;
  }

  /** 从工作项对象里取某个自定义字段的值（没值的字段在 customFields 里整条缺失） */
  function customFieldValue(item, fieldId) {
    if (!item || !fieldId) return null;
    const list = Array.isArray(item.customFields) ? item.customFields : [];
    for (let i = 0; i < list.length; i++) {
      const cf = list[i];
      if (cf && String(cf.fieldIdentifier) === String(fieldId)) {
        return cf.value === undefined ? null : cf.value;
      }
    }
    return null;
  }

  async function getFieldMeta(workitemId) {
    const json = await req('/workitem/workitem/field/' + encodeURIComponent(workitemId));
    const out = [];
    collectFieldMeta(json && json.result, out, new WeakSet(), new Set(), 0);
    return out;
  }

  async function getFieldValues(workitemId) {
    const json = await req('/workitem/workitem/field/value/' + encodeURIComponent(workitemId));
    return (json && json.result) !== undefined ? json.result : null;
  }

  // 字段值容器形状不稳定（数组 / customFields / 直接映射），逐种试
  function pickFieldValue(result, fieldId) {
    const target = String(fieldId);
    const lists = [];
    if (Array.isArray(result)) {
      lists.push(result);
    } else if (result && typeof result === 'object') {
      ['customFields', 'fieldValues', 'values', 'fields', 'result'].forEach(function (k) {
        if (Array.isArray(result[k])) {
          lists.push(result[k]);
        }
      });
    }

    for (let i = 0; i < lists.length; i++) {
      const list = lists[i];
      for (let j = 0; j < list.length; j++) {
        const it = list[j];
        if (!it || typeof it !== 'object') {
          continue;
        }
        const id = it.fieldIdentifier != null ? it.fieldIdentifier
          : (it.identifier != null ? it.identifier : it.fieldId);
        if (id == null || String(id) !== target) {
          continue;
        }
        if (it.value !== undefined && it.value !== null) {
          return it.value;
        }
        if (it.fieldValue !== undefined && it.fieldValue !== null) {
          return it.fieldValue;
        }
        if (it.objectValue !== undefined) {
          return it.objectValue;
        }
        return null;
      }
    }

    if (result && typeof result === 'object' && !Array.isArray(result) && hasOwn(result, target)) {
      const v = result[target];
      if (v === null || typeof v !== 'object') {
        return v;
      }
      if (hasOwn(v, 'value')) {
        return v.value;
      }
    }
    return null;
  }

  function normValue(v) {
    if (v === undefined || v === null) {
      return '';
    }
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch (e) {
        return String(v);
      }
    }
    return String(v).trim();
  }

  // '2' 和 '2.0' 要算相等，所以两边都是数字时按数值比
  function sameValue(a, b) {
    const sa = normValue(a);
    const sb = normValue(b);
    if (sa === sb) {
      return true;
    }
    if (sa !== '' && sb !== '') {
      const na = Number(sa);
      const nb = Number(sb);
      if (isFinite(na) && isFinite(nb)) {
        return na === nb;
      }
    }
    return false;
  }

  /**
   * 写工时。which = 'est'（预计工时）或 'act'（实际工时）。
   *
   * 流程（每一步都不能省，写错的是用户线上工作项）：
   *   1. dryRun（默认）→ 只读当前值返回「旧值 → 新值」，一个写请求都不发
   *   2. 读当前值
   *   3. 值没变就跳过，不写（也避免在云效操作日志里留无意义记录）
   *   4. 写。forCreate 判断错云效会回 400，所以失败时用相反的值再试一次
   *   5. 写完再读回来复核，不一致就报失败
   *
   * @param workitemId 工作项 identifier
   * @param which      'est' | 'act'
   * @param hours      数字（云效要的是数字，不是字符串）
   * @param options    {dryRun, fieldId, userId}
   *                   fieldId 只用于「读当前值」——读是按自定义字段读的，写不是
   */
  async function saveWorkHours(workitemId, which, hours, options) {
    const opts = options || {};
    const dryRun = opts.dryRun !== false;
    const writer = HOUR_WRITERS[which];
    const fieldId = opts.fieldId;

    if (!writer) {
      return { ok: false, error: '不支持的工时类型：' + which };
    }

    // 读当前值走「按 identifier 重读工作项」——和列表、和刷新页面后看到的是同一份数据。
    // 早期用 field/value 读，那是自定义字段的副本，可能和工时子系统不同步，
    // 会出现「复核通过、刷新后工时没了」的假成功。
    const readCurrent = async function () {
      if (!fieldId) return null;
      const item = await getWorkitemById(workitemId, { signal: opts.signal });
      return customFieldValue(item, fieldId);
    };

    const target = Number(hours);
    if (!isFinite(target) || target < 0) {
      return { ok: false, error: '工时必须是不小于 0 的数字' };
    }

    if (dryRun) {
      let from = null;
      try {
        from = await readCurrent();
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        from = null;
      }
      return {
        ok: true, dryRun: true,
        would: { workitemId: workitemId, which: which, from: from, to: target }
      };
    }

    const before = await readCurrent();
    if (sameValue(before, target)) {
      return { ok: true, skipped: 'unchanged', from: before, to: target };
    }

    let userId = opts.userId;
    if (!userId) {
      try {
        userId = (await me()).userId;
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        userId = '';
      }
    }

    const current = Number(before) || 0;

    // 实际工时在云效里是「登记记录之和」，接口是**追加一条记录**而不是赋值。
    // 所以这里写的是增量；而且没有「负的登记」，减少只能去云效删记录。
    let payloadValue = target;
    let delta = null;
    if (writer.accumulative) {
      delta = Math.round((target - current) * 10) / 10;
      if (delta < 0) {
        return {
          ok: false,
          error: '实际工时在云效里是「工时登记」的累加值，只能增加不能改小（当前 ' + current +
            'h，想改成 ' + target + 'h）。要调小请到该工作项的「工时」页删掉对应的登记记录。',
          from: before, to: target, needsManual: true
        };
      }
      payloadValue = delta;
    }

    const attemptErrors = [];
    let wrote = false;
    // ⚠️ 只发一次，**绝不重试**。
    // 云效的工时（预计和实际都是）本质是「一条条记录」，右边显示的数字是这些记录的和。
    // 重试一次就多一条记录、总量翻倍。实测就出过这个事故：
    // 复核误判失败 → 用户重试 → 同一个工作项上多了 3 条「1 小时」的预计工时。
    // forCreate 的判断依据：之前没值 = 新建一条，已有值 = 更新已有的那条。
    for (const forCreate of [false]) {
      const body = writer.body(workitemId, payloadValue, {
        userId: userId, forCreate: forCreate, description: opts.description
      });
      try {
        await req(writer.path, { method: writer.method, body: body });
        wrote = true;
        break;
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        attemptErrors.push(writer.key +
          (forCreate === null ? '' : '(forCreate=' + forCreate + ')') + ' → ' +
          ((e && e.message) || '写入失败') +
          (e && e.code !== undefined && e.code !== null ? '（code ' + e.code + '）' : '') +
          (e && e.traceId ? ' traceId=' + e.traceId : ''));
      }
    }

    if (!wrote) {
      return {
        ok: false,
        error: attemptErrors[attemptErrors.length - 1] || '写入失败',
        attempts: attemptErrors,
        from: before, to: target
      };
    }

    // 云效的工时汇总字段是异步算出来的，写完立刻回读经常还是旧值。
    // 所以要等一等、多读几次；**而且即使最后仍对不上也不能报失败**——
    // POST 已经 200 了，报失败会诱导用户重试，而重试会再加一条工时记录。
    let after = null;
    let verified = false;
    let verifyError = null;
    const waits = [300, 700, 1500, 2500];
    for (let i = 0; i < waits.length; i++) {
      try {
        after = await readCurrent();
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        verifyError = (e && e.message) || '未知错误';
        break;
      }
      if (!fieldId || sameValue(after, target)) { verified = true; break; }
      if (i < waits.length - 1) await sleep(waits[i]);
    }

    if (!verified) {
      return {
        ok: true,
        unverified: true,
        error: verifyError
          ? '已提交，但复核时读不到最新值（' + verifyError + '）'
          : '已提交，但云效的工时汇总还没刷新出来（读到 ' + after + '）',
        hint: '云效的工时汇总是异步算的，通常几秒后才更新。请刷新页面确认，**不要重复提交**——每提交一次就会多一条工时记录。',
        from: before, to: target, delta: delta, endpoint: writer.key
      };
    }
    return { ok: true, from: before, to: target, delta: delta, endpoint: writer.key };
  }

  /** 读不到就返回空串，调用方就不带这个头（实测不带也能写） */
  function pageCsrfToken() {
    if (typeof document === 'undefined' || !document || typeof document.querySelectorAll !== 'function') return '';
    let scripts = [];
    try {
      scripts = document.querySelectorAll('script:not([src])');
    } catch (e) {
      return '';
    }
    for (let i = 0; i < scripts.length; i++) {
      const m = CSRF_RE.exec((scripts[i] && scripts[i].textContent) || '');
      if (m) return m[1];
    }
    return '';
  }

  /** 日期字段值 → 'YYYY-MM-DD'；云效存的是 '2026-09-16 00:00:00'，比较只看日期部分 */
  function ymdOf(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(normValue(v));
    return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
  }

  function isRealYMD(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return false;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
  }

  /**
   * 写日期型自定义字段（计划开始 / 计划完成时间）。赋值语义，和工时的「记录累加」无关。
   *
   * 和 saveWorkHours 同一套保守流程：
   *   1. dryRun（默认）→ 只读当前值返回「旧值 → 新值」，一个写请求都不发
   *   2. 写前读当前值，日期没变就跳过
   *   3. 只发一次写请求
   *   4. 写后按 identifier 重读工作项复核。和工时相反，**读到的仍是旧值就报失败**：
   *      赋值重试不会叠加，报失败最多让用户再点一次；报成功却会让界面和快照记住一个没落库的日期。
   *
   * 不支持清空日期：清空时云效发什么没抓到，不猜。
   *
   * @param workitemId 工作项 identifier
   * @param fieldId    日期字段 id（运行时探测，本组织是 79 / 80）
   * @param ymd        'YYYY-MM-DD'
   * @param options    {dryRun}
   */
  async function saveDateField(workitemId, fieldId, ymd, options) {
    const opts = options || {};
    const dryRun = opts.dryRun !== false;
    const target = String(ymd || '').trim();

    if (!fieldId) {
      return { ok: false, error: '没有识别到这个日期字段，无法写入' };
    }
    if (!isRealYMD(target)) {
      return { ok: false, error: '日期必须是 YYYY-MM-DD（收到 ' + (ymd === undefined ? '空' : ymd) + '）' };
    }

    const readItem = function () {
      return getWorkitemById(workitemId, { signal: opts.signal });
    };

    if (dryRun) {
      let from = null;
      try {
        from = customFieldValue(await readItem(), fieldId);
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        from = null;
      }
      return {
        ok: true, dryRun: true,
        would: { workitemId: workitemId, fieldId: fieldId, from: from, to: target }
      };
    }

    const item = await readItem();
    if (!item) {
      return { ok: false, error: '按 identifier 没重读到这个工作项（可能已删除或没有权限），没有写入' };
    }
    const before = customFieldValue(item, fieldId);
    if (ymdOf(before) === target) {
      return { ok: true, skipped: 'unchanged', from: before, to: target };
    }

    const body = 'fieldValueList=' + encodeURIComponent(JSON.stringify([
      { fieldIdentifier: String(fieldId), value: target + DATE_VALUE_SUFFIX }
    ]));
    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-Requested-With': 'XMLHttpRequest'
    };
    const token = pageCsrfToken();
    if (token) headers['X-Csrf-Token'] = token;

    try {
      await req(FIELD_VALUE_PATH + encodeURIComponent(workitemId), {
        method: 'POST', body: body, headers: headers
      });
    } catch (e) {
      if (isNotLoggedIn(e)) throw e;
      const detail = 'fieldValue → ' + ((e && e.message) || '写入失败') +
        (e && e.code !== undefined && e.code !== null ? '（code ' + e.code + '）' : '') +
        (e && e.traceId ? ' traceId=' + e.traceId : '');
      return { ok: false, error: detail, attempts: [detail], from: before, to: target };
    }

    let after = null;
    let verifyError = null;
    const waits = [300, 700, 1500];
    for (let i = 0; i < waits.length; i++) {
      try {
        after = customFieldValue(await readItem(), fieldId);
      } catch (e) {
        if (isNotLoggedIn(e)) throw e;
        verifyError = (e && e.message) || '未知错误';
        break;
      }
      if (ymdOf(after) === target) {
        return { ok: true, from: before, to: target, endpoint: 'fieldValue' };
      }
      if (i < waits.length - 1) await sleep(waits[i]);
    }

    if (verifyError) {
      // 写请求已经 200，只是复核读失败：没有证据说它没写进去，按成功处理并提示刷新确认
      return {
        ok: true, unverified: true,
        error: '已提交，但复核时读不到最新值（' + verifyError + '）',
        hint: '请刷新页面确认。日期是赋值，确实没写进去的话再提交一次也不会叠加。',
        from: before, to: target, endpoint: 'fieldValue'
      };
    }
    return {
      ok: false,
      error: '云效回了成功，但复核读到的仍是 ' + (ymdOf(after) || '空') + '，没有变成 ' + target,
      from: before, to: target
    };
  }

  function pickFieldValue(result, fieldId) {
    const target = String(fieldId);
    const lists = [];
    if (Array.isArray(result)) {
      lists.push(result);
    } else if (result && typeof result === 'object') {
      ['customFields', 'fieldValues', 'values', 'fields', 'result'].forEach(function (k) {
        if (Array.isArray(result[k])) {
          lists.push(result[k]);
        }
      });
    }

    for (let i = 0; i < lists.length; i++) {
      const list = lists[i];
      for (let j = 0; j < list.length; j++) {
        const it = list[j];
        if (!it || typeof it !== 'object') {
          continue;
        }
        const id = it.fieldIdentifier != null ? it.fieldIdentifier
          : (it.identifier != null ? it.identifier : it.fieldId);
        if (id == null || String(id) !== target) {
          continue;
        }
        if (it.value !== undefined && it.value !== null) {
          return it.value;
        }
        if (it.fieldValue !== undefined && it.fieldValue !== null) {
          return it.fieldValue;
        }
        if (it.objectValue !== undefined) {
          return it.objectValue;
        }
        return null;
      }
    }

    if (result && typeof result === 'object' && !Array.isArray(result) && hasOwn(result, target)) {
      const v = result[target];
      if (v === null || typeof v !== 'object') {
        return v;
      }
      if (hasOwn(v, 'value')) {
        return v.value;
      }
    }
    return null;
  }

  function normValue(v) {
    if (v === undefined || v === null) {
      return '';
    }
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch (e) {
        return String(v);
      }
    }
    return String(v).trim();
  }

  // '2' 和 '2.0' 要算相等，所以两边都是数字时按数值比
  function sameValue(a, b) {
    const sa = normValue(a);
    const sb = normValue(b);
    if (sa === sb) {
      return true;
    }
    if (sa !== '' && sb !== '') {
      const na = Number(sa);
      const nb = Number(sb);
      if (isFinite(na) && isFinite(nb)) {
        return na === nb;
      }
    }
    return false;
  }

  const cond = {
    user: function (fieldId, userIds) {
      return {
        fieldIdentifier: String(fieldId),
        operator: 'CONTAINS',
        value: Array.isArray(userIds) ? userIds.map(String) : [String(userIds)],
        toValue: null,
        className: 'user',
        format: 'list'
      };
    },
    dateBetween: function (fieldId, startYMD, endYMD) {
      return {
        fieldIdentifier: String(fieldId),
        operator: 'BETWEEN',
        value: [startYMD + ' 00:00:00'],
        toValue: endYMD + ' 23:59:59',
        className: 'date',
        format: 'input'
      };
    },
    category: function (values) {
      return {
        fieldIdentifier: 'category',
        operator: 'CONTAINS',
        value: Array.isArray(values) ? values.map(String) : [String(values)],
        className: 'category',
        format: 'list'
      };
    }
  };

  NS.api = {
    NOT_LOGGED_IN: NOT_LOGGED_IN,
    req: req,
    me: me,
    orgIdFromDom: orgIdFromDom,
    getUser: getUser,
    getOrg: getOrg,
    getView: getView,
    normalizeViewSpace: normalizeViewSpace,
    viewFilterToGroups: viewFilterToGroups,
    listWorkitems: listWorkitems,
    listGroups: listGroups,
    getFieldMeta: getFieldMeta,
    getFieldValues: getFieldValues,
    getWorkitemById: getWorkitemById,
    customFieldValue: customFieldValue,
    saveWorkHours: saveWorkHours,
    saveDateField: saveDateField,
    pageCsrfToken: pageCsrfToken,
    pickFieldValue: pickFieldValue,
    cond: cond
  };
})();


  /* ================= src/detect.js ================= */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  // ---------------------------------------------------------------------------
  // 匹配规则常量
  // ---------------------------------------------------------------------------

  // 工时一定是数值型字段，先把候选池收窄到这三类 className
  // 面向所有企业发布，字段名的写法各家不同：简体、繁体（工時/實際）、英文都要认。
  // 繁体不是可选项——台港团队和云效繁体界面下字段名就是「預計工時」，漏了插件对他们直接失效。
  const NUMERIC_CLASSES = { float: true, number: true, integer: true };

  const RE_EST = /(预计|預計|预估|預估|计划|計劃|计畫|計畫|估算|estimated?|planned?)/i;
  const RE_ACT = /(实际|實際|登记|登記|真实|真實|已用|actual|spent|logged)/i;
  const RE_UNIT = /(工[时時]|小[时時]|hours?)/i;
  const RE_LABOR = /工[时時]/;
  const RE_HOUR = /(小[时時]|hours?)/i;
  const RE_PLAN_START = /(计划开始|計劃開始|开始时间|開始時間|start)/i;
  const RE_PLAN_END = /(计划完成|計劃完成|计划结束|計劃結束|截止|due|end)/i;

  // sumPlanedLaborHour / sumActualLaborHour 这类是只读汇总（rollup），写不进也统计不准
  const RE_SUMMARY_ID = /^sum/i;

  // 第一条工作项所属类型里可能压根没配工时字段，最多再往后试几条。
  // 取样时按 workitemTypeIdentifier 去重（需求/任务/缺陷各配的字段不一样），
  // 避免最近 N 条恰好全是同一种类型、而那种类型没有工时字段。
  const SAMPLE_LIMIT = 6;
  const SAMPLE_POOL = 50;              // 从最近这么多条里挑样本
  const PARTIAL_TTL_MS = 24 * 60 * 60 * 1000;   // 只探到一半的映射最多复用 1 天
  const RETRY_MIN_MS = 5 * 60 * 1000;           // 重探失败后的最短再试间隔（本进程内）

  // ---------------------------------------------------------------------------
  // 小工具
  // ---------------------------------------------------------------------------

  function api() {
    return NS.api;
  }

  function store() {
    return NS.store;
  }

  function str(v) {
    return v === null || v === undefined ? '' : String(v);
  }

  // 云效里先建的字段 identifier 数值更小，同分时优先取它；非数值 id 排到最后
  function idOrder(id) {
    return /^\d+$/.test(id) ? Number(id) : Number.MAX_SAFE_INTEGER;
  }

  // getFieldMeta 已做过一层归一，这里再兜一次别的形状，并按 id 去重
  function normalizeMeta(metaList) {
    const out = [];
    const seen = Object.create(null);
    if (!Array.isArray(metaList)) return out;
    for (let i = 0; i < metaList.length; i++) {
      const raw = metaList[i];
      if (!raw || typeof raw !== 'object') continue;
      const id = str(raw.id || raw.identifier || raw.fieldIdentifier).trim();
      const name = str(raw.name || raw.displayName || raw.label).trim();
      if (!id || !name) continue;
      if (seen[id]) continue;
      if (RE_SUMMARY_ID.test(id)) continue; // 排除 sum* 汇总字段
      seen[id] = true;
      out.push({
        id: id,
        name: name,
        className: str(raw.className || raw.fieldClassName).toLowerCase(),
        format: str(raw.format || raw.fieldFormat),
        type: str(raw.type || raw.fieldType),
        index: out.length
      });
    }
    return out;
  }

  function pick(field) {
    return field ? { id: field.id, name: field.name } : null;
  }

  // 分数高者胜；同分取 identifier 数值更小的；再同则取出现更早的
  function better(a, b) {
    if (!b) return true;
    if (a.score !== b.score) return a.score > b.score;
    const ao = idOrder(a.field.id);
    const bo = idOrder(b.field.id);
    if (ao !== bo) return ao < bo;
    return a.field.index < b.field.index;
  }

  function bestOf(fields, scoreFn) {
    let win = null;
    for (let i = 0; i < fields.length; i++) {
      const score = scoreFn(fields[i]);
      if (score < 0) continue;
      const cur = { field: fields[i], score: score };
      if (better(cur, win)) win = cur;
    }
    return win ? win.field : null;
  }

  // 工时字段打分：前缀词 +2，'工时/工時' +2，'小时/小時/hours' +1，SystemCustomField +1
  function scoreHour(field, roleRe) {
    if (!NUMERIC_CLASSES[field.className]) return -1;
    if (!roleRe.test(field.name)) return -1;
    if (!RE_UNIT.test(field.name)) return -1;
    let score = 2;
    if (RE_LABOR.test(field.name)) score += 2;
    if (RE_HOUR.test(field.name)) score += 1;
    if (field.type === 'SystemCustomField') score += 1;
    return score;
  }

  // 日期字段没有单位词可打分，用「精确短语 > 泛词」+ SystemCustomField 兜同分
  function scoreDate(field, strongRe, looseRe) {
    if (field.className !== 'date') return -1;
    if (!looseRe.test(field.name)) return -1;
    let score = strongRe.test(field.name) ? 2 : 1;
    if (field.type === 'SystemCustomField') score += 1;
    return score;
  }

  // ---------------------------------------------------------------------------
  // 纯函数：字段匹配
  // ---------------------------------------------------------------------------

  function matchFields(metaList) {
    const fields = normalizeMeta(metaList);

    let est = bestOf(fields, function (f) {
      return scoreHour(f, RE_EST);
    });
    let act = bestOf(fields, function (f) {
      return scoreHour(f, RE_ACT);
    });

    // 极端情况下同一个字段名同时命中两组词，保证预计/实际不指向同一字段
    if (est && act && est.id === act.id) {
      const estScore = scoreHour(est, RE_EST);
      const actScore = scoreHour(act, RE_ACT);
      const dup = est;
      if (estScore >= actScore) {
        act = bestOf(fields.filter(function (f) { return f.id !== dup.id; }), function (f) {
          return scoreHour(f, RE_ACT);
        });
      } else {
        est = bestOf(fields.filter(function (f) { return f.id !== dup.id; }), function (f) {
          return scoreHour(f, RE_EST);
        });
      }
    }

    // 退化：任一没命中，就拿所有名字含「工时」的 float 字段按 identifier 升序顶上
    let lowConfidence = false;
    if (!est || !act) {
      const pool = fields
        .filter(function (f) {
          return NUMERIC_CLASSES[f.className] && RE_LABOR.test(f.name);
        })
        .sort(function (a, b) {
          const d = idOrder(a.id) - idOrder(b.id);
          return d !== 0 ? d : a.index - b.index;
        });
      if (pool.length) {
        if (!est) {
          est = pool.filter(function (f) { return !act || f.id !== act.id; })[0] || null;
          if (est) lowConfidence = true;
        }
        if (!act) {
          act = pool.filter(function (f) { return !est || f.id !== est.id; })[0] || null;
          if (act) lowConfidence = true;
        }
      }
    }

    const planStart = bestOf(fields, function (f) {
      return scoreDate(f, /(计划开始)/, RE_PLAN_START);
    });
    const planEnd = bestOf(fields, function (f) {
      // 开始时间字段可能同时含 start/end 之外的词，先占走 planStart 的不再参选
      if (planStart && f.id === planStart.id) return -1;
      return scoreDate(f, /(计划完成|计划结束|截止)/, RE_PLAN_END);
    });

    return {
      estimated: pick(est),
      actual: pick(act),
      planStart: pick(planStart),
      planEnd: pick(planEnd),
      lowConfidence: lowConfidence
    };
  }

  function isUsable(map) {
    return !!(map && (map.estimated || map.actual || map.planStart || map.planEnd));
  }

  // 「完整」= 预计 + 实际都探到了。只探到日期字段的半成品映射也满足 isUsable，
  // 但不能当成最终答案永久缓存，否则首次刚好抽到没配工时字段的工作项就被钉死在 0h。
  function isComplete(map) {
    return !!(map && map.estimated && map.estimated.id && map.actual && map.actual.id);
  }

  function isFresh(map, ttl) {
    const t = Number(map && map.detectedAt) || 0;
    return t > 0 && (Date.now() - t) < ttl;
  }

  // ---------------------------------------------------------------------------
  // context()：身份与组织，内存缓存 + store 兜底
  // ---------------------------------------------------------------------------

  let ctxCache = null;
  let ctxPending = null;
  let ctxStaleAt = 0;                     // 降级身份是什么时候顶上来的
  const STALE_RETRY_MS = 60 * 1000;       // 降级身份最多复用这么久，之后重试真实身份

  // 从当前页面便宜地推断组织 id（location.href 优先，再扫 DOM），推不出返回 ''
  function pageOrgIdHint() {
    try {
      const fn = api() && api().orgIdFromDom;
      return typeof fn === 'function' ? str(fn()) : '';
    } catch (e) {
      return '';
    }
  }

  /**
   * 读降级用的身份缓存。缓存按组织分桶，能推断出当前组织时只认那一桶；
   * 推不出组织时才退回「最后一次成功的身份」，并统一打上 stale 标记——
   * 拿着 A 组织的身份去读写 B 组织的工作项会用错工时字段 id，写入路径必须能识别出来。
   */
  async function readCachedContext() {
    const hint = pageOrgIdHint();
    try {
      const c = await store().getContext(hint);
      if (!c || !c.userId) return null;
      // 明确推断出了当前组织，缓存却是别的组织的 —— 宁可报错让用户重新登录，也不能顶上来
      if (hint && str(c.orgId) !== hint) return null;
      c.stale = true;
      return c;
    } catch (e) {
      return null;
    }
  }

  async function fetchContext() {
    const me = await api().me();
    const ctx = {
      userId: str(me && me.userId),
      name: str(me && me.name),
      avatar: str(me && me.avatar),
      orgId: str(me && me.orgId),
      orgName: ''
    };
    if (ctx.orgId) {
      try {
        const org = await api().getOrg(ctx.orgId);
        ctx.orgName = str(org && org.name);
      } catch (e) {
        // 组织名只影响标题展示，取不到不算失败
      }
    }
    if (!ctx.orgName && ctx.orgId) {
      try {
        const cached = await store().getContext(ctx.orgId);
        if (cached && cached.orgName) ctx.orgName = cached.orgName;
      } catch (e) {
        // 组织名只影响标题展示
      }
    }
    try {
      await store().setContext(ctx);
    } catch (e) {
      // 写缓存失败不影响本次使用
    }
    return ctx;
  }

  function context(force) {
    // 降级身份（stale）只短暂复用：它会强制面板进入只读预演，网络恢复后必须能自己走出来，
    // 不能因为内存里缓存了一份就一直卡在降级态。
    const staleExpired = ctxCache && ctxCache.stale &&
      (Date.now() - ctxStaleAt) >= STALE_RETRY_MS;
    if (!force && ctxCache && !staleExpired) return Promise.resolve(ctxCache);
    if (ctxPending) return ctxPending;
    ctxPending = fetchContext().then(
      function (ctx) {
        ctxPending = null;
        ctxCache = ctx;
        ctxStaleAt = 0;
        return ctx;
      },
      async function (err) {
        ctxPending = null;
        // 断网/接口抖动时退回上次成功的身份，彻底没有才把错误抛给 UI 提示
        const cached = await readCachedContext();
        if (cached) {
          ctxCache = cached;
          ctxStaleAt = Date.now();
          return cached;
        }
        // 连缓存都不敢用（组织对不上）时，让错误浮到 UI，提示重新登录
        ctxCache = null;
        throw err;
      }
    );
    return ctxPending;
  }

  // ---------------------------------------------------------------------------
  // fieldMap()：探测 + 缓存
  // ---------------------------------------------------------------------------

  // 取自己名下最近的工作项当探测样本：先按工作项类型各取一条，再用剩下的补齐，
  // 这样「最近 3 条恰好都是需求（没配工时字段）」不会把探测结果打成半成品
  async function sampleWorkitemIds(userId) {
    const res = await api().listWorkitems({
      spaceType: 'User',
      spaceIdentifier: userId,
      scope: 'personal',
      category: '',
      conditionGroups: [[]],
      pageSize: SAMPLE_POOL,
      maxPages: 1
    });
    const items = (res && res.items) || [];
    const firstOfType = [];
    const rest = [];
    const seenType = {};
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const id = str(it && it.identifier);
      if (!id) continue;
      const type = str(it && (it.workitemTypeIdentifier ||
        (it.workitemType && it.workitemType.identifier) || it.categoryIdentifier));
      const key = type || '__unknown__';
      if (!Object.prototype.hasOwnProperty.call(seenType, key)) {
        seenType[key] = 1;
        firstOfType.push(id);
      } else {
        rest.push(id);
      }
    }
    return firstOfType.concat(rest).slice(0, SAMPLE_LIMIT);
  }

  // 返回 FieldMap 或 null（一条工作项都没有 / 样本里没有可用字段）
  async function detectFieldMap(ctx) {
    const ids = await sampleWorkitemIds(ctx.userId);
    if (!ids.length) return null;

    let fallback = null;
    for (let i = 0; i < ids.length; i++) {
      let meta;
      try {
        meta = await api().getFieldMeta(ids[i]);
      } catch (e) {
        continue;
      }
      const map = matchFields(meta);
      // 不同工作项类型配的字段不一样，第一条没配工时就再看下一条
      if (map.estimated && map.actual) return map;
      if (!fallback && isUsable(map)) fallback = map;
    }
    return fallback;
  }

  let fmPending = null;
  let fmPendingKey = '';
  let lastDetectAt = 0;

  async function loadFieldMap(force) {
    const ctx = await context();
    const orgId = ctx.orgId;
    let cached = null;
    try {
      cached = await store().getFieldMap(orgId);
    } catch (e) {
      cached = null;
    }

    // 手动指定过的映射永不被探测覆盖，force 也不行
    if (cached && cached.manual) return cached;
    // 完整映射直接命中缓存；只探到一半的「部分映射」最多复用 PARTIAL_TTL_MS，
    // 之后自动重探一次，免得用户永远卡在「预计/实际 0h」还得自己去设置页点重新探测
    if (!force && isUsable(cached) && (isComplete(cached) || isFresh(cached, PARTIAL_TTL_MS))) {
      return cached;
    }
    // 重探失败（比如名下暂时一条工作项都没有）时不要每次调用都打接口，本进程内节流
    if (!force && isUsable(cached) && (Date.now() - lastDetectAt) < RETRY_MIN_MS) {
      return cached;
    }

    let detected = null;
    lastDetectAt = Date.now();
    try {
      detected = await detectFieldMap(ctx);
    } catch (e) {
      if (isUsable(cached)) return cached;
      throw e;
    }
    if (!detected) return isUsable(cached) ? cached : null;

    // 自动重探时只补不减：这次没探到的字段沿用上次探到的，避免样本抽样波动把已有映射抹掉。
    // force（用户在设置页点「重新探测」）是要一份干净结果，不做合并。
    const keep = (!force && isUsable(cached)) ? cached : null;
    const pickField = function (k) {
      return detected[k] || (keep ? keep[k] : null) || null;
    };
    const map = {
      estimated: pickField('estimated'),
      actual: pickField('actual'),
      planStart: pickField('planStart'),
      planEnd: pickField('planEnd'),
      lowConfidence: !!detected.lowConfidence,
      detectedAt: Date.now(),
      manual: false
    };
    try {
      await store().setFieldMap(orgId, map);
    } catch (e) {
      // 存不下也先把探测结果给出去
    }
    return map;
  }

  function fieldMap(force) {
    const key = force ? 'force' : 'normal';
    if (fmPending && fmPendingKey === key) return fmPending;
    fmPendingKey = key;
    fmPending = loadFieldMap(force).then(
      function (map) {
        fmPending = null;
        return map;
      },
      function (err) {
        fmPending = null;
        throw err;
      }
    );
    return fmPending;
  }

  // ---------------------------------------------------------------------------
  // describe()：给设置页/面板展示的中文说明
  // ---------------------------------------------------------------------------

  function fieldText(field) {
    return field ? '「' + field.name + '」#' + field.id : '未识别';
  }

  function whenText(ts) {
    if (!ts) return '';
    try {
      if (NS.util && typeof NS.util.toYMD === 'function') return NS.util.toYMD(ts);
      return new Date(ts).toLocaleDateString('zh-CN');
    } catch (e) {
      return '';
    }
  }

  function describe(map) {
    if (!map) return '未探测到字段映射，请确认云效里至少有一个工作项，或到设置页手动指定字段 identifier。';

    const head = map.manual ? '字段映射（手动指定）' : '字段映射（自动探测' + (whenText(map.detectedAt) ? '于 ' + whenText(map.detectedAt) : '') + '）';
    const parts = [
      '预计工时 = ' + fieldText(map.estimated),
      '实际工时 = ' + fieldText(map.actual),
      '计划开始 = ' + fieldText(map.planStart),
      '计划完成 = ' + fieldText(map.planEnd)
    ];

    let tail = '';
    if (!map.manual && map.lowConfidence) {
      tail = ' 注意：本次为退化匹配，置信度较低，建议到设置页核对后手动指定。';
    } else if (!map.estimated || !map.actual) {
      tail = ' 注意：工时字段未完全识别，相关统计会按 0 计算，建议到设置页手动指定。';
    }

    return head + '：' + parts.join('；') + '。' + tail;
  }

  // 设置页「重新探测」时清掉内存缓存，避免拿到旧身份
  function clearCache() {
    ctxCache = null;
    ctxPending = null;
    ctxStaleAt = 0;
    fmPending = null;
    fmPendingKey = '';
    lastDetectAt = 0;
  }

  NS.detect = {
    context: context,
    fieldMap: fieldMap,
    matchFields: matchFields,
    describe: describe,
    clearCache: clearCache
  };
})();


  /* ================= src/stats.js ================= */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  // stats.js 是纯计算模块：不碰 DOM、不发请求、不用 chrome API。
  // util.js 在加载顺序上排在前面，但为了能脱离宿主环境单测，这里对用到的
  // 几个小工具都保留了本地实现，优先复用 util 的版本。
  const U = NS.util || {};

  const MAX_DAYS = 400;
  const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const BASE_URL = 'https://devops.aliyun.com/projex/project/';
  const CSV_HEADER = [
    '编号', '标题', '项目', '类别', '状态', '负责人',
    '预计工时', '实际工时', '计划开始', '计划完成', '实际完成', '链接'
  ];
  const GROUP_LABELS = {
    project: '项目',
    category: '类别',
    status: '状态',
    stage: '阶段',
    assignee: '成员'
  };

  function pad2(n) {
    if (typeof U.pad2 === 'function') return U.pad2(n);
    return (n < 10 ? '0' : '') + n;
  }

  function toYMD(d) {
    if (typeof U.toYMD === 'function') return U.toYMD(d);
    const date = d instanceof Date ? d : new Date(d);
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function parseYMD(ymd) {
    if (typeof U.parseYMD === 'function') return U.parseYMD(ymd);
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function isWeekendYMD(ymd) {
    if (typeof U.isWeekend === 'function') return !!U.isWeekend(ymd);
    const d = parseYMD(ymd);
    if (!d) return false;
    const dow = d.getDay();
    return dow === 0 || dow === 6;
  }

  function daysBetween(startYMD, endYMD) {
    if (typeof U.daysBetween === 'function') return U.daysBetween(startYMD, endYMD) || [];
    const s = parseYMD(startYMD);
    const e = parseYMD(endYMD);
    if (!s || !e || s.getTime() > e.getTime()) return [];
    const out = [];
    const cur = new Date(s.getFullYear(), s.getMonth(), s.getDate());
    while (cur.getTime() <= e.getTime() && out.length < MAX_DAYS) {
      out.push(toYMD(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }

  function fmtHours(n) {
    if (typeof U.fmtHours === 'function') return U.fmtHours(n);
    const v = round1(toNum(n));
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  }

  // 浮点求和会积出 0.30000000000000004 这类噪声，统计口径统一收到 2 位小数
  function round2(n) {
    const v = Number(n);
    if (!isFinite(v)) return 0;
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }

  function round1(n) {
    const v = Number(n);
    if (!isFinite(v)) return 0;
    return Math.round((v + Number.EPSILON) * 10) / 10;
  }

  // 工时字段的 value 是字符串（'2'、'2.5'），空字符串 / 非数字一律按 0
  function toNum(v) {
    if (v === null || v === undefined || v === '') return 0;
    const n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  function str(v) {
    return v === null || v === undefined ? '' : String(v);
  }

  // customFields 里没值的字段是整条缺失，不是 value:null，取值必须做存在性判断
  function indexCustomFields(item) {
    const map = Object.create(null);
    const list = item && Array.isArray(item.customFields) ? item.customFields : [];
    for (let i = 0; i < list.length; i++) {
      const cf = list[i];
      if (!cf || cf.fieldIdentifier === null || cf.fieldIdentifier === undefined) continue;
      map[String(cf.fieldIdentifier)] = cf;
    }
    return map;
  }

  function cfValue(cfMap, fieldId) {
    if (!fieldId) return undefined;
    const cf = cfMap[String(fieldId)];
    if (!cf) return undefined;
    return cf.value;
  }

  function fieldId(fieldMap, key) {
    const f = fieldMap && fieldMap[key];
    if (!f || f.id === null || f.id === undefined || f.id === '') return null;
    return String(f.id);
  }

  // 日期自定义字段形如 '2026-08-28 00:00:00'，也兼容纯日期串和毫秒时间戳
  function toYMDFromFieldValue(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return tsToYMD(v);
    const s = String(v).trim();
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return m[1] + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[3]));
    if (/^\d{10,13}$/.test(s)) return tsToYMD(Number(s));
    return null;
  }

  function tsToYMD(ts) {
    const n = Number(ts);
    if (!isFinite(n) || n <= 0) return null;
    const d = new Date(n);
    if (isNaN(d.getTime())) return null;
    return toYMD(d);
  }

  // 当天 23:59:59.999 的本地时间戳（跨夏令时也不会偏，靠 Date 构造而非加 86400000）
  function endOfDayTs(ymd) {
    const d = parseYMD(ymd);
    if (!d) return null;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
  }

  function urlSegment(categoryIdentifier) {
    const c = str(categoryIdentifier).toLowerCase();
    if (c === 'req') return 'req';
    if (c === 'bug') return 'bug';
    return 'task';
  }

  function normalize(items, fieldMap, opts) {
    const list = Array.isArray(items) ? items : [];
    const o = opts || {};
    const basis = o.dateBasis === 'finishTime' || o.dateBasis === 'planStart' ? o.dateBasis : 'planEnd';
    const excludeCancelled = !!o.excludeCancelled;

    const estId = fieldId(fieldMap, 'estimated');
    const actId = fieldId(fieldMap, 'actual');
    const startId = fieldId(fieldMap, 'planStart');
    const endId = fieldId(fieldMap, 'planEnd');

    const rows = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || typeof item !== 'object') continue;

      const cfMap = indexCustomFields(item);
      const space = item.space || null;
      const projectId = (space && space.identifier) || item.spaceIdentifier || null;
      const status = item.status || null;
      const statusStage = item.statusStage || null;
      const workflowStage = (status && status.workflowStage) || null;
      const assignedTo = item.assignedTo || null;

      const statusName = str(status && status.name);
      const stageName = str((statusStage && statusStage.name) || (workflowStage && workflowStage.name));
      const rawStageId = statusStage && statusStage.id !== undefined && statusStage.id !== null
        ? statusStage.id
        : (status ? status.stageId : null);
      const stageId = rawStageId === null || rawStageId === undefined || rawStageId === ''
        ? null
        : Number(rawStageId);

      const id = str(item.identifier);
      // 云效对没填的自定义字段是整条不返回（不是 value:null），所以「字段缺失」和
      // 「填了 0」在数值上都会落成 0，只有这里能把两者分开，供提示文案用。
      const estRaw = cfValue(cfMap, estId);
      const estBlank = estRaw === undefined || estRaw === null || String(estRaw).trim() === '';
      const planStart = toYMDFromFieldValue(cfValue(cfMap, startId));
      const planEnd = toYMDFromFieldValue(cfValue(cfMap, endId));
      const finishTime = tsToYMD(item.finishTime);

      const isCancelled = statusName.indexOf('取消') >= 0;
      if (excludeCancelled && isCancelled) continue;

      let date = null;
      if (basis === 'finishTime') date = finishTime;
      else if (basis === 'planStart') date = planStart;
      else date = planEnd;

      rows.push({
        id: id,
        sn: str(item.serialNumber),
        subject: str(item.subject),
        projectId: projectId ? String(projectId) : null,
        project: str(space && space.name) || '(无项目)',
        category: str(item.category && item.category.name) || str(item.categoryIdentifier),
        status: statusName,
        stage: stageName,
        stageId: stageId !== null && isFinite(stageId) ? stageId : null,
        assigneeId: assignedTo && assignedTo.identifier ? String(assignedTo.identifier) : null,
        assignee: str(
          (assignedTo && (assignedTo.displayName || assignedTo.realName || assignedTo.nickName)) || ''
        ),
        avatar: str(assignedTo && assignedTo.avatar),
        est: round2(toNum(cfValue(cfMap, estId))),
        act: round2(toNum(cfValue(cfMap, actId))),
        // 预计工时字段识别出来了、但这个工作项上没有这个字段的值
        estMissing: !!estId && estBlank,
        planStart: planStart,
        planEnd: planEnd,
        finishTime: finishTime,
        date: date,
        isCancelled: isCancelled,
        // 真正完成只认云效原生的 finishTime：状态名各企业叫法不同，
        // 像「开发完成」只是开发阶段的一个状态，任务并没结束（云效自己仍标它逾期）。
        isDone: !!finishTime,
        // 状态名看起来像完成，仅供展示用，不参与逾期判定
        looksDone: statusName.indexOf('完成') >= 0 || stageName.indexOf('完成') >= 0,
        url: projectId && id ? BASE_URL + projectId + '/' + urlSegment(item.categoryIdentifier) + '/' + id : null
      });
    }
    return rows;
  }

  function summarize(rows) {
    const list = Array.isArray(rows) ? rows : [];
    let est = 0;
    let act = 0;
    const dateSet = Object.create(null);
    let days = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      est += toNum(r.est);
      act += toNum(r.act);
      if (r.date && !dateSet[r.date]) {
        dateSet[r.date] = true;
        days += 1;
      }
    }
    est = round2(est);
    act = round2(act);
    return {
      count: list.length,
      est: est,
      act: act,
      diff: round2(act - est),
      days: days,
      // avgPerDay 历史上一直是「预计」口径，保持不变；实际口径另给一个，
      // 免得调用方自己算一遍还算错除零
      avgPerDay: days > 0 ? round2(est / days) : 0,
      avgPerDayAct: days > 0 ? round2(act / days) : 0
    };
  }

  // 未单独选择的组织沿用原设置。数组表示按工作流状态名多选，空字符串代表没有状态。
  function taskScopeFor(prefs, orgId) {
    const p = prefs || {};
    const scope = orgId && p.taskScopeByOrg && p.taskScopeByOrg[orgId];
    if (scope === 'all' || scope === 'completed') return scope;
    if (Array.isArray(scope) && scope.length && scope.every(name => typeof name === 'string')) return scope;
    return p.taskScope === 'completed' ? 'completed' : 'all';
  }

  function taskScopeLabel(scope) {
    if (Array.isArray(scope)) return scope.map(name => name || '(无状态)').join('、');
    return scope === 'completed' ? '仅已完成' : '全部任务';
  }

  function taskScopeChanged(before, after, orgId) {
    return JSON.stringify(taskScopeFor(before, orgId)) !== JSON.stringify(taskScopeFor(after, orgId));
  }

  // 仅在读取快照后筛选。完成条件只认云效原生 finishTime，与状态名筛选互斥。
  function filterByTaskScope(rows, scope) {
    const list = Array.isArray(rows) ? rows : [];
    if (Array.isArray(scope)) {
      const selected = new Set(scope);
      return list.filter(row => row && selected.has(row.status || ''));
    }
    if (scope !== 'completed') return list.slice();
    return list.filter(function (row) { return !!(row && row.isDone); });
  }

  /** 工作日目标偏差使用的有效工时合计。max 是逐任务取较大值，不是对两个总数取较大值。 */
  function workHoursTotal(rows, basis) {
    const list = Array.isArray(rows) ? rows : [];
    const mode = basis === 'estimated' || basis === 'actual' ? basis : 'max';
    let total = 0;
    for (let i = 0; i < list.length; i++) {
      const row = list[i] || {};
      const est = toNum(row.est);
      const act = toNum(row.act);
      total += mode === 'estimated' ? est : (mode === 'actual' ? act : Math.max(est, act));
    }
    return round2(total);
  }

  function groupKeyOf(row, key) {
    if (key === 'project') {
      return { key: row.projectId || row.project || '(无项目)', label: row.project || '(无项目)' };
    }
    if (key === 'assignee') {
      return { key: row.assigneeId || row.assignee || '(未指派)', label: row.assignee || '(未指派)' };
    }
    if (key === 'category') return { key: row.category || '(未分类)', label: row.category || '(未分类)' };
    if (key === 'status') return { key: row.status || '(无状态)', label: row.status || '(无状态)' };
    if (key === 'stage') return { key: row.stage || '(无阶段)', label: row.stage || '(无阶段)' };
    return { key: '(全部)', label: '(全部)' };
  }

  function groupBy(rows, key, basis) {
    const list = Array.isArray(rows) ? rows : [];
    const map = Object.create(null);
    const order = [];
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      const k = groupKeyOf(r, key);
      const id = String(k.key);
      if (!map[id]) {
        map[id] = { key: id, label: k.label, count: 0, est: 0, act: 0 };
        order.push(id);
      }
      const g = map[id];
      g.count += 1;
      g.est += toNum(r.est);
      g.act += toNum(r.act);
    }
    const out = order.map(function (id) {
      const g = map[id];
      g.est = round2(g.est);
      g.act = round2(g.act);
      return g;
    });
    // 主工时降序 → count 降序 → label 升序（最后一档只为结果稳定，避免同分时顺序随机）。
    // basis='act' 时按实际排，其余按预计排：用实际工时统计的团队，按预计排出来的顺序没意义。
    const useAct = basis === 'act';
    out.sort(function (a, b) {
      const av = useAct ? a.act : a.est;
      const bv = useAct ? b.act : b.est;
      if (bv !== av) return bv - av;
      if (b.count !== a.count) return b.count - a.count;
      return String(a.label).localeCompare(String(b.label), 'zh-Hans-CN');
    });
    return out;
  }

  function byDay(rows, startYMD, endYMD, opts) {
    const list = Array.isArray(rows) ? rows : [];
    const o = opts || {};
    const target = o.dailyTargetHours === null || o.dailyTargetHours === undefined
      ? 8
      : toNum(o.dailyTargetHours);

    const bucket = Object.create(null);
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      if (!r.date) continue;
      if (!bucket[r.date]) bucket[r.date] = { count: 0, est: 0, act: 0 };
      const b = bucket[r.date];
      b.count += 1;
      b.est += toNum(r.est);
      b.act += toNum(r.act);
    }

    const days = daysBetween(startYMD, endYMD);
    return days.map(function (ymd) {
      const b = bucket[ymd] || { count: 0, est: 0, act: 0 };
      const d = parseYMD(ymd);
      const dow = d ? d.getDay() : 0;
      const weekend = isWeekendYMD(ymd);
      const workday = typeof o.isWorkday === 'function' ? o.isWorkday(ymd) !== false : !weekend;
      const dayTarget = workday ? target : 0;
      const est = round2(b.est);
      return {
        ymd: ymd,
        dow: dow,
        weekday: WEEKDAY_LABELS[dow],
        isWeekend: weekend,
        isWorkday: workday,
        count: b.count,
        est: est,
        act: round2(b.act),
        target: dayTarget,
        deficit: round2(Math.max(0, dayTarget - est))
      };
    });
  }

  function byMember(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const map = Object.create(null);
    const order = [];
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      const id = String(r.assigneeId || r.assignee || '(未指派)');
      if (!map[id]) {
        map[id] = {
          id: r.assigneeId || null,
          key: id,
          label: r.assignee || '(未指派)',
          name: r.assignee || '(未指派)',
          avatar: r.avatar || '',
          count: 0,
          est: 0,
          act: 0,
          diff: 0,
          days: 0,
          _dates: Object.create(null)
        };
        order.push(id);
      }
      const m = map[id];
      m.count += 1;
      m.est += toNum(r.est);
      m.act += toNum(r.act);
      if (r.date && !m._dates[r.date]) {
        m._dates[r.date] = true;
        m.days += 1;
      }
      if (!m.avatar && r.avatar) m.avatar = r.avatar;
    }
    const out = order.map(function (id) {
      const m = map[id];
      delete m._dates;
      m.est = round2(m.est);
      m.act = round2(m.act);
      m.diff = round2(m.act - m.est);
      return m;
    });
    out.sort(function (a, b) {
      if (b.est !== a.est) return b.est - a.est;
      if (b.count !== a.count) return b.count - a.count;
      return String(a.name).localeCompare(String(b.name), 'zh-Hans-CN');
    });
    return out;
  }

  function overdue(rows, nowTs) {
    const list = Array.isArray(rows) ? rows : [];
    const now = nowTs === null || nowTs === undefined ? Date.now() : Number(nowTs);
    const result = { total: 0, overdue: 0, rate: 0, list: [] };
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      // 没有计划完成时间的、已取消的，都不算逾期也不计入分母
      if (!r.planEnd || r.isCancelled) continue;
      result.total += 1;
      let late = false;
      if (r.finishTime) {
        // 真正完成（云效给了 finishTime）：看实际完成日是否晚于计划完成日
        // 都是 YYYY-MM-DD，可直接字符串比较
        late = r.finishTime > r.planEnd;
      } else {
        // 没有 finishTime 就是没结束 —— 哪怕状态叫「开发完成」也一样，
        const deadline = endOfDayTs(r.planEnd);
        late = deadline !== null && isFinite(now) && now > deadline;
      }
      if (late) {
        result.overdue += 1;
        result.list.push(r);
      }
    }
    result.rate = result.total > 0 ? round1((result.overdue / result.total) * 100) : 0;
    return result;
  }

  // 「没标记工时」= 该口径下的工时 <= 0：字段整条没值和明确填了 0 都算，
  // 两者都得补一个真实数字，统计上没有区别。已取消的任务不提示——跟逾期口径一致，
  // 取消掉的任务再去补工时没有意义。
  //
  // basis: 'est'（默认）/ 'act' / 'both'。'both' 表示两个字段都要用，
  // 所以任一为空就算没填全 —— 缺哪个都会让那一套统计失真。
  function isMissingHours(row, basis) {
    if (!row || row.isCancelled) return false;
    const b = basis === 'act' || basis === 'both' ? basis : 'est';
    if (b === 'est') return toNum(row.est) <= 0;
    if (b === 'act') return toNum(row.act) <= 0;
    return toNum(row.est) <= 0 || toNum(row.act) <= 0;
  }

  // 调用方必须先确认对应字段已识别：字段没识别出来时那一列全是 0，
  // 这里会把整张表判成未填，那是字段映射问题，不是漏填。
  function missingHours(rows, basis) {
    const list = Array.isArray(rows) ? rows : [];
    const out = { count: 0, total: 0, rate: 0, list: [], est: 0, act: 0 };
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      if (r.isCancelled) continue;
      out.total += 1;
      // 分别记一份，供 'both' 模式在提示里说清「预计缺几条、实际缺几条」
      if (toNum(r.est) <= 0) out.est += 1;
      if (toNum(r.act) <= 0) out.act += 1;
      if (isMissingHours(r, basis)) {
        out.count += 1;
        out.list.push(r);
      }
    }
    out.rate = out.total > 0 ? round1((out.count / out.total) * 100) : 0;
    return out;
  }

  // 旧名保留：0.1.x 起就在用，改名会把已有调用和断言全打断
  function isMissingEst(row) { return isMissingHours(row, 'est'); }
  function missingEst(rows) { return missingHours(rows, 'est'); }

  function mdCell(s) {
    // 表格单元格里的竖线和换行会撑破 markdown 表格
    return str(s).replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
  }

  function toMarkdown(rows, opts) {
    const list = Array.isArray(rows) ? rows : [];
    const o = opts || {};
    const gk = GROUP_LABELS[o.groupKey] ? o.groupKey : 'project';
    const sum = summarize(list);

    const parts = [];
    if (o.start && o.end) {
      parts.push(str(o.start) + ' ~ ' + str(o.end));
    } else if (o.start || o.end) {
      parts.push(str(o.start || o.end));
    }
    // 统计口径决定日报里出不出现某一列：只用预计的团队，日报里摆一列全 0 的实际工时纯属噪音
    const basis = o.basis === 'actual' || o.basis === 'both' ? o.basis : 'estimated';
    const showEst = basis === 'estimated' || basis === 'both';
    const showAct = basis === 'actual' || basis === 'both';
    const estName = str(o.estLabel) || '预计';
    const actName = str(o.actLabel) || '实际';

    parts.push(sum.count + ' 个任务');
    if (showEst) parts.push(estName + ' ' + fmtHours(sum.est) + 'h');
    if (showAct) parts.push(actName + ' ' + fmtHours(sum.act) + 'h');

    const cols = [];
    if (showEst) cols.push({ name: estName + '(h)', pick: function (x) { return x.est; } });
    if (showAct) cols.push({ name: actName + '(h)', pick: function (x) { return x.act; } });

    const lines = [];
    if (o.title) lines.push('### ' + mdCell(o.title));
    lines.push('> ' + parts.join(' · '));
    lines.push('');
    lines.push('| ' + GROUP_LABELS[gk] + ' | 任务数 | ' +
      cols.map(function (c) { return c.name; }).join(' | ') + ' |');
    lines.push('| --- | ---: |' + cols.map(function () { return ' ---: |'; }).join(''));

    const groups = groupBy(list, gk, basis === 'actual' ? 'act' : 'est');
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      lines.push('| ' + mdCell(g.label) + ' | ' + g.count + ' | ' +
        cols.map(function (c) { return fmtHours(c.pick(g)); }).join(' | ') + ' |');
    }
    lines.push('| **合计** | **' + sum.count + '** | ' +
      cols.map(function (c) { return '**' + fmtHours(c.pick(sum)) + '**'; }).join(' | ') + ' |');

    // 汇总表只回答「花在哪个项目」，日报周报和绩效自评要回答「具体做了什么」，
    // 所以默认再带一份按同一维度分组的任务清单。detail:false 可关掉。
    if (o.detail !== false && list.length) {
      const cap = o.detailLimit === undefined ? 200 : Number(o.detailLimit);
      const byKey = Object.create(null);
      for (let i = 0; i < list.length; i++) {
        const r = list[i] || {};
        const k = String(groupKeyOf(r, gk).key);
        if (!byKey[k]) byKey[k] = [];
        byKey[k].push(r);
      }
      lines.push('');
      lines.push('#### 明细');
      let printed = 0;
      let omitted = 0;
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const bucket = byKey[g.key] || [];
        lines.push('');
        lines.push('**' + mdCell(g.label) + '**（' + g.count + ' 个 · ' +
          (basis === 'actual' ? actName + ' ' + fmtHours(g.act) : estName + ' ' + fmtHours(g.est)) + 'h）');
        for (let j = 0; j < bucket.length; j++) {
          if (printed >= cap) { omitted += 1; continue; }
          const r = bucket[j];
          const bits = [];
          if (r.status) bits.push(str(r.status));
          if (showEst) bits.push(estName + ' ' + fmtHours(r.est) + 'h');
          if (showAct && (r.act || !showEst)) bits.push(actName + ' ' + fmtHours(r.act) + 'h');
          const sn = r.sn ? mdCell(r.sn) + ' ' : '';
          lines.push('- ' + sn + mdCell(r.subject) + ' — ' + bits.join(' · '));
          printed += 1;
        }
      }
      if (omitted) {
        lines.push('');
        lines.push('> 明细只列出前 ' + cap + ' 条，另有 ' + omitted + ' 条未展开。');
      }
    }
    return lines.join('\n');
  }

  function csvNum(n) {
    return String(round2(toNum(n)));
  }

  // 以 = + - @ 开头的文本在 Excel / WPS 里会被当公式执行（OWASP 列的危险前导字符），导出前打断。
  // 只作用于文本列；数值列走 csvNum，不经过这里，所以负数显示不受影响。
  function csvSafeText(v) {
    const s = str(v);
    if (/^\s*[=+\-@\t\r\n]/.test(s)) return '\'' + s;
    return s;
  }

  function csvCell(v) {
    const s = str(v);
    if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function toCsv(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const lines = [CSV_HEADER.map(csvCell).join(',')];
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      lines.push([
        csvCell(csvSafeText(r.sn)),
        csvCell(csvSafeText(r.subject)),
        csvCell(csvSafeText(r.project)),
        csvCell(csvSafeText(r.category)),
        csvCell(csvSafeText(r.status)),
        csvCell(csvSafeText(r.assignee)),
        csvCell(csvNum(r.est)),
        csvCell(csvNum(r.act)),
        csvCell(str(r.planStart)),
        csvCell(str(r.planEnd)),
        csvCell(str(r.finishTime)),
        csvCell(str(r.url))
      ].join(','));
    }
    // UTF-8 BOM，Excel 直接双击打开不乱码
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  NS.stats = {
    normalize: normalize,
    summarize: summarize,
    taskScopeFor: taskScopeFor,
    taskScopeLabel: taskScopeLabel,
    taskScopeChanged: taskScopeChanged,
    filterByTaskScope: filterByTaskScope,
    workHoursTotal: workHoursTotal,
    groupBy: groupBy,
    groupKeyOf: groupKeyOf,
    byDay: byDay,
    byMember: byMember,
    overdue: overdue,
    isMissingEst: isMissingEst,
    missingEst: missingEst,
    isMissingHours: isMissingHours,
    missingHours: missingHours,
    toMarkdown: toMarkdown,
    csvCell: csvCell,
    csvSafeText: csvSafeText,
    toCsv: toCsv
  };
})();

/*
 * 单测契约（输入 → 输出），全部为纯函数，无 DOM / 网络 / chrome API：
 *
 * normalize(items, fieldMap, opts) -> Row[]
 *   items:    云效 /workitem/list 返回的 result 数组；非数组一律按 [] 处理，脏元素跳过。
 *   fieldMap: {estimated|actual|planStart|planEnd: {id, name} | null}；整体可为 null（此时工时按 0、
 *             计划日期按 null）。字段 id 全部来自运行时探测，模块内不含任何硬编码 id。
 *   opts:     {dateBasis:'planEnd'|'finishTime'|'planStart'（其它值退回 'planEnd'）,
 *              excludeCancelled:boolean（为真时剔除 isCancelled 行；未传视为 false）}
 *   Row:      {id, sn, subject, projectId, project, category, status, stage, stageId,
 *              assigneeId, assignee, avatar, est, act, estMissing, planStart, planEnd,
 *              finishTime, date, isCancelled, isDone, url}
 *   取值要点：customFields 无值时整条缺失（不是 value:null），故按 fieldIdentifier 建索引后判存在；
 *             value 是字符串，parseFloat 失败按 0；日期字段 '2026-08-28 00:00:00' 截成 'YYYY-MM-DD'；
 *             finishTime 是毫秒时间戳或 null，按本地时区转 'YYYY-MM-DD'；
 *             url = https://devops.aliyun.com/projex/project/{projectId}/{req|bug|task}/{id}，
 *             projectId 缺失时 url 为 null。
 *
 * summarize(rows) -> {count, est, act, diff, days, avgPerDay}
 *   diff = act - est；days = 有 date 的不同日期数；avgPerDay = days ? est/days : 0；
 *   金额型数值统一保留 2 位小数。
 *
 * groupBy(rows, key) -> [{key, label, count, est, act}]
 *   key ∈ 'project'|'category'|'status'|'stage'|'assignee'（其它值归为单组 '(全部)'）。
 *   排序：est 降序 → count 降序 → label 升序（末位比较仅为结果稳定）。
 *   分组键：project 用 projectId、assignee 用 assigneeId，label 用名称；名称为空时给占位文案。
 *
 * byDay(rows, startYMD, endYMD, opts) -> [{ymd, dow, weekday, isWeekend, count, est, act, target, deficit}]
 *   覆盖区间内每一天（无数据补 0），上限 400 天；start > end 或日期非法时返回 []。
 *   target = isWeekend ? 0 : opts.dailyTargetHours（默认 8）；deficit = max(0, target - est)。
 *   dow(0=周日) 与 weekday('周一' 文案) 为 SPEC 之外的附加字段，供日历渲染直接用。
 *
 * byMember(rows) -> [{id, key, label, name, avatar, count, est, act, diff, days}]
 *   按负责人聚合（assigneeId 缺失时用姓名，再缺退 '(未指派)'），排序同 groupBy。
 *
 * overdue(rows, nowTs) -> {total, overdue, rate, list}
 *   分母：有 planEnd 且未取消的行；已取消的既不逾期也不计入分母。
 *   有 finishTime（真正结束）：finishTime > planEnd 才算逾期；
 *   无 finishTime：now > planEnd 当天 23:59:59 算逾期（状态名叫「开发完成」也一样）。
 *   未完成：nowTs > planEnd 当天 23:59:59.999（本地时区）算逾期。
 *   rate：百分数 number，保留 1 位小数；total 为 0 时为 0。list 为原始 Row 引用（不复制、不修改）。
 *
 * isMissingEst(row) -> boolean
 *   未取消 且 est <= 0（字段整条没值或明确填 0 都算）。取消的行恒为 false。
 *
 * missingEst(rows) -> {count, total, rate, list}
 *   total：未取消的行数（分母）；count：其中未填预计工时的行数；rate：百分数，1 位小数。
 *   调用前须确认「预计工时」字段已识别，否则整表都会被判成未填。
 *
 * toMarkdown(rows, opts) -> string
 *   opts:{groupKey（默认 'project'）, start, end, title}；首行 '> {start} ~ {end} · N 个任务 · 预计 Xh · 实际 Yh'，
 *   随后按 groupKey 分组的四列表格，末行为合计。label 里的 '|' 与换行会被转义。
 *
 * toCsv(rows) -> string
 *   带 UTF-8 BOM，CRLF 换行；列：编号,标题,项目,类别,状态,负责人,预计工时,实际工时,计划开始,计划完成,实际完成,链接。
 *   含逗号/引号/换行/首尾空白的字段用双引号包裹且内部引号翻倍；以 = + - @ 开头的文本前置单引号，
 *   防 Excel 公式注入（数值列不做此处理，避免负数被改写）。
 */


  /* ================= src/team-stats.js ================= */
/**
 * YXWT.teamStats —— 自定义小组的成员工时、小组总工时、人均工时与排名。
 * 只汇总传入的小组成员；工作项和成员名单由调用方按同一区间准备。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  function idOf(value) {
    return value === null || value === undefined ? '' : String(value).trim();
  }

  function toHours(value) {
    const n = Number(value);
    return isFinite(n) ? n : 0;
  }

  function round2(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function bySelectedHours(a, b, field) {
    if (b[field] !== a[field]) return b[field] - a[field];
    if (b.count !== a.count) return b.count - a.count;
    return String(a.name).localeCompare(String(b.name), 'zh-Hans-CN');
  }

  /**
   * @param groups [{id, name, memberIds}]
   * @param members 本次实际请求的成员名单 [{id, name}]
   * @param rows stats.normalize() 生成的工作项
   * @param options {basis:'est'|'act', rankMode:'total'|'average', memberErrors:[{id,name,error}], truncated:boolean}
   *
   * 未加载成功的成员、未请求的成员和截断结果不能作为 0 工时参加正式排名。
   * 同一成员可以属于多个组，各组分别累计；调用方不应把各组总量相加成组织总量。
   */
  function aggregate(groups, members, rows, options) {
    const opts = options || {};
    const field = opts.basis === 'act' ? 'act' : 'est';
    const rankField = opts.rankMode === 'average' ? (field === 'act' ? 'avgAct' : 'avgEst') : field;
    const roster = Object.create(null);
    (Array.isArray(members) ? members : []).forEach(function (member) {
      const id = idOf(member && member.id);
      if (!id) return;
      roster[id] = { id: id, name: idOf(member.name) || id };
    });

    const totals = Object.create(null);
    (Array.isArray(rows) ? rows : []).forEach(function (row) {
      const id = idOf(row && row.assigneeId);
      if (!id || !roster[id]) return;
      if (!totals[id]) totals[id] = { count: 0, est: 0, act: 0 };
      totals[id].count += 1;
      totals[id].est += toHours(row.est);
      totals[id].act += toHours(row.act);
    });

    const failures = Object.create(null);
    let unknownFailure = false;
    (Array.isArray(opts.memberErrors) ? opts.memberErrors : []).forEach(function (failure) {
      const error = idOf(failure && failure.error) || '加载失败';
      const id = idOf(failure && failure.id);
      if (id) {
        failures[id] = error;
        return;
      }
      // 兼容旧快照只有姓名的错误项。同名时全部标记不完整，不能误判为 0 工时。
      const name = idOf(failure && failure.name);
      const matched = Object.keys(roster).filter(function (memberId) {
        return roster[memberId].name === name;
      });
      if (!matched.length) unknownFailure = true;
      matched.forEach(function (memberId) { failures[memberId] = error; });
    });

    const truncated = opts.truncated === true;
    const result = (Array.isArray(groups) ? groups : []).map(function (group) {
      const ids = [];
      const seen = Object.create(null);
      (Array.isArray(group && group.memberIds) ? group.memberIds : []).forEach(function (rawId) {
        const id = idOf(rawId);
        if (!id || seen[id]) return;
        seen[id] = true;
        ids.push(id);
      });
      const people = ids.map(function (id) {
        const found = roster[id];
        const sum = totals[id] || { count: 0, est: 0, act: 0 };
        const error = failures[id] || (!found ? '成员未参与本次查询' : '');
        return {
          id: id,
          name: found ? found.name : id,
          count: sum.count,
          est: round2(sum.est),
          act: round2(sum.act),
          complete: !error && !truncated && !unknownFailure,
          error: error
        };
      });
      people.sort(function (a, b) { return bySelectedHours(a, b, field); });
      const failedMemberIds = people.filter(function (member) {
        return !!member.error;
      }).map(function (member) { return member.id; });
      const est = round2(people.reduce(function (total, member) { return total + member.est; }, 0));
      const act = round2(people.reduce(function (total, member) { return total + member.act; }, 0));
      const complete = ids.length > 0 && failedMemberIds.length === 0 && !truncated && !unknownFailure;
      return {
        id: idOf(group && group.id),
        name: idOf(group && group.name),
        memberIds: ids,
        members: people,
        count: people.reduce(function (total, member) { return total + member.count; }, 0),
        est: est,
        act: act,
        // 分母含组内所有去重后的成员，包括没有任务的人。数据不齐时不展示人均值。
        avgEst: complete ? round2(est / ids.length) : null,
        avgAct: complete ? round2(act / ids.length) : null,
        complete: complete,
        rank: null,
        failedMemberIds: failedMemberIds
      };
    });

    result.sort(function (a, b) {
      if (a.complete !== b.complete) return a.complete ? -1 : 1;
      return bySelectedHours(a, b, rankField);
    });
    let rankableCount = 0;
    let previousHours = null;
    let currentRank = 0;
    result.forEach(function (group) {
      if (!group.complete) return;
      rankableCount += 1;
      const value = group[rankField];
      if (previousHours === null || value !== previousHours) currentRank = rankableCount;
      group.rank = currentRank;
      previousHours = value;
    });
    return {
      groups: result,
      rankableCount: rankableCount,
      incompleteCount: result.length - rankableCount
    };
  }

  NS.teamStats = { aggregate: aggregate };
})();


  /* ================= src/bonus.js ================= */
/** YXWT.bonus —— 依据当前小组工时试算奖金。金额以分为单位，系数以十分之一为单位。 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const TEAM = [19, 16, 13, 10, 7, 0];
  const MEMBER = [15, 12, 9, 6];

  function parseCents(text) {
    const value = String(text == null ? '' : text).trim();
    if (!value) return null;
    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('请输入非负金额，最多保留两位小数。');
    const [yuan, fraction = ''] = value.split('.');
    const cents = Number(yuan + fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(cents)) throw new Error('奖金总额过大。');
    return cents;
  }

  // 两级分摊均按最大余数补足分币，同余数时保留排名顺序。中间乘积可能超过安全整数。
  function splitCents(cents, weights) {
    const total = BigInt(weights.reduce((sum, weight) => sum + weight, 0));
    const remainders = [];
    const shares = weights.map(function (weight, index) {
      const product = BigInt(cents) * BigInt(weight);
      remainders.push({ index, value: Number(product % total) });
      return Number(product / total);
    });
    const left = cents - shares.reduce((sum, share) => sum + share, 0);
    remainders.sort((a, b) => b.value - a.value).slice(0, left).forEach(part => shares[part.index]++);
    return shares;
  }

  function checkGroups(groups, basis) {
    if (!groups.length) return '请先配置小组并查询工时。';
    if (groups.length > TEAM.length) return '奖金规则最多支持 6 个小组。';
    const ids = new Set();
    const people = new Set();
    for (const group of groups) {
      if (!group.id || ids.has(group.id)) return '请检查小组编号是否为空或重复。';
      ids.add(group.id);
      if (group.members.length < 3 || group.members.length > MEMBER.length + 2) {
        return '每组需有 3 至 6 人（含组长），请检查小组人数。';
      }
      if (!group.complete || !Number.isFinite(group[basis])) return '工时数据不完整，请重新查询。';
      for (const member of group.members) {
        if (!member.id || !member.complete || !Number.isFinite(member[basis])) return '工时数据不完整，请重新查询。';
        if (people.has(member.id)) return '存在重复成员，请确保每人只参与一个小组。';
        people.add(member.id);
      }
    }
    if (!groups.some(group => group[basis] > 0)) return '当前筛选范围内暂无计入的工时。';
    return '';
  }

  function calculate({ groups = [], basis = 'est', cents = null, leaders = {}, teamOrder, memberOrders = {} }) {
    const blocked = checkGroups(groups, basis);
    let reason = blocked;

    function ordered(items, order, compare) {
      if (Array.isArray(order) && order.length) {
        const positions = new Map(order.map((id, index) => [id, index]));
        if (positions.size === items.length && order.length === items.length && items.every(item => positions.has(item.id))) {
          return items.slice().sort((a, b) => positions.get(a.id) - positions.get(b.id));
        }
        reason = reason || '手动排名与当前名单不一致，请重置排名。';
      }
      return items.slice().sort(compare);
    }

    // 总工时精度为 0.01 小时。交叉相乘比较人均工时，避免展示值舍入造成假并列。
    const sorted = ordered(groups, teamOrder, (a, b) =>
      Math.round(b[basis] * 100) * a.members.length - Math.round(a[basis] * 100) * b.members.length);
    const teams = sorted.map(function (group, index) {
      const leader = group.members.find(member => member.id === leaders[group.id]);
      if (!leader) reason = reason || '请为每个小组选择组长。';
      const others = ordered(group.members.filter(member => member !== leader), memberOrders[group.id],
        (a, b) => b[basis] - a[basis] || a.name.localeCompare(b.name, 'zh-CN'));
      const members = others.map(function (member, i) {
        return {
          ...member, lead: false, rank: blocked ? null : i + 1, cents: null,
          coefficient: blocked || !leader ? null : (i === others.length - 1 ? 0 : MEMBER[i])
        };
      });
      if (leader) members.unshift({ ...leader, lead: true, rank: null, coefficient: null, cents: null });
      const coefficient = blocked ? null : TEAM[index];
      return {
        ...group, members, rank: blocked ? null : index + 1, coefficient,
        weight: blocked ? null : coefficient * (group.members.length - 1),
        cents: null, leadCents: null, memberPool: null
      };
    });
    if (!reason && cents === null) reason = '请输入奖金总额。';
    if (!reason && (!Number.isSafeInteger(cents) || cents < 0)) reason = '奖金总额无效，请重新输入。';
    if (reason) return { reason, paid: null, teams };

    const amounts = splitCents(cents, teams.map(team => team.weight));
    teams.forEach(function (team, index) {
      team.cents = amounts[index];
      team.leadCents = Number((BigInt(team.cents) + 2n) / 5n);
      team.memberPool = team.cents - team.leadCents;
      team.members[0].cents = team.leadCents;
      const members = team.members.slice(1);
      const shares = splitCents(team.memberPool, members.map(member => member.coefficient));
      members.forEach((member, i) => { member.cents = shares[i]; });
    });
    return { reason: '', paid: amounts.reduce((sum, amount) => sum + amount, 0), teams };
  }

  // 直接拆分十进制整数，避免大额金额除以 100 后丢失分位。
  function yuan(cents) {
    const digits = String(cents).padStart(3, '0');
    return digits.slice(0, -2) + '.' + digits.slice(-2);
  }

  function toCsv(result, { query, basis, taskScope, manual } = {}) {
    if (!result || result.reason || !Number.isSafeInteger(result.paid) || result.paid < 0 || !result.teams?.length) {
      throw new Error('请先完成奖金试算再导出。');
    }
    const { csvCell, csvSafeText, taskScopeLabel } = NS.stats;
    const dateLabels = { planEnd: '计划完成时间', finishTime: '实际完成时间', planStart: '计划开始时间' };
    const scope = [
      query.start, query.end, dateLabels[query.dateBasis], basis === 'act' ? '实际工时' : '预计工时',
      taskScopeLabel(taskScope), query.excludeCancelled ? '是' : '否', manual ? '手动调整' : '按工时自动排名'
    ];
    const rows = [[
      '小组', '小组名次', '小组人均工时（小时）', '姓名', '角色', '组员名次', '个人工时（小时）',
      '个人奖金（元）', '小组奖金（元）', '试算总计（元）',
      '开始日期', '结束日期', '归集口径', '工时口径', '任务状态', '排除已取消', '排名方式'
    ]];
    // 各级金额分列，小组奖金只在组长行列一次，按列求和都应等于试算总额。
    for (const team of result.teams) {
      for (const member of team.members) {
        rows.push([
          team.name, team.rank, basis === 'act' ? team.avgAct : team.avgEst,
          member.name, member.lead ? '组长' : '组员', member.rank, member[basis],
          yuan(member.cents), member.lead ? yuan(team.cents) : '', '', ...scope
        ]);
      }
    }
    rows.push(['总计', ...Array(8).fill(''), yuan(result.paid), ...scope]);
    const lines = rows.map(row => row.map(value =>
      csvCell(typeof value === 'string' ? csvSafeText(value) : value)).join(','));
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  NS.bonus = { parseCents, calculate, toCsv };
})();


  /* ================= src/workcalendar.js ================= */
/**
 * YXWT.workcalendar —— 中国大陆法定节假日 / 调休补班日历（纯本地数据）。
 *
 * 数据来自国务院年度放假通知，由 holiday-cn 的年度 JSON 交叉整理：
 * https://github.com/NateScarlet/holiday-cn
 * 这里只保存会改变“周一至周五”默认规则的日期，不会在运行时请求第三方网站。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;

  const CALENDAR = {
    2023: {
      paper: 'http://www.gov.cn/zhengce/zhengceku/2022-12/08/content_5730844.htm',
      off: '2022-12-31,2023-01-01,2023-01-02,2023-01-21,2023-01-22,2023-01-23,2023-01-24,2023-01-25,2023-01-26,2023-01-27,2023-04-05,2023-04-29,2023-04-30,2023-05-01,2023-05-02,2023-05-03,2023-06-22,2023-06-23,2023-06-24,2023-09-29,2023-09-30,2023-10-01,2023-10-02,2023-10-03,2023-10-04,2023-10-05,2023-10-06',
      work: '2023-01-28,2023-01-29,2023-04-23,2023-05-06,2023-06-25,2023-10-07,2023-10-08'
    },
    2024: {
      paper: 'https://www.gov.cn/zhengce/zhengceku/202310/content_6911528.htm',
      off: '2024-01-01,2024-02-10,2024-02-11,2024-02-12,2024-02-13,2024-02-14,2024-02-15,2024-02-16,2024-02-17,2024-04-04,2024-04-05,2024-04-06,2024-05-01,2024-05-02,2024-05-03,2024-05-04,2024-05-05,2024-06-10,2024-09-15,2024-09-16,2024-09-17,2024-10-01,2024-10-02,2024-10-03,2024-10-04,2024-10-05,2024-10-06,2024-10-07',
      work: '2024-02-04,2024-02-18,2024-04-07,2024-04-28,2024-05-11,2024-09-14,2024-09-29,2024-10-12'
    },
    2025: {
      paper: 'https://www.gov.cn/zhengce/zhengceku/202411/content_6986383.htm',
      off: '2025-01-01,2025-01-28,2025-01-29,2025-01-30,2025-01-31,2025-02-01,2025-02-02,2025-02-03,2025-02-04,2025-04-04,2025-04-05,2025-04-06,2025-05-01,2025-05-02,2025-05-03,2025-05-04,2025-05-05,2025-05-31,2025-06-01,2025-06-02,2025-10-01,2025-10-02,2025-10-03,2025-10-04,2025-10-05,2025-10-06,2025-10-07,2025-10-08',
      work: '2025-01-26,2025-02-08,2025-04-27,2025-09-28,2025-10-11'
    },
    2026: {
      paper: 'https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm',
      off: '2026-01-01,2026-01-02,2026-01-03,2026-02-15,2026-02-16,2026-02-17,2026-02-18,2026-02-19,2026-02-20,2026-02-21,2026-02-22,2026-02-23,2026-04-04,2026-04-05,2026-04-06,2026-05-01,2026-05-02,2026-05-03,2026-05-04,2026-05-05,2026-06-19,2026-06-20,2026-06-21,2026-09-25,2026-09-26,2026-09-27,2026-10-01,2026-10-02,2026-10-03,2026-10-04,2026-10-05,2026-10-06,2026-10-07',
      work: '2026-01-04,2026-02-14,2026-02-28,2026-05-09,2026-09-20,2026-10-10'
    }
  };

  const INDEX = {};
  Object.keys(CALENDAR).forEach(function (year) {
    const src = CALENDAR[year];
    const dates = {};
    String(src.off || '').split(',').filter(Boolean).forEach(function (d) { dates[d] = false; });
    String(src.work || '').split(',').filter(Boolean).forEach(function (d) { dates[d] = true; });
    INDEX[year] = dates;
  });

  function classify(ymd) {
    const day = U && U.toYMD ? U.toYMD(ymd) : String(ymd || '').slice(0, 10);
    const year = day ? day.slice(0, 4) : '';
    const dates = INDEX[year];
    if (dates && Object.prototype.hasOwnProperty.call(dates, day)) {
      return { workday: dates[day], supported: true, adjusted: true };
    }
    const d = U && U.parseYMD ? U.parseYMD(day) : null;
    const dow = d ? d.getDay() : -1;
    return {
      workday: dow >= 1 && dow <= 5,
      supported: !!dates,
      adjusted: false
    };
  }

  function summarize(start, end, dailyHours, memberCount) {
    const days = U && U.daysBetween ? U.daysBetween(start, end) : [];
    const unsupported = {};
    let workdays = 0;
    days.forEach(function (ymd) {
      const c = classify(ymd);
      if (c.workday) workdays++;
      if (!c.supported) unsupported[ymd.slice(0, 4)] = true;
    });
    const perDay = Math.max(0, Number(dailyHours) || 0);
    const people = Math.max(1, Math.floor(Number(memberCount) || 1));
    return {
      workdays: workdays,
      hours: workdays * perDay * people,
      dailyHours: perDay,
      memberCount: people,
      unsupportedYears: Object.keys(unsupported).sort(),
      days: days.length
    };
  }

  NS.workcalendar = {
    supportedYears: Object.keys(CALENDAR).map(Number).sort(),
    classify: classify,
    summarize: summarize
  };
})();


  /* ================= src/range-data.js ================= */
/**
 * YXWT.rangeData —— 面板、合计条和后台同步共用的区间查询、月快照与断点。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;
  const CONCURRENCY = 3;
  const FINISH_PAD_DAYS = 90;
  const SYNC_MINUTES = 15;
  const MAX_PAGES = 20;
  const PAGE_SIZE = 200;
  const monthInFlight = Object.create(null);
  const memberInFlight = new Map();
  const queries = new Map();

  function fieldError(message) {
    const e = new Error(message);
    e.__yxwtField = true;
    return e;
  }

  function errText(e) {
    const raw = e && e.message ? String(e.message) : String(e || '未知错误');
    return raw === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : raw;
  }

  function rangeFromPrefs(prefs) {
    const key = (prefs && prefs.defaultRange) || 'thisWeek';
    const presets = U.rangePresets();
    let picked = presets.filter(function (p) { return p.key === key; })[0];
    if (!picked) picked = presets[2];
    return { key: picked.key, label: picked.label, start: picked.start, end: picked.end };
  }

  function currentMonthRange() {
    const presets = U.rangePresets();
    const picked = presets.filter(function (p) { return p.key === 'thisMonth'; })[0];
    return { key: picked.key, label: picked.label, start: picked.start, end: picked.end };
  }

  function localDayKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (!d || !isFinite(d.getTime())) return '';
    const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }

  function isSameLocalDay(a, b) {
    const ak = localDayKey(a);
    return !!ak && ak === localDayKey(b);
  }

  /**
   * @param prefs 当前偏好
   * @param override 调用方手上的实时选择 {includeSelf, memberIds}。
   *
   * 为什么要有 override：面板里改成员是「先改 state -> 异步落盘 -> 立刻 load」，
   * 这里若一律回读存储，就会读到还没写完的旧值，再把用户刚点的选择覆盖回去
   * （表现为：取消自己之后界面纹丝不动，非得手点一次「加载此区间」）。
   * 用户在界面上的选择才是权威，存储只是它的持久化副本。
   */
  async function resolve(prefs, override) {
    const ov = override || {};
    const ctx = await NS.detect.context();
    const orgId = String((ctx && ctx.orgId) || '');
    const [memberIds, contacts, fieldMap] = await Promise.all([
      Array.isArray(ov.memberIds) ? ov.memberIds.slice() : (orgId ? NS.store.getMembers(orgId) : []),
      orgId ? NS.store.getContacts(orgId) : {},
      NS.detect.fieldMap()
    ]);
    return buildScope(ctx, prefs, ov.includeSelf, memberIds, contacts, fieldMap);
  }

  function buildScope(ctx, prefs, withSelf, memberIds, contacts, fieldMap) {
    if (!fieldMap) {
      throw fieldError('没探测到工时字段：云效里至少要有一个工作项，也可以到设置页手动指定字段 identifier。');
    }

    const missing = [];
    if (!fieldMap.estimated || !fieldMap.estimated.id) missing.push('预计工时');
    if (!fieldMap.actual || !fieldMap.actual.id) missing.push('实际工时');
    const fieldWarn = missing.length
      ? '未识别到「' + missing.join('」「') + '」字段，相关数字按 0 计算。可到设置页手动指定字段 identifier。'
      : '';

    const meId = String((ctx && ctx.userId) || '');
    if (!meId) throw new Error('未取到当前用户');
    let includeSelf = withSelf === undefined
      ? (!prefs || prefs.includeSelf !== false)
      : !!withSelf;
    const members = [];
    if (includeSelf) members.push({ id: meId, name: (ctx && ctx.name) || '我', self: true });
    const ids = [...new Set((memberIds || []).map(String))];
    ids.forEach(function (uid) {
      if (!uid || uid === meId) return;
      const c = contacts[uid] || {};
      members.push({ id: uid, name: c.name || uid });
    });
    // 本地状态如果意外变成“不含自己 + 没有同事”，兜回只看自己，避免发出空成员查询。
    if (!members.length) {
      includeSelf = true;
      members.push({ id: meId, name: (ctx && ctx.name) || '我', self: true });
    }

    return {
      ctx: ctx,
      prefs: prefs || {},
      includeSelf: includeSelf,
      memberIds: ids,
      contacts: contacts || {},
      fieldMap: fieldMap,
      fieldWarn: fieldWarn,
      members: members
    };
  }

  function dateField(scope, dateBasis) {
    const basisKey = dateBasis === 'planStart' ? 'planStart' : 'planEnd';
    const field = scope && scope.fieldMap && scope.fieldMap[basisKey];
    if (!field || !field.id) {
      throw fieldError('没识别到「' + (basisKey === 'planStart' ? '计划开始时间' : '计划完成时间') + '」字段，请到设置页手动指定后重试。');
    }
    return field;
  }

  function cacheKey(scope, opts) {
    const o = opts || {};
    const fm = (scope && scope.fieldMap) || {};
    const fieldSig = ['estimated', 'actual', 'planStart', 'planEnd'].map(function (k) {
      return String((fm[k] && fm[k].id) || '');
    });
    const members = ((scope && scope.members) || []).map(function (m) { return String(m.id); }).sort();
    return JSON.stringify([
      'v2',
      String(scope && scope.ctx && scope.ctx.orgId || ''),
      String(scope && scope.ctx && scope.ctx.userId || ''),
      members,
      String(o.dateBasis || 'planEnd'),
      String(o.start || ''),
      String(o.end || ''),
      o.excludeCancelled === false ? '0' : '1',
      fieldSig
    ]);
  }

  function complete(snapshot) {
    return !!(snapshot && Array.isArray(snapshot.rows) && !snapshot.truncated &&
      !(snapshot.memberErrors && snapshot.memberErrors.length));
  }

  // 仅使用完整覆盖的同口径月快照，跨月缺任何一段都交回原区间查询。
  function fromMonths(all, scope, opts) {
    const { start, end, dateBasis = 'planEnd' } = opts;
    let date = U.parseYMD(start);
    if (!date || !end || start > end) return null;
    const months = [];
    while (true) {
      const first = U.toYMD(new Date(date.getFullYear(), date.getMonth(), 1));
      date = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const last = U.toYMD(U.addDays(date, -1));
      if (start === first && end === last) return null;
      const key = cacheKey(scope, { ...opts, start: first, end: last });
      const month = all[key];
      if (!complete(month) || month.rows.some(row => !row.id || !row.date || row.date < first || row.date > last)) return null;
      months.push(month);
      if (last >= end) break;
      // 实际完成的候选计划日期窗口随区间变化，跨月拼接不能保证覆盖。
      if (dateBasis === 'finishTime') return null;
    }
    const lower = U.toYMD(U.addDays(start, -FINISH_PAD_DAYS));
    const upper = U.toYMD(U.addDays(end, FINISH_PAD_DAYS));
    const byId = new Map();
    for (const month of months) {
      for (const row of month.rows) {
        if (row.date < start || row.date > end) continue;
        if (dateBasis === 'finishTime') {
          if (!row.planEnd) return null;
          if (row.planEnd < lower || row.planEnd > upper) continue;
        }
        if (byId.has(row.id)) return null; // 不同时间同步的两个月出现同一任务，需重新核对归属。
        byId.set(row.id, row);
      }
    }
    return {
      start, end, dateBasis, savedAt: Math.min(...months.map(m => m.savedAt)),
      rows: [...byId.values()], memberErrors: [], truncated: false, fromMonth: true
    };
  }

  function selectSnapshot(all, scope, opts) {
    const key = cacheKey(scope, opts);
    const exact = all[key];
    const monthly = fromMonths(all, scope, opts);
    const hit = monthly && (!complete(exact) || monthly.savedAt > exact.savedAt) ? monthly : exact;
    if (!hit || !Array.isArray(hit.rows)) return null;
    return { ...hit, cacheKey: key };
  }

  async function readSnapshot(scope, opts) {
    dateField(scope, opts.dateBasis);
    return selectSnapshot(await NS.store.getRangeSnapshots(), scope, opts);
  }

  function fetchMember(scope, memberId, fieldId, start, end, startPage, signal, onProgress) {
    if (signal) signal.throwIfAborted();
    // 不同统计入口可共用同一成员的分页请求，归集和过滤仍由各自的区间快照处理。
    const ctx = scope.ctx || {};
    const key = JSON.stringify([ctx.orgId, ctx.userId, memberId, fieldId, start, end, startPage]);
    let request = memberInFlight.get(key);
    if (!request || request.controller.signal.aborted) {
      const controller = new AbortController();
      const listeners = new Set();
      request = { controller: controller, listeners: listeners };
      const current = request;
      request.promise = Promise.resolve().then(function () {
        controller.signal.throwIfAborted();
        return NS.api.listWorkitems({
          spaceType: 'User',
          spaceIdentifier: memberId,
          scope: 'personal',
          category: '',
          conditionGroups: [[
            NS.api.cond.user('assignedTo', [memberId]),
            NS.api.cond.dateBetween(fieldId, start, end)
          ]],
          orderBy: { fieldIdentifier: fieldId, order: 'desc', className: 'date', format: 'input' },
          pageSize: PAGE_SIZE,
          maxPages: MAX_PAGES,
          startPage,
          signal: controller.signal,
          onProgress: function (loaded, total, items, page) {
            listeners.forEach(function (listener) {
              try { listener(loaded, total, items, page); } catch (e) { /* 一个入口的进度渲染不影响其它入口 */ }
            });
          }
        });
      }).finally(function () {
        if (memberInFlight.get(key) === current) memberInFlight.delete(key);
      });
      memberInFlight.set(key, request);
    }

    return new Promise(function (resolve, reject) {
      function release() {
        request.listeners.delete(onProgress);
        if (signal) signal.removeEventListener('abort', cancel);
      }
      function cancel() {
        release();
        // 切换区间只取消自己的等待，其它入口还在用时继续查。
        if (!request.listeners.size) request.controller.abort();
        reject(signal.reason);
      }
      request.listeners.add(onProgress);
      if (signal) signal.addEventListener('abort', cancel, { once: true });
      request.promise.then(function (result) {
        release();
        resolve(result);
      }, function (error) {
        release();
        reject(error);
      });
    });
  }

  function progressOf(draft, total) {
    const records = Object.values(draft.records);
    return {
      done: records.filter(record => record.done).length, total,
      loaded: records.reduce((sum, record) => sum + record.count, 0)
    };
  }

  async function fetchSnapshot(scope, opts) {
    const o = opts || {};
    const { signal, dateBasis = 'planEnd', start, end } = o;
    if (signal) signal.throwIfAborted();
    if (!start || !end || start > end) throw new Error('统计日期范围无效');
    const field = dateField(scope, dateBasis);
    const byFinish = dateBasis === 'finishTime';
    const qStart = byFinish ? U.toYMD(U.addDays(start, -FINISH_PAD_DAYS)) : start;
    const qEnd = byFinish ? U.toYMD(U.addDays(end, FINISH_PAD_DAYS)) : end;
    const members = scope.members || [];
    const draft = o.draft || { startedAt: Date.now(), records: {} };
    const records = draft.records;
    const normalize = function (items) {
      const rows = NS.stats.normalize(items, scope.fieldMap, {
        dateBasis, excludeCancelled: o.excludeCancelled !== false
      });
      return byFinish ? rows.filter(r => r.date && r.date >= start && r.date <= end) : rows;
    };
    const progress = function () {
      if (o.onProgress) o.onProgress(progressOf(draft, members.length));
    };
    progress();
    async function queryMember(member) {
      if (signal) signal.throwIfAborted();
      const id = '@' + member.id;
      const previous = records[id];
      if (previous && previous.done) return previous;
      // 同一轮个人和小组同步的成员顺序可能不同。已完成的成员也只取一次。
      if (o.batch && o.batch.has(id)) {
        records[id] = o.batch.get(id);
        progress();
        return records[id];
      }
      const startPage = previous ? previous.nextPage : 1;
      const prefix = previous ? previous.rows : [];
      const result = await fetchMember(scope, member.id, field.id, qStart, qEnd, startPage, signal,
        function (count, total, items, page) {
          // 只存连续完整的分页。中途加入共享请求的监听者不能跳过未收到的前几页。
          const last = records[id];
          if (count < total && (!previous || previous.total === total) &&
              page < MAX_PAGES && page === (last ? last.nextPage : 1) &&
              Array.isArray(items) && items.length === PAGE_SIZE) {
            records[id] = {
              nextPage: page + 1, count, total, rows: (last ? last.rows : []).concat(normalize(items))
            };
            if (o.checkpoint) o.checkpoint();
            progress();
          }
        });
      if (signal) signal.throwIfAborted();
      // 暂停期间列表增删会移动页边界。总数变化或页间重复时只重查该成员。
      if (previous) {
        const known = new Set(prefix.map(row => row.id));
        if (previous.total !== result.total || result.items.some(item => known.has(String(item.identifier)))) {
          delete records[id];
          return queryMember(member);
        }
      }
      const record = {
        done: true, truncated: !!result.truncated,
        count: (startPage - 1) * PAGE_SIZE + result.items.length,
        rows: prefix.concat(normalize(result.items))
      };
      records[id] = record;
      if (o.batch && !record.truncated) o.batch.set(id, record);
      if (o.checkpoint) o.checkpoint();
      progress();
      return record;
    }
    const results = await U.pmap(members, queryMember, o.concurrency || CONCURRENCY);
    if (signal) signal.throwIfAborted();

    const rows = new Map();
    const memberErrors = [];
    let truncated = false;
    results.forEach(function (result, i) {
      if (!result || result.__error) {
        memberErrors.push({
          id: members[i].id, name: members[i].name,
          error: errText(result && result.__error)
        });
        return;
      }
      if (result.truncated) truncated = true;
      for (const row of result.rows) {
        if (row.id && !rows.has(row.id)) rows.set(row.id, row);
      }
    });
    if (memberErrors.length && memberErrors.length === members.length) {
      throw new Error(memberErrors[0].error);
    }

    const key = cacheKey(scope, o);
    const snapshot = {
      savedAt: isFinite(Number(o.now)) ? Number(o.now) : Date.now(),
      start, end, dateBasis, rows: [...rows.values()], truncated, memberErrors
    };
    // 不完整结果仅供本次界面提示，不能覆盖上次完整查询或成为其它区间的数据源。
    if (!complete(snapshot)) return { ...snapshot, cacheKey: key };
    if (o.beforeSave) await o.beforeSave();
    if (signal) signal.throwIfAborted();
    const saved = await NS.store.setRangeSnapshot(key, snapshot, draft.startedAt, o.resume);
    return { ...saved, cacheKey: key };
  }

  // 同一区间的面板、合计条、自动同步共享整轮查询。手动暂停作用于整轮，关闭面板只退出自己的订阅。
  async function loadSnapshot(scope, opts, cached) {
    const { signal, force, onProgress } = opts;
    const key = cacheKey(scope, opts);
    const [hit, pending] = await Promise.all([
      cached === undefined ? NS.rangeData.readSnapshot(scope, opts) : cached,
      NS.store.getRangeProgress()
    ]);
    const prior = pending[key];
    if (signal && signal.reason !== 'pause') signal.throwIfAborted();
    if (!force && hit && !(prior && prior.paused) && !(signal && signal.aborted)) return { snapshot: hit };

    let job = queries.get(key);
    if (!job || (job.controller.signal.aborted && job.controller.signal.reason !== 'pause')) {
      job = { controller: new AbortController(), listeners: new Set() };
      queries.set(key, job);
    }
    const listener = { onProgress };
    job.listeners.add(listener);
    function cancel() {
      job.listeners.delete(listener);
      if (!job.listeners.size || signal.reason === 'pause') job.controller.abort(signal.reason);
    }
    if (signal && signal.aborted) cancel();
    else if (signal) signal.addEventListener('abort', cancel, { once: true });
    if (!job.promise) {
      job.promise = runQuery(scope, key, hit, prior, {
        ...opts, signal: job.controller.signal,
        onProgress(progress) {
          for (const client of job.listeners) {
            if (!client.onProgress) continue;
            try { client.onProgress(progress); }
            catch (error) { console.warn('[YXWT] 更新查询进度失败'); }
          }
        }
      }).finally(function () {
        if (queries.get(key) === job) queries.delete(key);
      });
    }
    try {
      const result = await job.promise;
      if (signal && signal.reason !== 'pause') signal.throwIfAborted();
      return result;
    } finally {
      job.listeners.delete(listener);
      if (signal) signal.removeEventListener('abort', cancel);
    }
  }

  async function runQuery(scope, key, hit, prior, opts) {
    const { signal, force, resume, background } = opts;
    const stopped = () => signal && signal.aborted && signal.reason === 'pause';
    const draft = prior && (prior.paused || resume || !force || background)
      ? prior : { startedAt: Date.now(), records: {} };
    const paused = (error, partial) => ({
      paused: true, progress: progressOf(draft, scope.members.length),
      snapshot: hit || partial || null, error
    });
    if (prior && prior.paused && !resume) return paused(prior.error ? new Error(prior.error) : null);

    // 节流落盘，暂停或请求失败时立即保存最后一页。断点与完整快照分开存。
    let timer;
    function checkpoint() {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        NS.store.saveRangeProgress(key, draft, resume).catch(() => console.warn('[YXWT] 保存查询进度失败'));
      }, 250);
    }
    draft.paused = false;
    delete draft.error;
    let error = null;
    let partial = null;
    let committing = false;
    try {
      const result = await NS.rangeData.fetchSnapshot(scope, {
        ...opts, draft, checkpoint, beforeSave: async function () {
          clearTimeout(timer);
          committing = true;
          if (opts.beforeSave) await opts.beforeSave();
        }
      });
      if (complete(result)) return { snapshot: result };
      partial = result;
      if (result.truncated) {
        clearTimeout(timer);
        await NS.store.discardRangeProgress(key, draft.startedAt);
        return { snapshot: hit || result, error: new Error('结果已截断，请缩小日期范围后查询。') };
      }
      error = new Error(result.memberErrors.length + ' 位成员查询失败，' + result.memberErrors[0].error);
    } catch (e) {
      if (committing && !stopped()) {
        await NS.store.discardRangeProgress(key, draft.startedAt);
        throw e;
      }
      if (signal && signal.aborted && !stopped()) throw e;
      if (!stopped()) error = e;
    } finally {
      clearTimeout(timer);
    }
    draft.paused = stopped() || !background;
    if (error) draft.error = errText(error);
    await NS.store.saveRangeProgress(key, draft, resume);
    return paused(error, partial);
  }

  function refreshThisMonthIfNeeded(scope, prefs, options) {
    const o = options || {};
    const range = currentMonthRange();
    const query = {
      start: range.start, end: range.end,
      dateBasis: (prefs && prefs.dateBasis) || 'planEnd',
      excludeCancelled: !prefs || prefs.excludeCancelled !== false
    };
    const key = cacheKey(scope, query);
    if (monthInFlight[key]) return monthInFlight[key];
    const now = isFinite(Number(o.now)) ? Number(o.now) : Date.now();
    const task = readSnapshot(scope, query).then(async function (hit) {
      const age = now - Number(hit && hit.savedAt);
      if (complete(hit) && isSameLocalDay(hit.savedAt, now) && age >= 0 && age < SYNC_MINUTES * 60000) {
        return { range, query, snapshot: hit, refreshed: false, error: null };
      }
      try {
        const result = await loadSnapshot(scope, {
          ...o, ...query, now, force: true, background: true
        }, hit);
        return { range, query, ...result, refreshed: !result.paused && !result.error, error: result.error || null };
      } catch (error) {
        return { range, query, snapshot: hit || null, refreshed: false, error };
      }
    }).finally(function () { delete monthInFlight[key]; });
    monthInFlight[key] = task;
    return task;
  }

  async function runSync() {
    const prefs = await NS.store.getPrefs();
    if (prefs.autoSync === false) return;
    // 页面能探测字段。无云效标签时 worker 仅沿用已确认账号的映射，无法验证就不查。
    const ctx = NS.detect ? await NS.detect.context(true) : await NS.store.getContext();
    if (!ctx || !ctx.userId || !ctx.orgId || ctx.stale) return;
    const org = String(ctx.orgId);
    const sameAccount = current => current && String(current.orgId) === org &&
      String(current.userId) === String(ctx.userId);
    if (!NS.detect && !sameAccount(await NS.api.me())) return;
    const [map, members, groups, contacts] = await Promise.all([
      NS.detect ? NS.detect.fieldMap() : NS.store.getFieldMap(org),
      NS.store.getMembers(org), NS.store.getGroups(org), NS.store.getContacts(org)
    ]);
    if (!map) return;
    const personal = buildScope(ctx, prefs, undefined, members, contacts, map);
    const ids = [...new Set(groups.flatMap(group => group.memberIds))];
    const scopes = [personal];
    if (ids.length) scopes.push(buildScope(ctx, prefs, ids.includes(ctx.userId), ids, contacts, map));

    const beforeSave = async function () {
      const [current, settings] = await Promise.all([NS.store.getContext(), NS.store.getPrefs()]);
      if (!sameAccount(current) || settings.autoSync === false) throw new Error('账号或同步设置已变更');
    };
    const batch = new Map();
    const results = await Promise.all(scopes.map(scope =>
      refreshThisMonthIfNeeded(scope, prefs, { beforeSave, batch, concurrency: CONCURRENCY })
    ));
    for (const result of results) {
      if (result.error) console.warn('[YXWT] 本月同步未完成');
    }
    return results;
  }

  let syncing;
  function syncCurrentMonth() {
    if (!syncing) {
      const task = typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request('yxwt-month-sync', { ifAvailable: true }, lock => lock && runSync())
        : runSync();
      syncing = task.finally(function () { syncing = null; });
    }
    return syncing;
  }

  NS.rangeData = {
    SYNC_MINUTES, syncCurrentMonth, loadSnapshot, selectSnapshot,
    FINISH_PAD_DAYS: FINISH_PAD_DAYS,
    rangeFromPrefs: rangeFromPrefs,
    currentMonthRange: currentMonthRange,
    isSameLocalDay: isSameLocalDay,
    resolve: resolve,
    cacheKey: cacheKey,
    readSnapshot: readSnapshot,
    fetchSnapshot: fetchSnapshot,
    refreshThisMonthIfNeeded: refreshThisMonthIfNeeded
  };
})();


  /* ================= src/ui.js ================= */
/**
 * YXWT.ui —— 设计系统层（Shadow DOM + 设计令牌 + 无依赖 DOM 构造）
 *
 * 只提供「壳」和「零件」，不写任何业务逻辑、不发请求、不碰 chrome API。
 *
 * 可用的类名词汇（panel / summarybar 直接用这些，不必再写样式）：
 *   壳     .yx-mask .yx-panel .yx-head .yx-body .yx-foot
 *   排版   .yx-row .yx-sec .yx-sec-h .yx-card .yx-grow .yx-sep .yx-title .yx-sub .yx-link
 *   控件   .yx-btn(.is-primary/.is-danger/.is-ghost/.is-sm/.is-icon/.is-on)
 *          .yx-seg > button(.is-on)  .yx-input(.is-num) .yx-select .yx-checkbox .yx-label
 *   数据   .yx-stats > .yx-stat(.is-ok/.is-warn/.is-danger) > .yx-stat-k/.yx-stat-v/.yx-stat-u/.yx-stat-h
 *          .yx-tabs > .yx-tab(.is-on)
 *          .yx-bars > .yx-barrow > .yx-barname/.yx-bartrack>.yx-barfill/.yx-barval
 *          .yx-heat > .yx-heat-hd + .yx-heat-wk > .yx-heat-c(.lv0..lv4/.is-weekend/.is-deficit/.is-on)
 *          .yx-tablewrap > table.yx-table（th.is-sortable/.is-asc/.is-desc，td.num，tr.is-dirty）
 *   零碎   .yx-chip(.is-on) .yx-avatar .yx-tag(.is-ok/.is-warn/.is-danger/.is-accent)
 *          .yx-empty .yx-spin .yx-progress>i .yx-diff .yx-sumbar>.yx-sumbar-in>.yx-metric
 *   文字   .yx-num .yx-dim .yx-ok .yx-warn .yx-danger .yx-acc .yx-mono .yx-ellipsis .yx-hide
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // 所有浮层的 z-index 基准；云效自身最高约 1000，这里直接顶到 int32 上限附近
  const Z_BASE = 2147483000;

  /* ------------------------------------------------------------------ *
   * 1. 设计令牌
   * ------------------------------------------------------------------ */

  const LIGHT_TOKENS = [
    'color-scheme: only light !important;',
    '--yx-bg:#f1f5f3;',
    '--yx-surface:#ffffff;',
    '--yx-surface-2:#edf3f0;',
    '--yx-border:#dce7e2;',
    '--yx-border-strong:#bccfc7;',
    '--yx-text:#182c28;',
    '--yx-text-dim:#526c64;',
    '--yx-accent:#086f61;',
    '--yx-accent-2:#075d52;',
    '--yx-accent-soft:rgba(8,111,97,.11);',
    '--yx-on-accent:#ffffff;',
    '--yx-ok:#1a9c62;',
    '--yx-warn:#c9781f;',
    '--yx-danger:#d34747;',
    '--yx-on-danger:#ffffff;',
    '--yx-overlay:rgba(22,28,44,.42);',
    '--yx-radius:10px;',
    '--yx-radius-sm:7px;',
    '--yx-shadow:0 1px 2px rgba(18,25,42,.06), 0 10px 24px -12px rgba(18,25,42,.28);',
    '--yx-shadow-lg:0 24px 64px -16px rgba(15,22,40,.34), 0 2px 6px rgba(15,22,40,.08);'
  ].join('');

  const DARK_TOKENS = [
    'color-scheme: only dark !important;',
    '--yx-bg:#111b1a;',
    '--yx-surface:#182623;',
    '--yx-surface-2:#243530;',
    '--yx-border:#30433d;',
    '--yx-border-strong:#48635a;',
    '--yx-text:#e5f0ec;',
    '--yx-text-dim:#a5bfb5;',
    '--yx-accent:#6be0c1;',
    '--yx-accent-2:#9aebd5;',
    '--yx-accent-soft:rgba(107,224,193,.14);',
    '--yx-on-accent:#0b211b;',
    '--yx-ok:#33b87b;',
    '--yx-warn:#dda250;',
    '--yx-danger:#ef7069;',
    '--yx-on-danger:#0b211b;',
    '--yx-overlay:rgba(5,8,14,.62);',
    '--yx-radius:10px;',
    '--yx-radius-sm:7px;',
    '--yx-shadow:0 1px 2px rgba(0,0,0,.4), 0 10px 24px -12px rgba(0,0,0,.6);',
    '--yx-shadow-lg:0 24px 64px -16px rgba(0,0,0,.72), 0 2px 6px rgba(0,0,0,.4);'
  ].join('');

  const FONTS = [
    '--yx-font:-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", system-ui, "Segoe UI", sans-serif;',
    '--yx-mono:ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;'
  ].join('');

  /* ------------------------------------------------------------------ *
   * 2. 样式表
   * ------------------------------------------------------------------ */

  const BASE_CSS = `
/* ---- 基础 ---- */
:host{
  all: initial;               /* 切断云效页面的继承（字号/行高/颜色），先重置再定义 */
  display:block;
  ` + FONTS + LIGHT_TOKENS + `
  font-family:var(--yx-font) !important;
  font-size:13px !important;
  line-height:1.5 !important;
  color:var(--yx-text) !important; /* 与 color-scheme 一起覆盖 HOST_STYLE 的 all:initial */
  -webkit-font-smoothing:antialiased;
  text-rendering:optimizeLegibility;
}
`;

  const THEME_CSS = `
@media (prefers-color-scheme: dark){
  :host(:not([data-theme="light"])){` + DARK_TOKENS + `}
}
:host([data-theme="dark"]){` + DARK_TOKENS + `}
:host([data-theme="light"]){` + LIGHT_TOKENS + `}
`;

  const COMPONENT_CSS = `
*,*::before,*::after{box-sizing:border-box;}
button,input,select,textarea{font:inherit;color:inherit;}
:focus-visible{outline:2px solid var(--yx-accent);outline-offset:2px;border-radius:4px;}
::-webkit-scrollbar{width:10px;height:10px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:var(--yx-border-strong);border-radius:99px;border:3px solid transparent;background-clip:content-box;}
::-webkit-scrollbar-thumb:hover{background:var(--yx-text-dim);background-clip:content-box;}

/* ---- 文字工具 ---- */
.yx-num{font-variant-numeric:tabular-nums;}
.yx-mono{font-family:var(--yx-mono);font-size:12px;}
.yx-dim{color:var(--yx-text-dim);}
.yx-ok{color:var(--yx-ok);}
.yx-warn{color:var(--yx-warn);}
.yx-danger{color:var(--yx-danger);}
.yx-acc{color:var(--yx-accent);}
.yx-hide{display:none !important;}
.yx-grow{flex:1 1 auto;min-width:0;}
.yx-ellipsis{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
.yx-link{color:var(--yx-accent);text-decoration:none;cursor:pointer;}
.yx-link:hover{text-decoration:underline;}
.yx-ico{flex:none;display:inline-block;vertical-align:-.18em;}
.yx-sep{width:1px;align-self:stretch;background:var(--yx-border);margin:0 2px;}

/* ---- 壳 ---- */
.yx-mask{
  position:fixed;inset:0;z-index:${Z_BASE + 200};
  display:flex;align-items:flex-start;justify-content:center;
  padding:28px 22px;overflow:auto;pointer-events:auto;
  background:var(--yx-overlay);
  animation:yx-fade .14s ease-out;
}
.yx-panel{
  width:100%;max-width:1320px;
  display:flex;flex-direction:column;
  max-height:calc(100vh - 56px);
  background:var(--yx-bg);
  border:1px solid var(--yx-border);
  border-radius:14px;
  box-shadow:var(--yx-shadow-lg);
  overflow:hidden;
  animation:yx-pop .16s cubic-bezier(.2,.8,.3,1);
}
@media (min-width:1020px){ .yx-panel{min-width:960px;} }
@media (max-width:1019px){
  .yx-mask{padding:0;}
  .yx-panel{border:0;border-radius:0;max-height:100vh;height:100vh;}
}
.yx-head{
  display:flex;align-items:center;gap:10px;flex:none;
  padding:12px 16px;background:var(--yx-surface);
  border-bottom:1px solid var(--yx-border);
}
.yx-title{margin:0;font-size:15px;font-weight:650;letter-spacing:.2px;}
.yx-sub{font-size:12px;color:var(--yx-text-dim);}
.yx-body{flex:1 1 auto;min-height:0;overflow:auto;padding:14px 16px 18px;display:flex;flex-direction:column;gap:14px;}
.yx-foot{
  display:flex;align-items:center;gap:8px;flex:none;
  padding:9px 16px;background:var(--yx-surface);
  border-top:1px solid var(--yx-border);
}
.yx-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.yx-sec{display:flex;flex-direction:column;gap:8px;}
.yx-sec-h{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:650;color:var(--yx-text);}
.yx-card{background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:var(--yx-radius);padding:12px 14px;}

/* ---- 按钮 ---- */
.yx-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  height:30px;padding:0 12px;
  border:1px solid var(--yx-border-strong);border-radius:8px;
  background:var(--yx-surface);color:var(--yx-text);
  font-size:13px;line-height:1;white-space:nowrap;cursor:pointer;
  transition:background .12s ease,border-color .12s ease,color .12s ease;
}
.yx-btn:hover{border-color:var(--yx-accent);color:var(--yx-accent);background:var(--yx-accent-soft);}
.yx-btn:active{transform:translateY(.5px);}
.yx-btn:disabled,.yx-btn[disabled]{opacity:.45;cursor:not-allowed;transform:none;border-color:var(--yx-border-strong);color:var(--yx-text);background:var(--yx-surface);}
.yx-btn.is-primary{background:var(--yx-accent);border-color:var(--yx-accent);color:var(--yx-on-accent);font-weight:600;}
.yx-btn.is-primary:hover{background:var(--yx-accent-2);border-color:var(--yx-accent-2);color:var(--yx-on-accent);}
.yx-btn.is-danger{background:var(--yx-danger);border-color:var(--yx-danger);color:var(--yx-on-danger);font-weight:600;}
.yx-btn.is-danger:hover{filter:brightness(1.08);background:var(--yx-danger);border-color:var(--yx-danger);color:var(--yx-on-danger);}
.yx-btn.is-ghost{background:transparent;border-color:transparent;color:var(--yx-text-dim);}
.yx-btn.is-ghost:hover{background:var(--yx-surface-2);color:var(--yx-accent);border-color:transparent;}
.yx-btn.is-on{border-color:var(--yx-accent);color:var(--yx-accent);background:var(--yx-accent-soft);}
.yx-btn.is-sm{height:24px;padding:0 8px;font-size:12px;border-radius:6px;}
.yx-btn.is-icon{width:30px;padding:0;}
.yx-btn.is-icon.is-sm{width:24px;}

/* ---- 分段控件（时间预设） ---- */
.yx-seg{display:inline-flex;gap:2px;padding:2px;background:var(--yx-surface-2);border:1px solid var(--yx-border);border-radius:9px;}
.yx-seg button{
  height:24px;padding:0 10px;border:0;border-radius:7px;
  background:transparent;color:var(--yx-text-dim);font-size:12px;cursor:pointer;white-space:nowrap;
}
.yx-seg button:hover{color:var(--yx-accent);}
.yx-seg button.is-on{background:var(--yx-surface);color:var(--yx-accent);font-weight:600;box-shadow:0 1px 2px rgba(18,25,42,.10);}

/* ---- 表单 ---- */
.yx-label{font-size:12px;color:var(--yx-text-dim);white-space:nowrap;}
.yx-input,.yx-select{
  height:30px;padding:0 8px;min-width:0;
  border:1px solid var(--yx-border-strong);border-radius:8px;
  background:var(--yx-surface);color:var(--yx-text);font-size:13px;
}
.yx-select{padding-right:4px;cursor:pointer;}
.yx-input:focus,.yx-select:focus{outline:none;border-color:var(--yx-accent);box-shadow:0 0 0 3px var(--yx-accent-soft);}
.yx-input.is-num{width:78px;text-align:right;font-variant-numeric:tabular-nums;}
.yx-input::placeholder{color:var(--yx-text-dim);opacity:.75;}
.yx-checkbox{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--yx-text-dim);cursor:pointer;}
.yx-checkbox input{accent-color:var(--yx-accent);width:14px;height:14px;cursor:pointer;}
.yx-search{position:relative;display:inline-flex;align-items:center;}
.yx-search .yx-ico{position:absolute;left:8px;color:var(--yx-text-dim);pointer-events:none;}
.yx-search .yx-input{padding-left:26px;width:220px;}

/* ---- 概览卡 ---- */
.yx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:10px;}
.yx-stat{
  position:relative;overflow:hidden;
  display:flex;flex-direction:column;gap:5px;
  padding:11px 13px 12px;
  background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:var(--yx-radius);
}
.yx-stat::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--yx-accent);opacity:.9;}
.yx-stat.is-ok::before{background:var(--yx-ok);}
.yx-stat.is-warn::before{background:var(--yx-warn);}
.yx-stat.is-danger::before{background:var(--yx-danger);}
.yx-stat-k{font-size:12px;color:var(--yx-text-dim);letter-spacing:.2px;}
.yx-stat-v{font-size:26px;font-weight:600;line-height:1.05;letter-spacing:-.6px;font-variant-numeric:tabular-nums;}
.yx-stat.is-ok .yx-stat-v{color:var(--yx-ok);}
.yx-stat.is-warn .yx-stat-v{color:var(--yx-warn);}
.yx-stat.is-danger .yx-stat-v{color:var(--yx-danger);}
.yx-stat-u{font-size:12px;font-weight:400;color:var(--yx-text-dim);margin-left:3px;letter-spacing:0;}
.yx-stat-h{font-size:11px;color:var(--yx-text-dim);}

/* ---- Tab ---- */
.yx-tabs{display:flex;gap:2px;border-bottom:1px solid var(--yx-border);}
.yx-tab{
  padding:7px 12px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;
  background:none;color:var(--yx-text-dim);font-size:13px;cursor:pointer;
}
.yx-tab:hover{color:var(--yx-text);}
.yx-tab.is-on{color:var(--yx-accent);border-bottom-color:var(--yx-accent);font-weight:600;}

/* ---- 横向条形 ---- */
.yx-bars{display:flex;flex-direction:column;gap:7px;}
.yx-barrow{display:grid;grid-template-columns:minmax(88px,168px) 1fr auto;align-items:center;gap:10px;font-size:12px;}
.yx-barname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.yx-bartrack{height:8px;border-radius:99px;background:var(--yx-surface-2);overflow:hidden;}
.yx-barfill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--yx-accent),var(--yx-accent-2));transition:width .24s ease;}
.yx-barval{min-width:96px;text-align:right;color:var(--yx-text-dim);font-variant-numeric:tabular-nums;}
.yx-barval b{color:var(--yx-text);font-weight:600;}

/* ---- 日历热力图 ---- */
.yx-heat{display:flex;flex-direction:column;gap:5px;}
.yx-heat-hd,.yx-heat-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;}
.yx-heat-hd div{font-size:11px;color:var(--yx-text-dim);text-align:center;padding-bottom:2px;}
.yx-heat-c{
  display:flex;flex-direction:column;justify-content:space-between;gap:4px;
  min-height:54px;padding:6px 8px;
  border:1px solid var(--yx-border);border-radius:var(--yx-radius-sm);
  background:var(--yx-surface);cursor:pointer;text-align:left;
  transition:transform .1s ease,box-shadow .12s ease;
}
.yx-heat-c:hover{transform:translateY(-1px);box-shadow:var(--yx-shadow);}
.yx-heat-c .d{font-size:11px;color:var(--yx-text-dim);}
.yx-heat-c .h{font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1;}
.yx-heat-c.lv0 .h{color:var(--yx-text-dim);font-weight:400;}
.yx-heat-c.lv1{background:color-mix(in srgb, var(--yx-accent) 11%, var(--yx-surface));}
.yx-heat-c.lv2{background:color-mix(in srgb, var(--yx-accent) 24%, var(--yx-surface));}
.yx-heat-c.lv3{background:color-mix(in srgb, var(--yx-accent) 42%, var(--yx-surface));}
.yx-heat-c.lv4{background:color-mix(in srgb, var(--yx-accent) 64%, var(--yx-surface));color:var(--yx-on-accent);}
.yx-heat-c.lv4 .d{color:inherit;opacity:.72;}
.yx-heat-c.is-weekend{background:var(--yx-surface-2);border-style:dashed;}
.yx-heat-c.is-weekend.lv1,.yx-heat-c.is-weekend.lv2,.yx-heat-c.is-weekend.lv3,.yx-heat-c.is-weekend.lv4{border-style:solid;}
.yx-heat-c.is-deficit{border-color:var(--yx-warn);box-shadow:inset 0 0 0 1px var(--yx-warn);}
.yx-heat-c.is-on{outline:2px solid var(--yx-accent);outline-offset:1px;}
.yx-heat-c.is-out{opacity:.42;}
.yx-heat-legend{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--yx-text-dim);}
.yx-heat-legend i{width:12px;height:12px;border-radius:3px;border:1px solid var(--yx-border);display:inline-block;}

/* ---- 表格 ---- */
.yx-tablewrap{
  overflow:auto;max-height:52vh;
  background:var(--yx-surface);
  border:1px solid var(--yx-border);border-radius:var(--yx-radius);
}
.yx-table{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;}
.yx-table th{
  position:sticky;top:0;z-index:1;
  padding:8px 10px;text-align:left;white-space:nowrap;
  background:var(--yx-surface-2);color:var(--yx-text-dim);font-weight:600;font-size:12px;
  border-bottom:1px solid var(--yx-border);
}
.yx-table th.is-sortable{cursor:pointer;user-select:none;}
.yx-table th.is-sortable:hover{color:var(--yx-accent);}
.yx-table th.is-asc,.yx-table th.is-desc{color:var(--yx-accent);}
.yx-table th.is-asc::after{content:" \\2191";}
.yx-table th.is-desc::after{content:" \\2193";}
.yx-table td{padding:6px 10px;border-bottom:1px solid var(--yx-border);vertical-align:middle;}
.yx-table tbody tr:last-child td{border-bottom:0;}
.yx-table tbody tr:hover td{background:var(--yx-surface-2);}
.yx-table tr.is-dirty td{background:var(--yx-accent-soft);}
.yx-table tr.is-dirty:hover td{background:var(--yx-accent-soft);}
.yx-table .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;}
.yx-table .yx-input.is-num{height:24px;width:66px;}
.yx-table td.sn{font-family:var(--yx-mono);font-size:12px;color:var(--yx-text-dim);white-space:nowrap;}
.yx-table td.sub{max-width:420px;}

/* ---- 零碎 ---- */
.yx-chip{
  display:inline-flex;align-items:center;gap:6px;
  height:26px;padding:0 10px;
  border:1px solid var(--yx-border-strong);border-radius:99px;
  background:var(--yx-surface);color:var(--yx-text);font-size:12px;cursor:pointer;white-space:nowrap;
}
.yx-chip:hover{border-color:var(--yx-accent);}
.yx-chip.is-on{border-color:var(--yx-accent);background:var(--yx-accent-soft);color:var(--yx-accent);font-weight:600;}
.yx-avatar{width:18px;height:18px;border-radius:50%;object-fit:cover;background:var(--yx-surface-2);flex:none;}
.yx-tag{
  display:inline-flex;align-items:center;height:20px;padding:0 7px;
  border:1px solid var(--yx-border);border-radius:6px;
  background:var(--yx-surface-2);color:var(--yx-text-dim);font-size:11px;white-space:nowrap;
}
.yx-tag.is-ok{color:var(--yx-ok);border-color:var(--yx-ok);background:transparent;}
.yx-tag.is-warn{color:var(--yx-warn);border-color:var(--yx-warn);background:transparent;}
.yx-tag.is-danger{color:var(--yx-danger);border-color:var(--yx-danger);background:transparent;}
.yx-tag.is-accent{color:var(--yx-accent);border-color:var(--yx-accent);background:transparent;}
.yx-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:30px 16px;color:var(--yx-text-dim);font-size:13px;text-align:center;}
.yx-empty .yx-ico{color:var(--yx-border-strong);}
.yx-spin{
  display:inline-block;width:14px;height:14px;flex:none;
  border:2px solid var(--yx-border-strong);border-top-color:var(--yx-accent);border-radius:50%;
  animation:yx-spin .7s linear infinite;
}
.yx-progress{height:3px;border-radius:99px;background:var(--yx-surface-2);overflow:hidden;}
.yx-progress > i{display:block;height:100%;width:0;background:var(--yx-accent);transition:width .2s ease;}

/* ---- 改动清单（提交前确认用） ---- */
.yx-diff{list-style:none;margin:10px 0 0;padding:0;max-height:38vh;overflow:auto;border:1px solid var(--yx-border);border-radius:8px;}
.yx-diff li{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--yx-border);font-size:12px;color:var(--yx-text);}
.yx-diff li:last-child{border-bottom:0;}
.yx-diff .sn{flex:none;font-family:var(--yx-mono);color:var(--yx-text-dim);}
.yx-diff .sub{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.yx-diff .from{flex:none;color:var(--yx-text-dim);text-decoration:line-through;font-variant-numeric:tabular-nums;}
.yx-diff .to{flex:none;color:var(--yx-accent);font-weight:650;font-variant-numeric:tabular-nums;}

/* ---- 列表页合计条 ---- */
.yx-sumbar{
  position:fixed;left:0;right:0;bottom:0;z-index:${Z_BASE + 100};
  display:flex;justify-content:center;padding:0 12px 12px;pointer-events:none;
}
.yx-sumbar-in{
  pointer-events:auto;
  display:flex;align-items:center;gap:12px;
  height:38px;padding:0 6px 0 14px;max-width:100%;
  background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:99px;
  box-shadow:var(--yx-shadow);font-size:13px;color:var(--yx-text);
  animation:yx-rise .18s ease-out;
}
.yx-metric{display:inline-flex;align-items:baseline;gap:5px;color:var(--yx-text-dim);white-space:nowrap;}
.yx-metric b{font-size:14px;font-weight:650;color:var(--yx-text);font-variant-numeric:tabular-nums;}
.yx-dot{width:3px;height:3px;border-radius:50%;background:var(--yx-border-strong);flex:none;}

/* ---- Toast ---- */
.yx-toasts{
  position:fixed;right:18px;bottom:18px;z-index:${Z_BASE + 600};
  display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none;
}
.yx-toast{
  pointer-events:auto;
  display:flex;align-items:center;gap:8px;
  max-width:min(380px,80vw);padding:9px 12px;
  background:var(--yx-surface);border:1px solid var(--yx-border);border-left:3px solid var(--yx-accent);
  border-radius:9px;box-shadow:var(--yx-shadow);
  font-size:13px;color:var(--yx-text);cursor:pointer;
  animation:yx-rise .16s ease-out;
}
.yx-toast .yx-ico{color:var(--yx-accent);}
.yx-toast.is-success{border-left-color:var(--yx-ok);}
.yx-toast.is-success .yx-ico{color:var(--yx-ok);}
.yx-toast.is-error{border-left-color:var(--yx-danger);}
.yx-toast.is-error .yx-ico{color:var(--yx-danger);}
.yx-toast.is-warn{border-left-color:var(--yx-warn);}
.yx-toast.is-warn .yx-ico{color:var(--yx-warn);}
.yx-toast.is-out{opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease;}
.yx-toast-t{white-space:pre-wrap;word-break:break-word;}

/* ---- 确认弹窗 ---- */
.yx-dlgmask{
  position:fixed;inset:0;z-index:${Z_BASE + 500};
  display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:auto;
  background:var(--yx-overlay);animation:yx-fade .12s ease-out;
}
.yx-dlg{
  width:min(560px,100%);max-height:calc(100vh - 96px);
  display:flex;flex-direction:column;
  color:var(--yx-text);
  background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:12px;
  box-shadow:var(--yx-shadow-lg);animation:yx-pop .16s cubic-bezier(.2,.8,.3,1);
}
.yx-dlg-h{display:flex;align-items:center;gap:8px;padding:15px 18px 0;font-size:15px;font-weight:650;color:var(--yx-text);}
.yx-dlg.is-danger .yx-dlg-h .yx-ico{color:var(--yx-danger);}
.yx-dlg-b{padding:9px 18px 2px;overflow:auto;font-size:13px;line-height:1.65;color:var(--yx-text-dim);
  white-space:pre-wrap;word-break:break-word;}
.yx-dlg-b strong,.yx-dlg-b b{color:var(--yx-text);}
.yx-dlg-f{display:flex;justify-content:flex-end;gap:8px;padding:14px 18px 16px;}

/* ---- 任务状态筛选 ---- */
.yx-scope-trigger{max-width:190px;font-size:12px;padding-inline:10px;}
.yx-scope-modes{width:100%;margin:4px 0 8px;}
.yx-scope-modes button{flex:1;height:31px;padding-inline:4px;}
.yx-scope-tools{margin:14px 0 6px;}
.yx-scope-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:6px;}
.yx-scope-list label{display:flex;gap:8px;align-items:center;padding:8px 10px;cursor:pointer;
  color:var(--yx-text);border:1px solid var(--yx-border);border-radius:8px;overflow-wrap:anywhere;}
.yx-scope-list label:hover,.yx-scope-list label:focus-within{border-color:var(--yx-accent);}
.yx-scope-list label:has(:checked){background:var(--yx-accent-soft);border-color:var(--yx-accent);}
.yx-scope-list input{margin:0;accent-color:var(--yx-accent);width:15px;height:15px;flex:none;}
.yx-scope-list .yx-num{margin-left:auto;color:var(--yx-text-dim);font-size:12px;}
.yx-scope-note{margin-top:12px;font-size:12px;}

/* ---- 动效 ---- */
@keyframes yx-spin{to{transform:rotate(360deg);}}
@keyframes yx-fade{from{opacity:0;}to{opacity:1;}}
@keyframes yx-pop{from{opacity:0;transform:translateY(-6px) scale(.985);}to{opacity:1;transform:none;}}
@keyframes yx-rise{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:none;}}
@media (prefers-reduced-motion: reduce){
  *{animation-duration:.01ms !important;transition-duration:.01ms !important;}
}
`;

  const CSS = BASE_CSS + THEME_CSS + COMPONENT_CSS;

  // host 元素本身在 Shadow DOM 之外，会被云效的全局 CSS 命中，所以全部 !important 钉死。
  // 尺寸 0 + position:fixed：自身不参与页面布局，内部 fixed 浮层照常按视口定位。
  const HOST_STYLE = [
    'all:initial !important',
    'position:fixed !important',
    'top:0 !important',
    'left:0 !important',
    'width:0 !important',
    'height:0 !important',
    'margin:0 !important',
    'padding:0 !important',
    'border:0 !important',
    'display:block !important',
    'visibility:visible !important',
    'opacity:1 !important',
    'z-index:' + Z_BASE + ' !important'
  ].join(';') + ';';

  /* ------------------------------------------------------------------ *
   * 3. h() —— 极简 createElement
   * ------------------------------------------------------------------ */

  function normalizeClass(v) {
    if (Array.isArray(v)) {
      return v.filter(function (x) { return x; }).join(' ');
    }
    if (v && typeof v === 'object') {
      return Object.keys(v).filter(function (k) { return v[k]; }).join(' ');
    }
    return v == null ? '' : String(v);
  }

  function setStyle(el, v) {
    if (typeof v === 'string') { el.style.cssText = v; return; }
    if (!v || typeof v !== 'object') return;
    Object.keys(v).forEach(function (k) {
      const val = v[k];
      if (val == null || val === false) return;
      if (k.indexOf('--') === 0 || k.indexOf('-') > 0) {
        el.style.setProperty(k, String(val));
      } else {
        el.style[k] = typeof val === 'number' ? String(val) : val;
      }
    });
  }

  function setAttr(el, k, v) {
    if (v == null || v === false) { el.removeAttribute(k); return; }
    el.setAttribute(k, v === true ? '' : String(v));
  }

  const DIRECT_PROPS = {
    value: 1, checked: 1, disabled: 1, title: 1, selected: 1,
    placeholder: 1, type: 1, id: 1, htmlFor: 1, readOnly: 1, multiple: 1, tabIndex: 1
  };

  function applyProps(el, props) {
    if (!props) return;
    Object.keys(props).forEach(function (key) {
      const v = props[key];
      if (v === undefined) return;
      // 安全红线：不提供任何写 innerHTML 的入口
      if (key === 'html' || key === 'innerHTML') {
        console.warn('[YXWT.ui] h() 不支持 html 属性（安全），已忽略');
        return;
      }
      if (key === 'class' || key === 'className') { el.setAttribute('class', normalizeClass(v)); return; }
      if (key === 'style') { setStyle(el, v); return; }
      if (key === 'text') { el.textContent = v == null ? '' : String(v); return; }
      if (key === 'dataset') {
        if (v && typeof v === 'object') {
          Object.keys(v).forEach(function (k) {
            if (v[k] != null) { el.dataset[k] = String(v[k]); }
          });
        }
        return;
      }
      if (key === 'attrs') {
        if (v && typeof v === 'object') {
          Object.keys(v).forEach(function (k) { setAttr(el, k, v[k]); });
        }
        return;
      }
      if (key.length > 2 && key.slice(0, 2) === 'on') {
        // onClick / onInput / ['fn', options] 都支持
        const handler = Array.isArray(v) ? v[0] : v;
        const opts = Array.isArray(v) ? v[1] : undefined;
        if (typeof handler === 'function') {
          el.addEventListener(key.slice(2).toLowerCase(), handler, opts);
        }
        return;
      }
      if (v === null) { setAttr(el, key, null); return; }
      if (DIRECT_PROPS[key] === 1 || key in el) {
        try { el[key] = v; return; } catch (e) { /* 只读属性时退回 attribute */ }
      }
      setAttr(el, key, v);
    });
  }

  function appendChildren(parent, children) {
    if (children == null || children === false || children === true) return;
    if (Array.isArray(children)) {
      children.forEach(function (c) { appendChildren(parent, c); });
      return;
    }
    if (children instanceof Node) { parent.appendChild(children); return; }
    parent.appendChild(document.createTextNode(String(children)));
  }

  function h(tag, props) {
    const el = document.createElement(tag);
    applyProps(el, props);
    for (let i = 2; i < arguments.length; i++) {
      appendChildren(el, arguments[i]);
    }
    return el;
  }

  function frag() {
    const f = document.createDocumentFragment();
    for (let i = 0; i < arguments.length; i++) {
      appendChildren(f, arguments[i]);
    }
    return f;
  }

  function clear(node) {
    if (!node) return node;
    while (node.firstChild) { node.removeChild(node.firstChild); }
    return node;
  }

  /* ------------------------------------------------------------------ *
   * 4. 图标（全部内联 SVG，24x24 线稿，绝不用 emoji）
   * ------------------------------------------------------------------ */

  const ICONS = {
    calendar: [
      ['rect', { x: 3, y: 5, width: 18, height: 16, rx: 2.5 }],
      ['path', { d: 'M8 2.8v4M16 2.8v4M3 10.2h18' }]
    ],
    refresh: [
      ['path', { d: 'M20.5 4v5.2h-5.2' }],
      ['path', { d: 'M3.5 20v-5.2h5.2' }],
      ['path', { d: 'M5.2 9.2A7.6 7.6 0 0 1 18.7 7.4l1.8 1.8' }],
      ['path', { d: 'M18.8 14.8A7.6 7.6 0 0 1 5.3 16.6l-1.8-1.8' }]
    ],
    download: [
      ['path', { d: 'M12 3.2v11.6' }],
      ['path', { d: 'M7 10.2 12 15.2l5-5' }],
      ['path', { d: 'M4.2 19.4h15.6' }]
    ],
    copy: [
      ['rect', { x: 9, y: 9, width: 11.5, height: 11.5, rx: 2.4 }],
      ['path', { d: 'M15 5.6V5A1.8 1.8 0 0 0 13.2 3.2H5.3A1.8 1.8 0 0 0 3.5 5v7.9A1.8 1.8 0 0 0 5.3 14.7H6' }]
    ],
    close: [
      ['path', { d: 'M6 6 18 18M18 6 6 18' }]
    ],
    gear: [
      ['circle', { cx: 12, cy: 12, r: 6.2 }],
      ['circle', { cx: 12, cy: 12, r: 2.6 }],
      ['path', {
        d: 'M18.2 12L20.8 12M16.38 7.62L18.22 5.78M12 5.8L12 3.2M7.62 7.62L5.78 5.78' +
          'M5.8 12L3.2 12M7.62 16.38L5.78 18.22M12 18.2L12 20.8M16.38 16.38L18.22 18.22',
        'stroke-width': 2.2
      }]
    ],
    search: [
      ['circle', { cx: 10.5, cy: 10.5, r: 6.6 }],
      ['path', { d: 'M15.4 15.4 20.6 20.6' }]
    ],
    chart: [
      ['path', { d: 'M3.6 3.4v17h17' }],
      ['path', { d: 'M7.6 20.4v-6.6M12.4 20.4V8.8M17.2 20.4V5.2', 'stroke-width': 2.6 }]
    ],
    users: [
      ['circle', { cx: 9.2, cy: 8.2, r: 3.7 }],
      ['path', { d: 'M2.6 20.4a6.6 6.6 0 0 1 13.2 0' }],
      ['path', { d: 'M16.2 4.9a3.7 3.7 0 0 1 0 6.6' }],
      ['path', { d: 'M17.6 14.2a6.6 6.6 0 0 1 3.8 6.2' }]
    ],
    clock: [
      ['circle', { cx: 12, cy: 12, r: 8.6 }],
      ['path', { d: 'M12 6.9V12l3.4 2.1' }]
    ],
    alert: [
      ['path', { d: 'M12 3.6 21.4 20H2.6z' }],
      ['path', { d: 'M12 9.8v4.4' }],
      ['circle', { cx: 12, cy: 17.2, r: .95, fill: 'currentColor', stroke: 'none' }]
    ],
    check: [
      ['path', { d: 'm4.6 12.6 4.8 4.8 10-10.8' }]
    ],
    plus: [
      ['path', { d: 'M12 5v14M5 12h14' }]
    ],
    minus: [
      ['path', { d: 'M5 12h14' }]
    ],
    chevron: [
      ['path', { d: 'm7 10 5 5 5-5' }]
    ],
    external: [
      ['path', { d: 'M14 4.2h5.8V10' }],
      ['path', { d: 'M19.4 4.6 11 13' }],
      ['path', { d: 'M18.4 14.2v4.2a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2h4.2' }]
    ],
    trash: [
      ['path', { d: 'M4.4 6.6h15.2' }],
      ['path', { d: 'M9.4 6.6V4.8a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4v1.8' }],
      ['path', { d: 'M6.4 6.6 7.3 19.2a1.6 1.6 0 0 0 1.6 1.4h6.2a1.6 1.6 0 0 0 1.6-1.4l.9-12.6' }]
    ],
    info: [
      ['circle', { cx: 12, cy: 12, r: 8.6 }],
      ['path', { d: 'M12 11.2v5.2' }],
      ['circle', { cx: 12, cy: 7.9, r: .95, fill: 'currentColor', stroke: 'none' }]
    ]
  };

  function icon(name, size) {
    const px = size || 16;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'yx-ico');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(px));
    svg.setAttribute('height', String(px));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const spec = ICONS[name];
    if (!spec) return svg;
    spec.forEach(function (item) {
      const node = document.createElementNS(SVG_NS, item[0]);
      const attrs = item[1];
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
      svg.appendChild(node);
    });
    return svg;
  }

  /* ------------------------------------------------------------------ *
   * 5. mount / unmount
   * ------------------------------------------------------------------ */

  const HOSTS = new Map();
  let lastRoot = null;

  function mount(hostId, options) {
    const id = String(hostId || 'yxwt-host');
    const cached = HOSTS.get(id);
    if (cached && cached.host.isConnected && cached.host.shadowRoot) {
      lastRoot = cached.root;
      return cached;
    }
    let host = document.getElementById(id);
    // 同名节点不是我们建的（云效自己的元素）就别碰，另建一个
    if (host && !host.hasAttribute('data-yxwt')) { host = null; }
    if (!host) {
      host = document.createElement('div');
      host.id = id;
    }
    host.setAttribute('data-yxwt', '');
    host.style.cssText = HOST_STYLE;
    if (options && options.modal) host.style.setProperty('z-index', String(Z_BASE + 100), 'important');
    // 挂在 documentElement 上而不是 body：云效会重建 body 子树
    if (host.parentNode !== document.documentElement) {
      document.documentElement.appendChild(host);
    }
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    if (!root.querySelector('style[data-yxwt-css]')) {
      const style = document.createElement('style');
      style.setAttribute('data-yxwt-css', '');
      style.textContent = CSS;
      root.insertBefore(style, root.firstChild);
    }
    const rec = { host: host, root: root };
    HOSTS.set(id, rec);
    lastRoot = root;
    return rec;
  }

  function unmount(hostId) {
    const id = String(hostId || 'yxwt-host');
    const rec = HOSTS.get(id);
    HOSTS.delete(id);
    const host = (rec && rec.host) || document.getElementById(id);
    if (host && host.hasAttribute && host.hasAttribute('data-yxwt') && host.parentNode) {
      host.parentNode.removeChild(host);
    }
    if (rec && lastRoot === rec.root) { lastRoot = null; }
  }

  // 主题：'auto' 去掉 data-theme 跟随系统，'light'/'dark' 强制覆盖
  function setTheme(target, theme) {
    const host = resolveHost(target);
    if (!host) return;
    if (theme === 'light' || theme === 'dark') {
      host.setAttribute('data-theme', theme);
    } else {
      host.removeAttribute('data-theme');
    }
  }

  function focusDialog(root, dialog, heading) {
    let previous = document.activeElement;
    while (previous && previous.shadowRoot && previous.shadowRoot.activeElement) {
      previous = previous.shadowRoot.activeElement;
    }
    function onTab(event) {
      if (event.key !== 'Tab' || event.defaultPrevented) return;
      const controls = Array.from(dialog.querySelectorAll(FOCUSABLE + ',summary')).filter(function (node) {
        return node.tabIndex >= 0 && node.getClientRects().length;
      });
      const index = controls.indexOf(root.activeElement);
      const last = controls.length - 1;
      if (index < 0 || (event.shiftKey ? index === 0 : index === last)) {
        event.preventDefault();
        (controls[event.shiftKey ? last : 0] || heading).focus();
      }
    }
    dialog.addEventListener('keydown', onTab);
    heading.focus({ preventScroll: true });
    return function () {
      dialog.removeEventListener('keydown', onTab);
      if (previous && previous.isConnected && previous !== document.body) previous.focus({ preventScroll: true });
    };
  }

  function resolveHost(target) {
    if (!target) return null;
    if (target.host && target.root) return target.host;              // mount() 的返回值
    if (typeof ShadowRoot !== 'undefined' && target instanceof ShadowRoot) return target.host;
    if (target.nodeType === 1) return target;
    if (typeof target === 'string') {
      const rec = HOSTS.get(target);
      return rec ? rec.host : null;
    }
    return null;
  }

  // 浮层 API 允许传 {host,root} / ShadowRoot / 元素 / hostId，统一归一化
  function resolveRoot(target) {
    if (target) {
      if (target.root) return target.root;
      if (typeof ShadowRoot !== 'undefined' && target instanceof ShadowRoot) return target;
      if (target.nodeType === 1 && target.shadowRoot) return target.shadowRoot;
      if (target.nodeType === 1) return target;
      if (typeof target === 'string') {
        const rec = HOSTS.get(target);
        if (rec) return rec.root;
      }
    }
    return lastRoot;
  }

  /* ------------------------------------------------------------------ *
   * 6. Toast
   * ------------------------------------------------------------------ */

  const TOAST_ICON = { info: 'info', success: 'check', error: 'alert', warn: 'alert' };
  const TOAST_MAX = 5;

  function toast(root, msg, type, opts) {
    const r = resolveRoot(root);
    if (!r) return null;
    const o = opts || {};
    const kind = TOAST_ICON[type] ? type : 'info';
    const duration = typeof o.duration === 'number' ? o.duration : 3000;

    let wrap = r.querySelector('.yx-toasts');
    if (!wrap) {
      wrap = h('div', { class: 'yx-toasts' });
      r.appendChild(wrap);
    }

    const el = h('div', {
      class: ['yx-toast', 'is-' + kind],
      attrs: { role: kind === 'error' ? 'alert' : 'status' },
      title: '点击关闭'
    },
      icon(TOAST_ICON[kind], 15),
      h('span', { class: 'yx-toast-t', text: msg == null ? '' : String(msg) })
    );

    let closed = false;
    let timer = 0;
    function close() {
      if (closed) return;
      closed = true;
      if (timer) { clearTimeout(timer); timer = 0; }
      el.classList.add('is-out');
      setTimeout(function () {
        if (el.parentNode) { el.parentNode.removeChild(el); }
        if (wrap && !wrap.firstChild && wrap.parentNode) { wrap.parentNode.removeChild(wrap); }
      }, 200);
    }
    el.addEventListener('click', close);
    el.__yxClose = close;

    wrap.appendChild(el);
    while (wrap.children.length > TOAST_MAX) {
      const first = wrap.firstElementChild;
      if (first && typeof first.__yxClose === 'function') { first.__yxClose(); }
      if (first && first.parentNode) { first.parentNode.removeChild(first); }
    }
    if (duration > 0) { timer = setTimeout(close, duration); }
    return el;
  }

  /* ------------------------------------------------------------------ *
   * 7. 确认弹窗
   * ------------------------------------------------------------------ */

  const FOCUSABLE = 'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';

  function confirmDialog(root, opts) {
    const r = resolveRoot(root);
    const o = opts || {};
    if (!r) return Promise.resolve(false);

    return new Promise(function (resolve) {
      const danger = !!o.danger;
      const prevActive = (r.activeElement && r.activeElement !== r) ? r.activeElement : document.activeElement;

      const cancelBtn = h('button', {
        class: 'yx-btn', type: 'button', text: o.cancelText || '取消',
        onClick: function () { done(false); }
      });
      const okBtn = h('button', {
        class: ['yx-btn', danger ? 'is-danger' : 'is-primary'], type: 'button', text: o.okText || '确定',
        onClick: function () { done(true); }
      });

      const body = h('div', { class: 'yx-dlg-b' });
      // 表单可随输入改变确认按钮的可用状态和文案。
      appendChildren(body, typeof o.body === 'function' ? o.body(okBtn) : o.body);

      const dlg = h('div', {
        class: ['yx-dlg', danger ? 'is-danger' : ''],
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || '确认操作' }
      },
        h('div', { class: 'yx-dlg-h' },
          icon(danger ? 'alert' : 'info', 17),
          h('span', { text: o.title || '确认操作' })
        ),
        body,
        h('div', { class: 'yx-dlg-f' }, cancelBtn, okBtn)
      );

      const mask = h('div', { class: 'yx-dlgmask' }, dlg);
      mask.addEventListener('mousedown', function (e) {
        if (e.target === mask) { done(false); }
      });
      mask.addEventListener('keydown', onKey, true);
      r.appendChild(mask);

      // 焦点先落在「取消」，危险操作误触回车/空格时也是安全的一侧
      requestAnimationFrame(function () {
        try { cancelBtn.focus(); } catch (e) { /* 忽略 */ }
      });

      let settled = false;
      function done(v) {
        if (settled) return;
        settled = true;
        mask.removeEventListener('keydown', onKey, true);
        if (mask.parentNode) { mask.parentNode.removeChild(mask); }
        if (prevActive && prevActive.isConnected && typeof prevActive.focus === 'function') {
          try { prevActive.focus(); } catch (e) { /* 忽略 */ }
        }
        resolve(v);
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          done(false);
          return;
        }
        if (e.key === 'Enter' && !e.isComposing) {
          // 回车只在焦点确实落在「确定」上时才确认。默认焦点在「取消」，此时不 preventDefault，
          // 交给按钮的原生激活走 done(false)——保证「焦点在哪，回车就是哪个动作」，
          // 不会让误触的回车触发不可撤销的写入。stopPropagation 是为了不把回车漏给云效页面。
          e.stopPropagation();
          const focused = r.activeElement || document.activeElement;
          if (focused === okBtn && !okBtn.disabled) {
            e.preventDefault();
            done(true);
          }
          return;
        }
        if (e.key === 'Tab') {
          // 焦点圈在弹窗里；用 getClientRects 判可见（弹窗是 fixed，offsetParent 恒为 null 不能用）
          const list = Array.prototype.filter.call(
            dlg.querySelectorAll(FOCUSABLE),
            function (n) { return n.getClientRects().length > 0; }
          );
          if (!list.length) return;
          const cur = r.activeElement;
          let idx = list.indexOf(cur);
          idx = e.shiftKey ? idx - 1 : idx + 1;
          if (idx < 0) { idx = list.length - 1; }
          if (idx >= list.length) { idx = 0; }
          e.preventDefault();
          try { list[idx].focus(); } catch (err) { /* 忽略 */ }
        }
      }
    });
  }

  /* ------------------------------------------------------------------ */

  NS.ui = {
    CSS: CSS,
    Z_BASE: Z_BASE,
    h: h,
    frag: frag,
    clear: clear,
    icon: icon,
    iconNames: Object.keys(ICONS),
    mount: mount,
    unmount: unmount,
    setTheme: setTheme,
    focusDialog: focusDialog,
    toast: toast,
    confirmDialog: confirmDialog
  };
})();


  /* ================= src/task-scope.js ================= */
/** 个人与小组共用任务状态选择器。应用前仅预览当前结果中的命中数。 */
(function () {
  'use strict';

  const NS = window.YXWT;

  function taskScopeButton({ root, prefs, orgId, rows, disabled }) {
    const scope = NS.stats.taskScopeFor(prefs, orgId);
    const label = NS.stats.taskScopeLabel(scope);
    const short = Array.isArray(scope) && scope.length > 1 ? scope.length + ' 项' : label;
    return NS.ui.h('button', {
      type: 'button', class: 'yx-btn yx-scope-trigger' + (scope === 'all' ? '' : ' is-on'),
      disabled: !orgId || !!disabled, title: '任务状态 · ' + label,
      dataset: { focusKey: 'task-status' },
      attrs: { 'aria-haspopup': 'dialog', 'aria-label': '任务状态，' + label },
      onClick: function () {
        chooseScope(root, orgId, scope, rows());
      }
    }, NS.ui.h('span', { class: 'yx-ellipsis', text: '任务状态 · ' + short }));
  }

  async function chooseScope(root, orgId, current, rows) {
    const h = NS.ui.h;
    const counts = new Map();
    let completed = 0;
    for (const row of rows) {
      const name = row.status || '';
      counts.set(name, (counts.get(name) || 0) + 1);
      if (row.isDone) completed++;
    }
    const chosen = new Set(Array.isArray(current) ? current : []);
    // 切换成员或日期后，仍能看见并取消上次选过、这次未出现的状态。
    for (const name of chosen) if (!counts.has(name)) counts.set(name, 0);

    let mode = Array.isArray(current) ? 'custom' : current;
    function form(apply) {
      const hint = h('div', { class: 'yx-sub', attrs: { role: 'status' } });
      const modes = h('div', { class: 'yx-seg yx-scope-modes', attrs: { role: 'group', 'aria-label': '统计范围' } });
      const list = h('div', { class: 'yx-scope-list' });
      const checks = new Map();
      const clear = h('button', { type: 'button', class: 'yx-btn is-ghost is-sm', text: '清空',
        onClick: function () { chosen.clear(); update('custom'); } });
      const selectAll = h('button', { type: 'button', class: 'yx-btn is-ghost is-sm', text: '全选',
        onClick: function () { counts.forEach((count, name) => chosen.add(name)); update('custom'); } });
      function update(next) {
        mode = next;
        for (const button of modes.children) {
          const active = button.value === mode;
          button.classList.toggle('is-on', active);
          button.setAttribute('aria-pressed', String(active));
        }
        let n = 0;
        checks.forEach(function (input, name) {
          input.checked = mode === 'custom' && chosen.has(name);
          if (input.checked) n += counts.get(name);
        });
        if (mode === 'completed') n = completed;
        if (mode === 'all') n = rows.length;
        clear.disabled = mode !== 'custom' || !chosen.size;
        apply.disabled = mode === 'custom' && !chosen.size;
        apply.textContent = '应用 · ' + n + ' 条';
        hint.textContent = mode === 'completed' ? '只统计云效已记录实际完成时间的任务。' :
          mode === 'all' ? '统计当前范围内的全部任务，包含以后新增的状态。' :
          !chosen.size ? '请至少选择一个状态。' :
          '已选 ' + chosen.size + ' 个状态，符合任意一个就计入统计。';
      }
      for (const [key, text] of [['all', '全部任务'], ['completed', '仅已完成'], ['custom', '指定状态']]) {
        modes.appendChild(h('button', { type: 'button', value: key, text,
          disabled: key === 'custom' && !counts.size, onClick: () => update(key) }));
      }
      for (const [name, count] of [...counts].sort((a, b) => b[1] - a[1])) {
        const input = h('input', { type: 'checkbox', value: name, onChange: function () {
          if (mode !== 'custom') chosen.clear();
          if (input.checked) chosen.add(name);
          else chosen.delete(name);
          update('custom');
        } });
        checks.set(name, input);
        list.appendChild(h('label', {}, input, h('span', { text: name || '(无状态)' }),
          h('span', { class: 'yx-num', text: count + ' 条' })));
      }
      update(mode);
      return h('div', {}, modes, hint, counts.size
        ? h('div', { class: 'yx-row yx-scope-tools' }, h('strong', { class: 'yx-grow', text: '任务状态（可多选）' }),
          selectAll, clear)
        : h('div', { class: 'yx-scope-note', text: '当前没有可选状态，查询到任务后可多选。' }),
      list, h('div', { class: 'yx-scope-note', text: '选择保存在本机，当前组织的个人统计、小组统计和合计条共用。' }));
    }

    if (!await NS.ui.confirmDialog(root, { title: '统计哪些任务', body: form })) return;
    try {
      await NS.store.setTaskScope(orgId, mode === 'custom' ? Array.from(chosen) : mode);
    } catch (error) {
      NS.ui.toast(root, '保存任务状态失败：' + error.message, 'error');
    }
  }

  NS.ui.taskScopeButton = taskScopeButton;
})();


  /* ================= src/period.js ================= */
/** YXWT.period —— 个人与小组共用的日期选择器。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const U = NS.util;
  const MORE = ['thisWeek', 'lastWeek', 'nextWeek', 'last7', 'last30'];
  const CSS = `
.yx-period{display:flex;flex:1 1 405px;min-width:0;flex-direction:column;align-items:flex-start;gap:7px;container:yx-period / inline-size;}
.yx-period-nav{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
.yx-period .yx-seg button{height:28px;padding:0 9px;font-variant-numeric:tabular-nums;}
.yx-period button:disabled,.yx-period select:disabled{opacity:.48;cursor:not-allowed;}
.yx-period-month{width:114px;height:28px;font-weight:600;}
.yx-period-month.is-on{color:var(--yx-accent);border-color:var(--yx-accent);}
.yx-period-current{font-size:12px;font-weight:600;color:var(--yx-accent);}
.yx-period .yx-period-weeks{display:grid;grid-auto-flow:column;grid-template-columns:50px;grid-auto-columns:84px;}
.yx-period .yx-period-weeks button{height:42px;padding:0 4px;line-height:1.3;}
.yx-period-weeks small{display:block;font-size:11px;margin-top:2px;}
@container yx-period (max-width:576px){
  .yx-period .yx-period-weeks{width:100%;grid-auto-flow:row;grid-template-columns:46px repeat(3,minmax(0,1fr));}
  .yx-period .yx-period-weeks button:first-child{height:auto;grid-row:span 2;}
}
@container yx-period (max-width:310px){
  .yx-period .yx-period-weeks{grid-template-columns:46px repeat(2,minmax(0,1fr));}
  .yx-period .yx-period-weeks button:first-child{grid-row:span 3;}
}
`;

  // 月份以每月 1 号为锚点，避免 29 至 31 日切换到短月时跳过整个月。
  function months(today) {
    const base = U.parseYMD(today);
    if (!base) return [];
    const list = [];
    for (let offset = -6; offset <= 3; offset++) {
      const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
      const start = U.toYMD(first);
      const end = U.toYMD(new Date(first.getFullYear(), first.getMonth() + 1, 0));
      const id = start.slice(0, 7);
      list.push({ id, start, end, label: first.getFullYear() + '年' + (first.getMonth() + 1) + '月' });
    }
    return list;
  }

  // 自然周按周一切分。首尾截在所选月内，逐周汇总时每一天恰好出现一次。
  function weeks(month) {
    const list = [];
    let start = month.start;
    while (start <= month.end) {
      const sunday = U.toYMD(U.addDays(U.weekStart(start), 6));
      const end = sunday < month.end ? sunday : month.end;
      list.push({ key: 'week:' + month.id + ':' + (list.length + 1), start, end });
      start = U.toYMD(U.addDays(end, 1));
    }
    return list;
  }

  function whole(month) {
    return { key: 'month:' + month.id, start: month.start, end: month.end };
  }

  function validDay(value) {
    return typeof value === 'string' && U.toYMD(U.parseYMD(value)) === value;
  }

  // 快捷键随今天滚动，手选月份和月内周按所选年月恢复。
  function resolve(range, today = new Date()) {
    if (!range || typeof range.key !== 'string') return null;
    const { key, start, end } = range;
    if (key === 'custom') {
      return validDay(start) && validDay(end) && start <= end ? { key, start, end } : null;
    }
    if (!key.includes(':')) {
      const preset = U.rangePresets(today).find(item => item.key === key);
      return preset ? { key, start: preset.start, end: preset.end } : null;
    }
    const id = key.split(':')[1];
    const month = months(today).find(item => item.id === id);
    if (!month) return null;
    if (key === 'month:' + month.id) return whole(month);
    return weeks(month).find(item => item.key === key) || null;
  }

  function shortDate(ymd) {
    return Number(ymd.slice(5, 7)) + '/' + Number(ymd.slice(8));
  }

  function more({ key, onChange, disabled, today = new Date() }) {
    const { h } = NS.ui;
    const select = h('select', { class: 'yx-select' });
    const presets = U.rangePresets(today).filter(item => MORE.includes(item.key));
    const active = presets.some(item => item.key === key) ? key : '';
    select.dataset.focusKey = 'preset-more';
    select.setAttribute('aria-label', '更多快捷日期');
    select.disabled = !!disabled || !presets.length;
    select.appendChild(h('option', { text: '更多快捷日期', value: '', disabled: true }));
    for (const item of presets) select.appendChild(h('option', { text: item.label, value: item.key }));
    select.value = active;
    select.onchange = function () {
      const target = presets.find(item => item.key === select.value);
      select.value = active;
      if (target) onChange({ key: target.key, start: target.start, end: target.end });
    };
    return select;
  }

  function picker({ key, start, end, onChange, disabled, today = new Date() }) {
    const { h } = NS.ui;
    const root = h('div', { class: 'yx-period' });
    root.appendChild(h('style', { text: CSS }));
    const nav = root.appendChild(h('div', { class: 'yx-period-nav' }));

    function group(parent, label, cls) {
      const box = parent.appendChild(h('div', { class: 'yx-seg' + (cls ? ' ' + cls : '') }));
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', label);
      return box;
    }

    function button(parent, label, target, focusKey, selected) {
      const control = parent.appendChild(h('button', { class: selected ? 'is-on' : '', text: label }));
      control.type = 'button';
      control.disabled = !!disabled || !target;
      control.dataset.focusKey = 'preset-' + focusKey;
      if (selected !== undefined) control.setAttribute('aria-pressed', String(selected));
      if (target) {
        control.title = target.start + ' 至 ' + target.end;
        control.onclick = () => onChange(target);
      }
      return control;
    }

    const quick = group(nav, '快捷日期');
    for (const [id, label] of [['today', '今天'], ['yesterday', '昨天'], ['thisMonth', '本月']]) {
      button(quick, label, resolve({ key: id }, today), id, key === id);
    }

    const list = months(today);
    const current = resolve({ key, start, end }, today);
    const selected = current && (key === 'thisMonth' || key === 'lastMonth' || key.startsWith('month:') || key.startsWith('week:'));
    const activeId = selected ? current.start.slice(0, 7) : '';
    const index = list.findIndex(month => month.id === (activeId || U.toYMD(today).slice(0, 7)));
    const previous = list[index - 1];
    const next = list[index + 1];
    const monthNav = group(nav, '按月查询');
    button(monthNav, '上月', previous && whole(previous), 'prevMonth');
    const select = monthNav.appendChild(h('select', { class: 'yx-select yx-period-month' + (selected ? ' is-on' : '') }));
    select.dataset.focusKey = 'preset-month';
    select.setAttribute('aria-label', '选择月份');
    select.disabled = !!disabled;
    if (!selected) select.appendChild(h('option', { text: '选择月份', value: '', disabled: true }));
    for (const month of list) select.appendChild(h('option', { text: month.label, value: month.id }));
    select.value = activeId;
    select.onchange = function () {
      const target = list.find(month => month.id === select.value);
      // 编辑草稿可能使用户取消切换，待面板确认后再显示新月份。
      select.value = activeId;
      if (target) onChange(whole(target));
    };
    button(monthNav, '下月', next && whole(next), 'nextMonth');

    if (current && (MORE.includes(key) || key === 'custom')) {
      const label = key === 'custom' ? '自定义' : U.rangePresets(today).find(item => item.key === key).label;
      nav.appendChild(h('span', { class: 'yx-period-current', text: label + ' · ' +
        shortDate(current.start) + '–' + shortDate(current.end), title: current.start + ' 至 ' + current.end }));
    }
    if (selected) {
      const month = list[index];
      const segments = group(root, month.label + '统计范围', 'yx-period-weeks');
      const isWeek = key.startsWith('week:');
      button(segments, '整月', isWeek ? whole(month) : current, 'wholeMonth', !isWeek);
      weeks(month).forEach((week, i) => {
        const control = button(segments, '第' + (i + 1) + '周', week, week.key, key === week.key);
        const dates = week.start === week.end ? shortDate(week.start)
          : shortDate(week.start) + '–' + shortDate(week.end);
        control.appendChild(h('small', { text: dates }));
      });
    }
    return root;
  }

  NS.period = { resolve, picker, more };
})();


  /* ================= src/bonus-panel.js ================= */
/** 小组奖金试算。仅显式保存总额，组长选择和手动排名在本次面板内有效。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const { h } = NS.ui;
  const CSS = `
.yxb{display:grid;gap:12px;margin-top:12px;font-variant-numeric:tabular-nums;}
.yxb-tools{gap:12px;padding:14px 16px;}
.yxb-total{display:flex;align-items:center;gap:8px;font-weight:600;}
.yxb-total input{width:174px;height:38px;font-size:17px;font-weight:600;}
.yxb-total input::placeholder{font-size:13px;font-weight:400;}
.yxb-total input[aria-invalid=true]{border-color:var(--yx-danger);}
.yxb-save{min-width:66px;height:38px;}
.yxb-save.is-saved:disabled{color:var(--yx-accent);border-color:transparent;background:var(--yx-accent-soft);opacity:1;}
.yxb-clear[hidden]{display:none;}
.yxb-tools [role=status]{flex:1 1 180px;overflow-wrap:anywhere;}
.yxb-ok{color:var(--yx-accent);font-weight:600;}
.yxb-error{color:color-mix(in srgb,var(--yx-danger) 76%,var(--yx-text));}
.yxb-columns{display:grid;gap:12px;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);align-items:start;}
.yxb-sheet{min-width:0;padding:0;overflow:hidden;}
.yxb-heading{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:4px 10px;padding:14px 16px 11px;}
.yxb-heading strong{font-size:15px;overflow-wrap:anywhere;}
.yxb-row{display:grid;align-items:center;gap:9px;padding:9px 14px;border-top:1px solid var(--yx-border);}
.yxb-team{grid-template-columns:54px minmax(85px,1.3fr) minmax(82px,1fr) minmax(84px,1fr) minmax(94px,1.15fr);}
.yxb-member{grid-template-columns:54px minmax(66px,1fr) minmax(65px,.86fr) minmax(94px,1.2fr);}
.yxb-row>*{min-width:0;overflow-wrap:anywhere;}
.yxb-row> :is(:nth-child(3),:last-child){text-align:right;}
.yxb-header{padding-block:8px;color:var(--yx-text-dim);font-size:12px;background:var(--yx-surface-2);}
.yxb-team.is-selected{box-shadow:inset 3px 0 var(--yx-accent);background:var(--yx-accent-soft);}
.yxb-row .yx-select{width:100%;padding-inline:6px;}
.yxb-lead-wrap{display:flex;align-items:center;gap:5px;}
.yxb-lead-wrap span{display:none;white-space:nowrap;}
.yxb-rank{font-weight:650;color:var(--yx-accent);}
.yxb-name{border:0;background:none;text-align:left;padding:0;cursor:pointer;color:var(--yx-text);font:inherit;font-weight:600;}
.yxb-name:hover,.yxb-name[aria-pressed=true]{color:var(--yx-accent);text-decoration:underline;text-underline-offset:3px;}
.yxb-amount{font-size:15px;font-weight:650;color:var(--yx-accent);}
.yxb-sheetfoot{padding:11px 14px;border-top:1px solid var(--yx-border);overflow-wrap:anywhere;}
.yxb-rule{font-size:12px;line-height:1.75;color:var(--yx-text-dim);}
.yxb-rule summary{cursor:pointer;color:var(--yx-accent);font-weight:600;}
.yxb-rule ol{margin:6px 0 0;padding-left:19px;}
@media(max-width:1190px){.yxb-columns{grid-template-columns:minmax(0,1fr);}}
@media(max-width:640px){
  .yxb-tools{gap:8px;}.yxb-total{display:grid;width:100%;grid-template-columns:minmax(0,1fr) auto auto;gap:5px;}
  .yxb-total label{grid-column:1/-1;}.yxb-total input{width:100%;}
  .yxb-save,.yxb-clear{padding-inline:6px;}
  .yxb-row{padding:9px;gap:6px;font-size:12px;}
  .yxb-team{grid-template-columns:46px minmax(58px,1fr) minmax(54px,.85fr) minmax(78px,1fr);}
  .yxb-header.yxb-team> :nth-child(4){display:none;}
  .yxb-lead-wrap{grid-column:2/4;grid-row:2;}
  .yxb-lead-wrap span{display:inline;}
  .yxb-team:not(.yxb-header)> :last-child{grid-column:4;grid-row:1/3;}
  .yxb-member{grid-template-columns:46px minmax(52px,1fr) minmax(50px,1fr) minmax(68px,1.15fr);}
  .yxb-amount{font-size:13px;}
}
`;

  function money(cents) {
    if (cents == null) return '—';
    const whole = Math.floor(cents / 100).toLocaleString('zh-CN');
    return '¥' + whole + '.' + String(cents % 100).padStart(2, '0');
  }

  function cell(text, cls) {
    return h('span', { text, class: cls || '' });
  }

  function header(type, labels) {
    return h('div', { class: 'yxb-row yxb-header yxb-' + type }, labels.map(text => cell(text)));
  }

  function select(cls, title, entries, value, onChange) {
    const node = h('select', { class: 'yx-select ' + cls, title, attrs: { 'aria-label': title } },
      entries.map(([value, text]) => h('option', { value, text })));
    node.value = value;
    node.onchange = () => onChange(node.value);
    return node;
  }

  function rankSelect(items, item, onOrder) {
    if (item.rank == null || items.length < 2) return cell(item.rank || '—', 'yxb-rank');
    const entries = items.map((_, i) => [i + 1, i + 1]);
    return select('yxb-rank', item.name + '的名次', entries, item.rank, value => {
      const ids = items.map(row => row.id);
      ids.splice(item.rank - 1, 1);
      ids.splice(Number(value) - 1, 0, item.id);
      onOrder(ids);
    });
  }

  function create({ savedCents = null, saveCents } = {}) {
    const whole = Math.floor(savedCents / 100);
    let amount = savedCents == null ? '' : String(whole) +
      (savedCents % 100 ? '.' + String(savedCents % 100).padStart(2, '0') : '');
    let saving = '';
    let saveError = '';
    let refreshAmount;
    let selectedId;
    let scopeKey;
    let teamOrder;
    let memberOrders = Object.create(null);
    const leaders = Object.create(null);

    async function persist(value) {
      if (saving || savedCents === value) return;
      const action = value === null ? '清除' : '保存';
      saving = action;
      saveError = '';
      refreshAmount();
      try {
        await saveCents(value);
        savedCents = value;
        if (value === null) amount = '';
      } catch {
        saveError = action + '失败，请重试。';
      } finally {
        saving = '';
        // 写入过程中可能切换日期或任务状态，只更新最近一次渲染的面板。
        refreshAmount();
      }
    }

    function manual() {
      return !!teamOrder || Object.keys(memberOrders).length > 0;
    }

    function resetOrder() {
      teamOrder = null;
      memberOrders = Object.create(null);
    }

    function render(host, { groups, roster, basis, query, taskScope }) {
      // 旧名次只对原有的成员、工时口径和统计范围有效。
      const key = JSON.stringify([query, basis, taskScope, roster.map(g => [g.id, g.memberIds])]);
      const reset = scopeKey !== key && manual();
      if (scopeKey !== key) resetOrder();
      scopeKey = key;
      for (const group of roster) {
        if (!group.memberIds.includes(leaders[group.id])) {
          leaders[group.id] = group.memberIds.includes(group.leaderId) ? group.leaderId : '';
        }
      }
      const field = basis === 'act' ? '实际' : '预计';
      const avg = basis === 'act' ? 'avgAct' : 'avgEst';
      const input = h('input', { class: 'yx-input yxb-input', id: 'yxb-total', type: 'text', value: amount,
        inputMode: 'decimal', autocomplete: 'off', placeholder: '输入金额后试算' });
      const save = h('button', { type: 'button', class: 'yx-btn yxb-save', title: '保存总额，下次打开自动带入' });
      const clear = h('button', { type: 'button', class: 'yx-btn is-ghost yxb-clear', text: '清除已存',
        title: '清除本机已保存的奖金总额并清空输入框', onClick: () => persist(null) });
      const status = h('div', { attrs: { role: 'status' } });
      const auto = h('button', { type: 'button', class: 'yx-btn', text: '恢复自动排名' });
      const download = h('button', { type: 'button', class: 'yx-btn is-primary', text: '导出试算 CSV' });
      const columns = h('div', { class: 'yxb-columns' });
      const mode = h('span', { class: 'yx-sub' });
      const tools = h('div', { class: 'yx-card yx-row yxb-tools' },
        h('div', { class: 'yxb-total' }, h('label', { htmlFor: input.id, text: '奖金总额（元）' }), input, save, clear),
        status, mode, auto, download);
      const rules = h('details', { class: 'yxb-rule yx-card' },
        h('summary', { text: '分配规则与同分处理' }),
        h('ol', {},
          h('li', { text: '支持 1 至 6 个小组，每组 3 至 6 人（含组长）。成员不能跨组重复。' }),
          h('li', { text: '小组按人均工时从高到低排名，同分时按小组配置顺序。小组奖金取决于名次和组员人数（不含组长），第 6 名没有奖金。' }),
          h('li', { text: '组长单独分配，不参与组员排名。组员按个人工时从高到低排名，同分时按姓名拼音排序，末位没有奖金。' }),
          h('li', { text: '可直接改名次，其他人或组顺延。更换日期、状态、工时口径或名单后恢复自动排名。组长金额四舍五入到分，组间和组内按最大余数补齐尾差。' })));
      host.appendChild(h('section', { class: 'yxb' }, h('style', { text: CSS }), tools,
        reset ? cell('统计范围已变化，已恢复自动排名。', 'yx-warn') : null, columns,
        cell('总额可保存在本机当前账号和组织下。组长选择和手动排名仅本次有效。导出文件含个人金额，请妥善保管。', 'yx-sub'), rules));
      refreshAmount = () => { input.value = amount; update(); };
      input.oninput = () => { amount = input.value; saveError = ''; update(); };
      auto.onclick = () => { resetOrder(); update(); };

      function update(focus) {
        let cents = null;
        let error = '';
        try { cents = NS.bonus.parseCents(amount); } catch (e) { error = e.message; }
        const result = NS.bonus.calculate({ groups, basis, cents, leaders, teamOrder, memberOrders });
        const { teams, paid, reason } = result;
        const valid = paid != null;
        const saved = savedCents !== null && cents === savedCents;
        input.readOnly = !!saving;
        input.setAttribute('aria-invalid', String(!!error));
        save.textContent = saving ? saving + '中…' : saved ? '已保存' : '保存';
        save.disabled = !!saving || saved || cents === null;
        save.classList.toggle('is-saved', saved && !saving);
        save.classList.toggle('is-on', !save.disabled);
        save.onclick = save.disabled ? null : () => persist(cents);
        clear.hidden = savedCents === null;
        clear.disabled = !!saving;
        status.className = saveError || error || (!valid && cents != null) ? 'yxb-error' : valid ? 'yxb-ok' : 'yx-dim';
        const prompt = savedCents === null ? '保存后，下次打开自动带入。' : '如需移除已存总额，请点“清除已存”。';
        status.textContent = saveError || error || (reason === '请输入奖金总额。' ? prompt : reason) ||
          '试算合计 ' + money(paid) + '  ·  差额 ' + money(cents - paid);
        mode.textContent = manual() ? '已手动调序' : '自动排名';
        auto.disabled = !manual();
        download.disabled = !valid;
        download.onclick = valid ? () => {
          try {
            const csv = NS.bonus.toCsv(result, { query, basis, taskScope, manual: manual() });
            NS.util.downloadText('奖金试算_' + query.start + '_' + query.end + '.csv', csv, 'text/csv;charset=utf-8');
          } catch (err) {
            NS.ui.toast(host.getRootNode(), '导出失败，' + err.message, 'error');
          }
        } : null;

        const selected = teams.find(g => g.id === selectedId) || teams[0];
        selectedId = selected.id;
        const sheet = h('section', { class: 'yx-card yxb-sheet' },
          h('div', { class: 'yxb-heading' }, h('strong', { text: '小组分配' }),
            cell('改名次可调序，点组名查看成员', 'yx-sub')),
          header('team', ['名次', '小组', '人均' + field, '组长', '小组奖金']));
        let toFocus;
        teams.forEach(team => {
          const rank = rankSelect(teams, team, ids => {
            teamOrder = ids;
            selectedId = team.id;
            update({ team: team.id });
          });
          const title = h('button', { class: 'yxb-name', type: 'button', text: team.name,
            attrs: { 'aria-pressed': String(selected === team) }, onClick() {
              selectedId = team.id;
              update({ name: team.id });
            } });
          const entries = [['', '选组长'], ...team.members.map(m => [m.id, m.name])];
          const lead = select('yxb-lead', team.name + '组长', entries, leaders[team.id], id => {
            selectedId = team.id;
            leaders[team.id] = id;
            delete memberOrders[team.id];
            update({ lead: team.id });
          });
          if (focus && focus.team === team.id) toFocus = rank;
          if (focus && focus.lead === team.id) toFocus = lead;
          if (focus && focus.name === team.id) toFocus = title;
          sheet.appendChild(h('div', { class: 'yxb-row yxb-team' + (team === selected ? ' is-selected' : '') },
            rank, h('div', {}, title, h('div', { class: 'yx-sub', text: team.members.length + ' 人' })),
            cell(team[avg] == null ? '—' : team[avg] + ' h'),
            h('label', { class: 'yxb-lead-wrap' }, cell('组长', 'yx-sub'), lead),
            cell(money(team.cents), 'yxb-amount')));
        });
        const detail = h('section', { class: 'yx-card yxb-sheet' },
          h('div', { class: 'yxb-heading' }, h('strong', { text: selected.name + ' · 组内分配' }),
            cell('共 ' + money(selected.cents), 'yx-sub')),
          header('member', ['名次', '成员', field + '工时', '个人奖金']));
        const others = selected.members.filter(m => !m.lead);
        selected.members.forEach(member => {
          const rank = member.lead ? cell('组长', 'yxb-ok') : !leaders[selected.id] ? cell('—')
            : rankSelect(others, member, ids => {
              memberOrders[selected.id] = ids;
              update({ member: member.id });
            });
          if (focus && focus.member === member.id) toFocus = rank;
          detail.appendChild(h('div', { class: 'yxb-row yxb-member' },
            rank, cell(member.name), cell(member.complete ? member[basis] + ' h' : '—'),
            cell(money(member.cents), 'yxb-amount')));
        });
        const note = !leaders[selected.id] ? '请先为该组选择组长，再调整组员名次。'
          : valid ? '组长 ' + money(selected.leadCents) + '  ·  组员合计 ' + money(selected.memberPool)
            : '可调整组员名次，组长不参与排名。';
        detail.appendChild(h('div', { class: 'yxb-sheetfoot yx-sub', text: note }));
        columns.replaceChildren(sheet, detail);
        if (toFocus) toFocus.focus({ preventScroll: true });
        if (focus && focus.name && detail.offsetTop > sheet.offsetTop) {
          detail.scrollIntoView({ block: 'nearest' });
        }
      }
      update();
    }

    return { render };
  }

  NS.bonusPanel = { create };
})();


  /* ================= src/display.js ================= */
/** 投屏只读快照。只渲染汇总数据，成员、任务标题和奖金不进入投屏 DOM。 */
(function () {
  'use strict';

  const NS = window.YXWT;
  const { h, icon } = NS.ui;
  const CSS = `
.yx-display{
  --gap:clamp(14px,2.6vmin,48px);
  --blue:color-mix(in srgb,#5484ef 74%,var(--yx-text));
  --alert:color-mix(in srgb,var(--yx-danger) 74%,var(--yx-text));
  position:fixed;inset:0;z-index:2147483646;pointer-events:auto;
  display:flex;flex-direction:column;gap:var(--gap);padding:var(--gap) 3vw;
  font:clamp(16px,2.35vmin,44px)/1.4 var(--yx-font);font-variant-numeric:tabular-nums;
  background:var(--yx-bg);color:var(--yx-text);overscroll-behavior:none;
}
:host > [inert]{visibility:hidden!important;}
.yxd-head,.yxd-title,.yxd-line,.yxd-alert{display:flex;align-items:center;gap:.7em;min-width:0;}
.yxd-title{flex-wrap:wrap;gap:.2em .8em;}
.yxd-title h1,.yxd-line h2{font-size:1.55em;line-height:1.25;letter-spacing:.01em;margin:0;}
.yxd-line h2{font-size:1.28em;}
.yxd-meta{display:flex;gap:.4em 1em;margin-top:.36em;color:var(--yx-text-dim);}
.yxd-meta strong{color:var(--yx-text);white-space:nowrap;}
.yxd-head .yx-btn{font-size:.9em;padding:0 .9em;height:2.5em;}
.yxd-alert,.yxd-miss{color:var(--alert);background:color-mix(in srgb,var(--yx-danger) 10%,var(--yx-surface));}
.yxd-alert{padding:.48em .85em;border-left:.24em solid currentColor;font-weight:650;}
.yxd-main,.yxd-body,.yxd-status,.yxd-ranks{display:flex;flex-direction:column;min-height:0;flex:1;}
.yxd-main,.yxd-status,.yxd-ranks{overflow:auto;overscroll-behavior:contain;}
.yxd-main,.yxd-body{gap:var(--gap);}
.yxd-main:focus-visible,.yxd-status:focus-visible,.yxd-ranks:focus-visible{outline-offset:-2px;}
.yxd-body,.yxd-metrics{background:var(--yx-surface);border:1px solid var(--yx-border);border-radius:.8em;}
.yxd-body{padding:var(--gap);min-width:0;}
.yxd-line{justify-content:space-between;flex-wrap:wrap;}
.yxd-sub{font-size:.9em;color:var(--yx-text-dim);}
.yxd-empty{margin:auto;text-align:center;color:var(--yx-text-dim);font-size:1.2em;}
.yxd-metrics{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;overflow:hidden;flex:none;}
.yxd-metric{padding:var(--gap);overflow-wrap:anywhere;color:var(--yx-text-dim);font-weight:550;}
.yxd-metric+.yxd-metric{border-left:1px solid var(--yx-border);}
.yxd-metric b{display:block;font-size:min(2.75em,4vw);line-height:1.15;color:var(--yx-text);margin-top:.12em;letter-spacing:-.03em;}
.yxd-metric small,.yxd-value small{font-size:.5em;font-weight:550;margin-left:.25em;}
.yxd-metric:first-child b,.yxd-value{color:var(--yx-accent);}
.yxd-miss,.yxd-metric.yxd-miss b{color:var(--alert);}
.yxd-split{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:var(--gap);flex:1 0 17em;min-height:0;}
.yxd-key{display:flex;align-items:center;gap:.4em;}
.yxd-key:before{content:"";width:.65em;height:.65em;background:var(--series);border-radius:2px;}
.yxd-plot{display:flex;flex:1;min-height:9em;gap:.7em;padding-top:.5em;}
.yxd-axis,.yxd-columns{margin-bottom:2.25em;position:relative;}
.yxd-axis{display:flex;flex-direction:column;justify-content:space-between;text-align:right;}
.yxd-axis span{height:0;line-height:0;}
.yxd-columns{flex:1;display:flex;border-bottom:1px solid var(--yx-border-strong);
  background:linear-gradient(var(--yx-border) 1px,transparent 1px) top / 100% 25%;}
.yxd-column{flex:1;position:relative;min-width:0;display:flex;align-items:flex-end;justify-content:center;gap:4%;}
.yxd-bar{background:var(--series);width:var(--width);max-width:3.6em;border-radius:.22em .22em 0 0;}
.yxd-tick{position:absolute;white-space:nowrap;top:calc(100% + .65em);}
.yxd-status{gap:1.3em;}
.yxd-status-item{display:grid;gap:.4em;grid-template-columns:minmax(0,1fr) auto;align-items:center;}
.yxd-status-item b{font-size:1.1em;}
.yxd-track{grid-column:1/-1;background:var(--yx-surface-2);height:.5em;overflow:hidden;border-radius:1em;}
.yxd-track i{display:block;height:100%;background:var(--yx-accent);border-radius:inherit;}
.yxd-rank{display:grid;align-items:center;gap:1em;grid-template-columns:2.8em minmax(8em,24%) minmax(0,1fr) 8em;
  border-top:1px solid var(--yx-border);flex:1 0 4.22em;max-height:16vh;}
.yxd-rank .yxd-track{grid-column:auto;height:.84em;}
.yxd-place{color:var(--yx-text-dim);font-size:1.45em;font-weight:650;text-align:center;}
.yxd-first .yxd-place{background:var(--yx-accent);color:var(--yx-on-accent);border-radius:.32em;line-height:1.8;}
.yxd-rank:not(.yxd-first) i{opacity:.72;}
.yxd-rank strong{display:block;font-size:1.22em;}
.yxd-value{text-align:right;font-size:1.76em;font-weight:700;line-height:1.22;}
.yxd-right{text-align:right;}
.yxd-pending{grid-column:3/-1;text-align:right;color:var(--alert);}
@media (max-width:920px){
  .yxd-split{grid-template-columns:100%;grid-template-rows:20em minmax(14em,auto);flex:none;}
  .yxd-status{gap:1em;}
  .yxd-rank{gap:.6em;}
  .yxd-head .yxd-sub{display:none;}
}
@media (max-width:650px){
  .yxd-head{align-items:flex-start;}
  .yxd-title h1{font-size:1.22em;}
  .yxd-title .yx-dim{display:none;}
  .yxd-meta{flex-wrap:wrap;font-size:.86em;}
  .yxd-metrics{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));}
  .yxd-metric b{font-size:2em;}
  .yxd-metric:nth-child(odd){border-left:0;}
  .yxd-metric:nth-child(n+3){border-top:1px solid var(--yx-border);}
  .yxd-metric:last-child:nth-child(odd){grid-column:1/-1;}
  .yxd-line h2{font-size:1.08em;}
  .yxd-rank{grid-template-columns:2.15em minmax(0,1fr) auto;max-height:none;flex-basis:auto;padding:.75em 0;gap:.45em;}
  .yxd-place,.yxd-value{font-size:1.3em;}
  .yxd-rank strong{font-size:1.04em;}
  .yxd-rank .yxd-track{grid-area:2/2/3/-1;height:.5em;}
  .yxd-sub,.yxd-tick{font-size:.8em;}
  .yxd-tick.is-minor{display:none;}
}
`;

  function meter(value, max) {
    const width = max > 0 ? Math.max(0, value / max * 100) : 0;
    return h('div', { class: 'yxd-track', attrs: { 'aria-hidden': true } },
      h('i', { style: { width: width + '%' } }));
  }

  function empty(text) {
    return h('div', { class: 'yxd-empty', text });
  }

  function ranking({ summary, basis, rankMode }) {
    const average = rankMode === 'average';
    const hours = basis === 'act' ? '实际' : '预计';
    const avg = basis === 'act' ? 'avgAct' : 'avgEst';
    const field = average ? avg : basis;
    const groups = summary.groups;
    // 使用面板给出的排名（含并列和未参与排名的组）。重叠小组的工时不能相加。
    const max = groups.reduce((n, g) => g.complete ? Math.max(n, g[field]) : n, 0);
    const heading = h('div', { class: 'yxd-line' },
      h('h2', { text: (average ? '人均' + hours : hours + '总') + '工时排名' }),
      h('span', { class: 'yxd-sub', text: (average ? '人均含零工时成员 · ' : '') +
        summary.rankableCount + ' / ' + groups.length + ' 组参与排名' }));
    const list = h('div', { class: 'yxd-ranks', tabIndex: 0, attrs: { 'aria-label': '小组工时排名' } });
    if (!groups.length) list.appendChild(empty('暂无小组'));
    else if (!summary.incompleteCount && !groups.some(g => g.count)) {
      list.appendChild(empty('当前日期和状态下没有小组任务'));
    } else {
      for (const g of groups) {
        const detail = g.memberIds.length + ' 人' + (g.complete ? ' · ' + g.count + ' 条任务' : '');
        list.appendChild(h('div', { class: 'yxd-rank' + (g.rank === 1 ? ' yxd-first' : '') },
          h('span', { class: 'yxd-place', text: g.complete ? g.rank : '—' }),
          h('div', { class: 'yx-grow' }, h('strong', { class: 'yx-ellipsis', text: g.name, title: g.name }),
            h('span', { class: 'yxd-sub', text: detail })),
          g.complete ? meter(g[field], max) : null,
          g.complete ? h('div', { class: 'yxd-right' },
            h('div', { class: 'yxd-value' }, g[field], h('small', { text: 'h' })),
            h('div', { class: 'yxd-sub', text: (average ? '合计 ' + g[basis] : '人均 ' + g[avg]) + ' h' }))
            : h('span', { class: 'yxd-pending', text: '数据不完整' })));
      }
    }
    return h('section', { class: 'yxd-body' }, heading, list);
  }

  function statuses(rows) {
    const groups = NS.stats.groupBy(rows, 'status').sort((a, b) => b.count - a.count);
    const list = h('div', { class: 'yxd-status', tabIndex: 0, attrs: { 'aria-label': '任务状态分布' } });
    for (const group of groups) {
      list.appendChild(h('div', { class: 'yxd-status-item' },
        h('strong', { class: 'yx-ellipsis', title: group.label, text: group.label }),
        h('span', {}, h('b', { text: group.count + ' 条' }),
          h('span', { class: 'yxd-sub', text: ' · ' + Math.round(group.count / rows.length * 100) + '%' })),
        meter(group.count, rows.length)));
    }
    return h('section', { class: 'yxd-body' },
      h('div', { class: 'yxd-line' }, h('h2', { text: '任务状态' }),
        h('span', { class: 'yxd-sub', text: groups.length + ' 种状态' })), list);
  }

  function trend({ rows, start, end }, fields) {
    const days = NS.stats.byDay(rows, start, end);
    if (!days.length || days[days.length - 1].ymd !== end) return empty('区间超出每日工时图的显示范围');
    const size = days.length <= 14 ? 1 : days.length <= 84 ? 7 : 31;
    const points = [];
    for (let i = 0; i < days.length; i += size) {
      const slice = days.slice(i, i + size);
      const date = slice[0].ymd;
      const label = date.slice(5).replace('-', '/');
      const range = size === 1 ? date : date + ' 至 ' + slice[slice.length - 1].ymd;
      points.push({ label, range, ...NS.stats.summarize(slice) });
    }
    let max = 0;
    for (const p of points) for (const f of fields) max = Math.max(max, p[f.key]);
    const heading = h('div', { class: 'yxd-line' }, h('h2', { class: 'yx-grow',
      text: size === 1 ? '每日工时' : '每 ' + size + ' 天工时' }),
    fields.map(f => h('span', { class: 'yxd-key yxd-sub', style: { '--series': f.color }, text: f.name + ' (h)' })));
    const chart = h('section', { class: 'yxd-body' }, heading);
    if (!max) {
      chart.appendChild(empty('当前范围没有已记录的工时'));
      return chart;
    }
    const axis = h('div', { class: 'yxd-axis yxd-sub' });
    const step = Math.ceil(max / 4 * 100) / 100;
    for (let i = 4; i >= 0; i--) axis.appendChild(h('span', { text: Math.round(step * i * 100) / 100 }));
    const columns = h('div', { class: 'yxd-columns' });
    const stride = Math.ceil(points.length / 7);
    points.forEach((p, i) => {
      const text = p.range + ' · ' + fields.map(f => f.name + ' ' + p[f.key] + ' h').join(' · ');
      columns.appendChild(h('div', { class: 'yxd-column', title: text, attrs: { role: 'img', 'aria-label': text } },
        fields.map(f => h('div', { class: 'yxd-bar', style: { '--series': f.color,
          '--width': fields.length > 1 ? '35%' : '55%', height: Math.max(0, p[f.key]) / (step * 4) * 100 + '%' } })),
        i % stride ? null : h('span', { class: 'yxd-tick yxd-sub' + (i % (stride * 2) ? ' is-minor' : ''), text: p.label })));
    });
    chart.appendChild(h('div', { class: 'yxd-plot' }, axis, columns));
    return chart;
  }

  function metric(label, number, unit, warn) {
    return h('div', { class: 'yxd-metric' + (warn ? ' yxd-miss' : '') },
      warn ? icon('alert', '1.1em') : null, ' ' + label,
      h('b', {}, number, h('small', { text: unit })));
  }

  function personal(options) {
    const { rows, fieldMap, missingCounts, basis } = options;
    if (!rows.length) return empty('当前日期和状态下没有任务');
    const stats = NS.stats.summarize(rows);
    const fields = [
      { key: 'est', name: '预计', color: 'var(--yx-accent)', field: fieldMap && fieldMap.estimated },
      { key: 'act', name: '实际', color: 'var(--blue)', field: fieldMap && fieldMap.actual }
    ].filter(f => basis === 'both' || basis === f.key);
    const valid = fields.filter(f => f.field && f.field.id);
    const metrics = h('div', { class: 'yxd-metrics' },
      fields.map(f => valid.includes(f) ? metric(f.name + '工时', stats[f.key], 'h')
        : metric(f.name + '工时字段未识别', '—', '', true)),
      metric('任务总数', stats.count, '条'),
      missingCounts && valid.map((f, i) => metric('未填' + f.name + '工时', missingCounts[f.key], '条',
        missingCounts[f.key] > 0 && (!i || !missingCounts.est))));
    return [metrics, h('div', { class: 'yxd-split' },
      valid.length ? trend(options, valid) : empty('未识别工时字段，无法展示趋势'), statuses(rows))];
  }

  function open(options) {
    const { root, title, orgName, start, end, dateLabel, statusLabel, savedAt, summary, incomplete, onClose } = options;
    const exit = h('button', { type: 'button', class: 'yx-btn', onClick: close, title: '退出大屏 (Esc)' },
      icon('close', '1.2em'), '退出大屏');
    const scope = [dateLabel, statusLabel].filter(Boolean).join(' · ');
    const incompleteText = summary && summary.incompleteCount
      ? '数据不完整，' + summary.incompleteCount + ' 个小组暂不参与排名'
      : incomplete ? '数据不完整，仅展示已加载的结果' : '';
    const warning = [incompleteText, options.hasDraft && '包含尚未提交的工时修改'].filter(Boolean).join(' · ');
    const screen = h('div', { class: 'yx-display', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title } },
      h('style', { text: CSS }),
      h('header', { class: 'yxd-head' },
        h('div', { class: 'yx-grow' },
          h('div', { class: 'yxd-title' }, h('h1', { text: title }), h('span', { class: 'yx-dim yx-ellipsis', text: orgName })),
          h('div', { class: 'yxd-meta' }, h('strong', { text: start === end ? start : start + ' 至 ' + end }),
            h('span', { class: 'yx-ellipsis', text: scope, title: scope }))),
        savedAt ? h('span', { class: 'yxd-sub', text: '数据更新于 ' + new Date(savedAt).toLocaleString('zh-CN', { hour12: false }) }) : null,
        exit),
      warning ? h('div', { class: 'yxd-alert', attrs: { role: 'status' } }, icon('alert', '1.2em'), warning) : null,
      h('div', { class: 'yxd-main', tabIndex: 0, attrs: { 'aria-label': '统计图表' } },
        summary ? ranking(options) : personal(options)));

    root.appendChild(screen);
    const restoreFocus = NS.ui.focusDialog(root, screen, exit);
    const covered = Array.from(root.children).filter(el => el !== screen && el.tagName !== 'STYLE' && !el.inert);
    covered.forEach(el => { el.inert = true; });
    let closed = false;
    let entered = false;
    function ownsFullscreen() {
      // Shadow DOM 外 document.fullscreenElement 通常是宿主，实际全屏节点在 root 上。
      return root.fullscreenElement === screen || document.fullscreenElement === screen;
    }
    function onFullscreen() {
      if (ownsFullscreen()) entered = true;
      else if (entered) close();
    }
    function onKey(event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, { capture: true });
      document.removeEventListener('fullscreenchange', onFullscreen);
      if (ownsFullscreen()) document.exitFullscreen().catch(() => {});
      screen.remove();
      covered.forEach(el => { el.inert = false; });
      restoreFocus();
      if (onClose) onClose();
    }
    document.addEventListener('keydown', onKey, { capture: true });
    document.addEventListener('fullscreenchange', onFullscreen);
    // 浏览器不支持全屏或嵌入页禁用全屏时，仍保留覆盖整个视口的网页大屏。
    if (screen.requestFullscreen) screen.requestFullscreen().then(onFullscreen).catch(() => {});
    return close;
  }

  NS.display = { open };
})();


  /* ================= src/member-source.js ================= */
/**
 * YXWT.memberSource —— 从当前工作项视图收集负责人到本地通讯录。
 * 只能发现当前视图里有工作项的人，不能代表组织全员。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  async function currentPageQuery(ctx) {
    const project = /\/projex\/project\/([0-9a-zA-Z]+)/.exec(location.pathname || '');
    if (project) {
      return { spaceType: 'Project', spaceIdentifier: project[1], category: '', conditionGroups: [[]] };
    }
    const view = /viewIdentifier=([0-9a-zA-Z_-]+)/.exec(location.hash || '');
    if (!view) return null;
    const detail = await NS.api.getView(view[1]);
    if (!detail) return null;
    const space = NS.api.normalizeViewSpace(detail, ctx && ctx.userId);
    const query = {
      spaceType: space.spaceType,
      spaceIdentifier: space.spaceIdentifier,
      category: '',
      conditionGroups: NS.api.viewFilterToGroups(detail.filter)
    };
    if (space.scope !== undefined) query.scope = space.scope;
    return query;
  }

  async function importCurrentView(ctx) {
    const orgId = String((ctx && ctx.orgId) || '');
    if (!orgId) throw new Error('还没识别到当前组织');
    const pageRoute = (location.pathname || '') + (location.hash || '');
    const query = await currentPageQuery(ctx);
    if (!query) throw new Error('当前页面不是工作项列表页或项目页，先切到列表页再导入');
    const result = await NS.api.listWorkitems(Object.assign({ pageSize: 200, maxPages: 3 }, query));
    const current = await NS.detect.context(true);
    if ((current && current.stale) || String((current && current.orgId) || '') !== orgId ||
      pageRoute !== (location.pathname || '') + (location.hash || '')) {
      throw new Error('导入期间云效页面或组织已切换，请重新打开当前视图再导入');
    }
    const users = [];
    const seen = Object.create(null);
    (result.items || []).forEach(function (item) {
      const person = item && item.assignedTo;
      const id = person && person.identifier;
      if (!id || seen[id]) return;
      seen[id] = true;
      users.push(person);
    });
    if (users.length) await NS.store.addContacts(orgId, users);
    const selfId = String((ctx && ctx.userId) || '');
    return {
      colleagueCount: users.filter(function (person) {
        return String(person.identifier) !== selfId;
      }).length,
      totalCount: users.length,
      truncated: !!result.truncated
    };
  }

  NS.memberSource = { importCurrentView: importCurrentView };
})();


  /* ================= src/panel.js ================= */
/**
 * YXWT.panel —— 主面板：顶栏 / 筛选 / 概览卡 / 日历热力图 / 分组统计 / 明细表 / 底部工具条。
 * 依赖（均在本文件之前加载）：util、store、api、detect、stats、workcalendar、rangeData、ui。
 * 除 util 外一律在调用时才取 NS.xxx，避免某个模块加载失败时本文件在初始化阶段就炸掉。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;

  const HOST_ID = 'yxwt-panel';
  const TABLE_PAGE_SIZE = 50;
  const GROUP_TOP = 15;
  const VIEWS = [['overview', '总览'], ['groups', '分组分析'], ['tasks', '任务明细']];

  // label 用于正文里引用口径名；optLabel 是下拉里的文案，可以更啰嗦一点
  const BASIS_OPTIONS = [
    { key: 'planEnd', label: '计划完成时间', optLabel: '计划完成时间（推荐）' },
    { key: 'finishTime', label: '实际完成时间', optLabel: '实际完成时间' },
    { key: 'planStart', label: '计划开始时间', optLabel: '计划开始时间' }
  ];

  const GROUP_TABS = [
    { key: 'project', label: '按项目' },
    { key: 'category', label: '按类别' },
    { key: 'status', label: '按状态' },
    { key: 'assignee', label: '按成员' }
  ];

  const COLUMNS = [
    { key: 'sn', label: '编号', cls: 'yxp-c-sn' },
    { key: 'subject', label: '标题', cls: 'yxp-c-subject' },
    { key: 'project', label: '项目', cls: 'yxp-c-project' },
    { key: 'status', label: '状态', cls: 'yxp-c-status' },
    { key: 'assignee', label: '负责人', cls: 'yxp-c-assignee' },
    { key: 'est', label: '预计', cls: 'yxp-c-num', editable: 'est' },
    { key: 'act', label: '实际', cls: 'yxp-c-num', editable: 'act' },
    { key: 'planStart', label: '计划开始', cls: 'yxp-c-date', editable: 'planStart' },
    { key: 'planEnd', label: '计划完成', cls: 'yxp-c-date', editable: 'planEnd' },
    { key: '__open', label: '打开', cls: 'yxp-c-open', sortable: false }
  ];

  const PANEL_CSS = [
    '.yxp-root{',
    '  --yxp-bg:var(--yx-surface);--yxp-bg-sub:var(--yx-surface-2);--yxp-bg-soft:var(--yx-bg);',
    '  --yxp-border:var(--yx-border);--yxp-border-strong:var(--yx-border-strong);',
    '  --yxp-text:var(--yx-text);--yxp-text-dim:var(--yx-text-dim);--yxp-text-faint:var(--yx-text-dim);',
    '  --yxp-primary:var(--yx-accent);--yxp-primary-weak:var(--yx-accent-soft);--yxp-primary-text:var(--yx-on-accent);',
    '  --yxp-good:var(--yx-ok);--yxp-warn:var(--yx-warn);--yxp-bad:var(--yx-danger);',
    '  --yxp-h0:var(--yx-surface-2);--yxp-h1:color-mix(in srgb,var(--yx-accent) 14%,var(--yx-surface));',
    '  --yxp-h2:color-mix(in srgb,var(--yx-accent) 32%,var(--yx-surface));',
    '  --yxp-h3:color-mix(in srgb,var(--yx-accent) 88%,var(--yx-surface));--yxp-h4:var(--yx-accent);',
    '  --yxp-h4-text:var(--yx-on-accent);--yxp-h3-text:var(--yx-on-accent);',
    '  --yxp-edit:color-mix(in srgb,var(--yx-warn) 12%,var(--yx-surface));',
    '  --yxp-fail:color-mix(in srgb,var(--yx-danger) 10%,var(--yx-surface));',
    '  font-family:var(--yx-font);',
    '}',
    '.yxp-hidden{display:none !important;}',
    '.yxp-root *{box-sizing:border-box;}',
    '.yxp-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;',
    '  display:flex;align-items:flex-start;justify-content:center;padding:20px;background:var(--yx-overlay);}',
    '.yxp-card{display:flex;flex-direction:column;width:100%;max-width:1320px;',
    '  min-height:min(650px,75dvh);max-height:calc(100dvh - 40px);',
    '  background:var(--yxp-bg);color:var(--yxp-text);border:1px solid var(--yxp-border);border-radius:18px;overflow:hidden;',
    '  box-shadow:var(--yx-shadow-lg);font-size:13px;line-height:1.5;}',
    '.yxp-root :focus-visible{outline:2px solid var(--yxp-primary);outline-offset:2px;}',
    '.yxp-num{font-variant-numeric:tabular-nums;}',
    // 顶栏
    '.yxp-top{display:flex;align-items:center;gap:12px;padding:16px 22px;',
    '  border-bottom:1px solid var(--yxp-border);background:var(--yxp-bg);}',
    '.yxp-logo{width:36px;height:36px;border-radius:10px;background:var(--yxp-primary);',
    '  color:var(--yxp-primary-text);display:flex;align-items:center;justify-content:center;',
    '  font-size:13px;font-weight:700;flex:none;}',
    '.yxp-heading{min-width:0;}',
    '.yxp-title{margin:0;font-size:17px;font-weight:700;letter-spacing:.01em;}',
    '.yxp-org{color:var(--yxp-text-dim);font-size:12px;max-width:280px;',
    '  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.yxp-topactions{display:flex;align-items:center;gap:6px;flex:none;}',
    '.yxp-spacer{flex:1;}',
    '.yxp-x{width:34px;height:34px;display:grid;place-items:center;border-radius:8px;border:1px solid transparent;',
    '  background:transparent;color:var(--yxp-text-dim);cursor:pointer;font-size:16px;line-height:1;}',
    '.yxp-x:hover{background:var(--yxp-bg-sub);color:var(--yxp-text);}',
    // 通用控件
    '.yxp-btn{display:inline-flex;align-items:center;gap:6px;min-height:32px;',
    '  border:1px solid var(--yxp-border-strong);background:var(--yxp-bg);color:var(--yxp-text);',
    '  border-radius:8px;padding:5px 11px;font-size:12px;cursor:pointer;font-family:inherit;white-space:nowrap;}',
    '.yxp-btn:hover:not(:disabled){border-color:var(--yxp-primary);color:var(--yxp-primary);}',
    '.yxp-btn:disabled{opacity:.5;cursor:not-allowed;}',
    '.yxp-btn.primary{background:var(--yxp-primary);border-color:var(--yxp-primary);color:var(--yxp-primary-text);}',
    '.yxp-btn.primary:hover:not(:disabled){filter:brightness(1.06);color:var(--yxp-primary-text);}',
    '.yxp-btn.ghost{border-color:transparent;background:var(--yxp-bg-sub);}',
    '.yxp-input,.yxp-select{border:1px solid var(--yxp-border-strong);background:var(--yxp-bg);',
    '  color:var(--yxp-text);border-radius:8px;padding:5px 8px;font-size:12px;font-family:inherit;}',
    '.yxp-input:focus,.yxp-select:focus{outline:2px solid var(--yxp-primary-weak);border-color:var(--yxp-primary);}',
    // 筛选行
    '.yxp-filters{display:flex;flex-direction:column;gap:8px;padding:12px 22px 10px;}',
    '.yxp-frow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.yxp-rangebar{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
    '.yxp-querytools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.yxp-querymeta{display:flex;align-items:center;justify-content:space-between;gap:6px 12px;flex-wrap:wrap;}',
    '.yxp-advanced{padding:10px;border:1px solid var(--yxp-border);border-radius:10px;background:var(--yxp-bg-soft);}',
    '.yxp-field{display:inline-flex;align-items:center;gap:6px;}',
    '.yxp-flabel{color:var(--yxp-text-faint);font-size:12px;flex:none;}',
    '.yxp-status{color:var(--yxp-text-dim);font-size:12px;overflow-wrap:anywhere;}',
    '.yxp-querytools .yx-scope-trigger{height:32px;}',
    '.yxp-nav{display:flex;gap:16px;padding:0 22px;border-bottom:1px solid var(--yxp-border);flex:none;}',
    '.yxp-navitem{min-height:40px;padding:6px 5px;border:0;border-bottom:2px solid transparent;',
    '  background:none;color:var(--yxp-text-dim);font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;}',
    '.yxp-navitem[aria-selected="true"]{color:var(--yxp-primary);border-bottom-color:var(--yxp-primary);}',
    '.yxp-missing-badge{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:12px;',
    '  background:var(--yxp-bad);color:var(--yx-on-danger);font-size:11px;font-variant-numeric:tabular-nums;}',
    '.yxp-missing-notice{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:9px 12px;margin-bottom:14px;',
    '  border:1px solid color-mix(in srgb,var(--yxp-bad) 32%,var(--yxp-bg));border-left:4px solid var(--yxp-bad);',
    '  border-radius:10px;background:var(--yxp-fail);}',
    '.yxp-missing-title{display:inline-flex;align-items:center;gap:6px;margin-right:4px;font-size:14px;}',
    '.yxp-missing-title svg{color:var(--yxp-bad);}',
    '.yxp-missing-notice.is-clear{background:var(--yxp-bg);border-color:var(--yxp-border);}',
    '.yxp-missing-notice.is-clear svg{color:var(--yxp-good);}',
    '.yxp-missing-notice .yxp-btn{min-height:30px;padding:3px 10px;}',
    '.yxp-missing-notice b{font-size:15px;font-variant-numeric:tabular-nums;}',
    '.yxp-missing-notice .priority{border-color:var(--yxp-bad);font-weight:600;}',
    '.yxp-missing-notice .priority b{color:var(--yxp-bad);}',
    '.yxp-missing-notice .yxp-btn[aria-pressed="true"]{background:var(--yxp-text);border-color:var(--yxp-text);color:var(--yxp-bg);}',
    '.yxp-missing-notice [aria-pressed="true"] b{color:inherit;}',
    '.yxp-missing-notice .yxp-missing-clear{margin-left:auto;}',
    '.yxp-note{color:var(--yxp-warn);font-size:12px;}',
    // 字段缺失 / 成员加载失败这类「数字看着正常但其实不全」的告警，要比脚注醒目
    '.yxp-warnnote,.yxp-badnote{display:flex;align-items:center;gap:8px;flex-wrap:wrap;',
    '  padding:6px 10px;border-radius:8px;line-height:1.5;}',
    '.yxp-warnnote{border:1px solid var(--yxp-warn);background:var(--yxp-edit);}',
    '.yxp-badnote{border:1px solid var(--yxp-bad);background:var(--yxp-fail);color:var(--yxp-bad);}',
    '.yxp-btn.yxp-tiny{min-height:26px;padding:1px 8px;font-size:12px;}',
    '.yxp-input[aria-invalid="true"]{border-color:var(--yxp-bad);}',
    '.yxp-hint{color:var(--yxp-text-faint);font-size:11px;}',
    '.yxp-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:20px;',
    '  background:var(--yxp-primary-weak);color:var(--yxp-primary);font-size:12px;}',
    '.yxp-chip button{border:none;background:transparent;color:inherit;cursor:pointer;font-size:13px;padding:0;line-height:1;}',
    '.yxp-memberbox{position:relative;}',
    '.yxp-picker{position:absolute;top:calc(100% + 6px);right:0;z-index:2147483001;width:min(320px,calc(100vw - 28px));',
    '  max-height:380px;overflow:auto;background:var(--yxp-bg);border:1px solid var(--yxp-border-strong);',
    '  border-radius:12px;box-shadow:0 14px 36px rgba(8,14,26,.28);padding:10px;}',
    '.yxp-picker h4{margin:0 0 8px;font-size:12px;color:var(--yxp-text-dim);font-weight:600;}',
    '.yxp-membersearch{display:block;width:100%;margin-bottom:8px;}',
    '.yxp-plist{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow-y:auto;overscroll-behavior:contain;}',
    '.yxp-pitem{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;}',
    '.yxp-pitem:hover{background:var(--yxp-bg-sub);}',
    '.yxp-pitem label{flex:1;display:flex;align-items:center;gap:8px;cursor:pointer;min-width:0;}',
    '.yxp-pitem span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.yxp-pfoot{display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--yxp-border);}',
    // 主体
    '.yxp-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:18px 22px;background:var(--yxp-bg-soft);}',
    '.yxp-sec{margin-bottom:14px;padding:14px 16px;background:var(--yxp-bg);border:1px solid var(--yxp-border);border-radius:13px;}',
    '.yxp-sec.yxp-overview{padding:0;border:0;background:transparent;}',
    '.yxp-sechead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;font-size:15px;font-weight:700;}',
    '.yxp-sechead .yxp-sub{font-weight:400;color:var(--yxp-text-faint);font-size:12px;}',
    // 概览卡
    '.yxp-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,138px),1fr));gap:8px;}',
    '.yxp-metrics{display:flex;flex-wrap:wrap;gap:8px;}',
    '.yxp-metrics>*{flex:1 1 115px;}',
    '.yxp-workcards{margin-top:8px;}',
    '.yxp-workcards .yxp-cardval{font-size:19px;}',
    '.yxp-cardbox{border:1px solid var(--yxp-border);border-radius:12px;padding:11px 12px;',
    '  background:var(--yxp-bg);min-width:0;}',
    '.yxp-cardlabel{color:var(--yxp-text-faint);font-size:12px;}',
    '.yxp-cardval{font-size:22px;font-weight:650;margin-top:3px;font-variant-numeric:tabular-nums;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.yxp-cardval small{font-size:12px;font-weight:500;color:var(--yxp-text-faint);margin-left:2px;}',
    '.yxp-cardsub{color:var(--yxp-text-faint);font-size:11px;margin-top:2px;overflow-wrap:anywhere;}',
    '.yxp-cardbox.yxp-hero{flex:1.45 1 155px;background:linear-gradient(115deg,#0a3d34,#0f6355);',
    '  color:#fff;border-color:transparent;}',
    '.yxp-hero .yxp-cardval{font-size:28px;}',
    '.yxp-hero .yxp-cardlabel,.yxp-hero .yxp-cardval small,.yxp-hero .yxp-cardsub{color:#d0f0e6;}',
    '.yxp-good{color:var(--yxp-good);}.yxp-warn{color:var(--yxp-warn);}.yxp-bad{color:var(--yxp-bad);}',
    // 热力图
    '.yxp-calwrap{overflow-x:auto;padding-bottom:4px;}',
    '.yxp-cal{display:grid;grid-template-columns:repeat(7,minmax(36px,1fr));gap:5px;min-width:294px;}',
    '.yxp-calhead{color:var(--yxp-text-faint);font-size:11px;text-align:center;padding-bottom:2px;}',
    '.yxp-day{border:1px solid transparent;border-radius:9px;padding:5px 6px;min-height:52px;',
    '  display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;text-align:left;',
    '  background:var(--yxp-h0);color:var(--yxp-text);font-family:inherit;font-size:11px;}',
    '.yxp-day.empty{background:transparent;cursor:default;border-color:transparent;}',
    '.yxp-day .d{color:var(--yxp-text-faint);}',
    '.yxp-day .h{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;}',
    '.yxp-day .h .yxp-unit{font-size:9px;font-weight:400;opacity:.7;margin-left:1px;}',
    '.yxp-day.lv1{background:var(--yxp-h1);}',
    '.yxp-day.lv2{background:var(--yxp-h2);}',
    '.yxp-day.lv3{background:var(--yxp-h3);color:var(--yxp-h3-text);}',
    '.yxp-day.lv3 .d{color:var(--yxp-h3-text);opacity:.75;}',
    '.yxp-day.lv4{background:var(--yxp-h4);color:var(--yxp-h4-text);}',
    '.yxp-day.lv4 .d{color:var(--yxp-h4-text);opacity:.75;}',
    '.yxp-day.weekend{opacity:.72;}',
    '.yxp-day.short{border-color:var(--yxp-warn);border-style:dashed;border-width:1.5px;}',
    '.yxp-day.on{outline:2px solid var(--yxp-primary);outline-offset:1px;}',
    '.yxp-legend{display:flex;align-items:center;gap:6px;color:var(--yxp-text-faint);font-size:11px;}',
    '.yxp-legend i{width:14px;height:14px;border-radius:4px;display:inline-block;}',
    // 分组
    '.yxp-tabs{display:flex;gap:4px;background:var(--yxp-bg-sub);padding:3px;border-radius:10px;}',
    '.yxp-tab{border:none;background:transparent;color:var(--yxp-text-dim);border-radius:7px;',
    '  padding:4px 12px;font-size:12px;cursor:pointer;font-family:inherit;}',
    '.yxp-tab.on{background:var(--yxp-bg);color:var(--yxp-primary);font-weight:600;}',
    '.yxp-bars{display:flex;flex-direction:column;gap:6px;}',
    '.yxp-bar{display:flex;align-items:center;gap:10px;width:100%;padding:8px;border:0;',
    '  border-radius:8px;background:transparent;color:var(--yxp-text);font:inherit;text-align:left;cursor:pointer;}',
    '.yxp-bar:hover{background:var(--yxp-bg-soft);}',
    '.yxp-barlabel{width:190px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    '  color:var(--yxp-text-dim);}',
    '.yxp-bartrack{flex:1;height:16px;background:var(--yxp-bg-sub);border-radius:6px;overflow:hidden;min-width:60px;}',
    '.yxp-barfill{display:block;height:100%;background:var(--yxp-primary);border-radius:6px;min-width:2px;}',
    '.yxp-barval{width:150px;flex:none;text-align:right;color:var(--yxp-text-dim);font-size:12px;',
    '  font-variant-numeric:tabular-nums;}',
    // 明细表
    '.yxp-tbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;}',
    '.yxp-pages{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:8px;}',
    '.yxp-table td.yxp-no-results{text-align:center;padding:20px;color:var(--yxp-text-dim);}',
    // 有改动时要一直够得着「提交到云效」，否则 200 行滚下去就找不到了
    '.yxp-editbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 10px;',
    '  border:1px solid var(--yxp-warn);background:var(--yxp-edit);border-radius:10px;margin-bottom:8px;',
    '  position:sticky;top:0;z-index:3;}',
    // 必须给 wrap 定高：否则它自身永远不纵向溢出，th 的 sticky 偏移不触发，表头会随整页滚走
    '.yxp-tablewrap{overflow:auto;max-height:52vh;border:1px solid var(--yxp-border);border-radius:12px;}',
    '.yxp-table{border-collapse:collapse;width:100%;min-width:1080px;font-size:12px;}',
    '.yxp-table th{position:sticky;top:0;z-index:1;background:var(--yxp-bg-sub);color:var(--yxp-text-dim);',
    '  font-weight:600;text-align:left;padding:8px 10px;white-space:nowrap;cursor:pointer;',
    '  border-bottom:1px solid var(--yxp-border);}',
    '.yxp-table th.nosort{cursor:default;}',
    '.yxp-table th:focus-visible{outline:2px solid var(--yxp-primary);outline-offset:-2px;}',
    '.yxp-table td{padding:6px 10px;border-bottom:1px solid var(--yxp-border);vertical-align:middle;}',
    '.yxp-table tbody tr:hover{background:var(--yxp-bg-soft);}',
    // 三种行态互斥（rowClass 只给一个 class）：失败 > 已改 > 重点列未填
    '.yxp-table tbody tr.missing{background:var(--yxp-fail);box-shadow:inset 3px 0 0 var(--yxp-bad);}',
    '.yxp-table tbody tr.edited{background:var(--yxp-edit);}',
    '.yxp-table tbody tr.failed{background:var(--yxp-fail);}',
    '.yxp-c-sn{width:110px;color:var(--yxp-text-dim);font-variant-numeric:tabular-nums;}',
    '.yxp-c-subject{max-width:420px;}',
    '.yxp-c-subject div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px;}',
    '.yxp-c-project{width:170px;color:var(--yxp-text-dim);}',
    '.yxp-c-project div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;}',
    '.yxp-c-status{width:96px;}',
    '.yxp-c-assignee{width:90px;color:var(--yxp-text-dim);}',
    '.yxp-c-num{width:78px;text-align:right;font-variant-numeric:tabular-nums;}',
    '.yxp-c-date{width:132px;color:var(--yxp-text-dim);font-variant-numeric:tabular-nums;}',
    '.yxp-c-open{width:56px;text-align:center;}',
    '.yxp-pill{display:inline-block;padding:1px 8px;border-radius:20px;background:var(--yxp-bg-sub);',
    '  color:var(--yxp-text-dim);font-size:11px;white-space:nowrap;}',
    '.yxp-actinput{width:66px;text-align:right;border:1px solid var(--yxp-border);background:var(--yxp-bg);',
    '  color:var(--yxp-text);border-radius:6px;padding:3px 5px;font-size:12px;font-family:inherit;',
    '  font-variant-numeric:tabular-nums;}',
    '.yxp-actinput:focus{outline:none;border-color:var(--yxp-primary);}',
    '.yxp-actinput.miss{border-color:var(--yxp-bad);color:var(--yxp-bad);font-weight:600;}',
    '.yxp-actinput.miss::placeholder{color:inherit;opacity:1;}',
    '.yxp-actinput.miss.secondary,.yxp-miss.secondary{color:var(--yxp-text-dim);border-color:var(--yxp-border-strong);font-weight:500;}',
    '.yxp-dateinput{width:120px;text-align:left;}',
    '.yxp-miss{color:var(--yxp-bad);font-weight:600;}',
    '.yxp-check{display:inline-flex;align-items:center;gap:5px;color:var(--yxp-text-dim);',
    '  font-size:12px;cursor:pointer;user-select:none;}',
    '.yxp-link{color:var(--yxp-primary);text-decoration:none;}',
    '.yxp-link:hover{text-decoration:underline;}',
    '.yxp-err{color:var(--yxp-bad);font-size:11px;}',
    // 状态块
    '.yxp-state{padding:46px 20px;text-align:center;color:var(--yxp-text-dim);}',
    '.yxp-state .big{font-size:15px;color:var(--yxp-text);margin-bottom:6px;font-weight:600;}',
    '.yxp-state .msg{max-width:560px;margin:0 auto 14px;word-break:break-word;}',
    '.yxp-state .acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.yxp-skel{border-radius:10px;background:linear-gradient(90deg,var(--yxp-bg-sub),var(--yxp-bg-soft),var(--yxp-bg-sub));',
    '  background-size:200% 100%;animation:yxp-sk 1.2s linear infinite;}',
    '@keyframes yxp-sk{0%{background-position:0 0;}100%{background-position:-200% 0;}}',
    '@media (prefers-reduced-motion:reduce){.yxp-skel{animation:none;}}',
    // 底部
    '.yxp-foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 22px;',
    '  border-top:1px solid var(--yxp-border);background:var(--yxp-bg);}',
    '.yxp-foot .yxp-status{margin-right:auto;}',
    '@media(max-width:700px){',
    '  .yxp-overlay{padding:0;}.yxp-card{height:100dvh;max-height:none;border:0;border-radius:0;}',
    '  .yxp-top,.yxp-filters,.yxp-body,.yxp-foot,.yxp-nav{padding-left:12px;padding-right:12px;}',
    '  .yxp-sec{padding:12px;}.yxp-org{max-width:none;}.yxp-top{gap:8px;flex-wrap:wrap;}',
    '  .yxp-heading{flex:1 1 170px;}.yxp-topactions{margin-left:auto;flex-wrap:wrap;}',
    '  .yxp-picker{position:fixed;top:clamp(90px,25dvh,170px);left:12px;right:12px;margin:auto;max-height:65dvh;}',
    '  .yxp-nav{gap:14px;}.yxp-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;}',
    '  .yxp-bartrack{grid-column:1/-1;grid-row:2;height:8px;}',
    '  .yxp-barlabel,.yxp-barval{width:auto;}',
    '}'
  ].join('\n');

  const state = {
    mounted: false,
    open: false,
    loading: false,
    paused: false,
    booted: false,          // 是否已取得当前查询的成员和口径
    error: null,            // {message, kind:'login'|'field'|'other'}
    ctx: null,              // detect.context() 结果
    fieldMap: null,
    prefs: {},
    contacts: {},
    rangeKey: 'thisWeek',
    start: '',
    end: '',
    rangeError: '',         // 自定义区间起止颠倒时的提示
    dateBasis: 'planEnd',
    memberIds: [],          // 额外成员（不含自己），按 ctx.orgId 分桶存取
    includeSelf: true,      // 是否把自己算进统计。想「只看某个同事」就得能把自己摘掉
    memberOrgId: null,      // memberIds 当前对应的组织，换组织要重新读
    memberErrors: [],       // [{name, error}]
    fieldWarn: '',          // 工时字段缺失的提示文案（缺 estimated / actual 时非空）
    pickerOpen: false,
    memberSearch: '',
    filtersOpen: false,
    dateDraft: null,
    view: 'overview',
    rows: [],
    hasSnapshot: false,     // 当前精确区间是否已经加载并持久化
    snapshotKey: '',
    selection: null,
    truncated: false,
    // 编辑状态按「行 + 字段」两级存，只放真正改过的字段（详见 numCell / setEdit 附近的说明）
    edits: {},              // {rowId: {est?/act?: 工时数值, planStart?/planEnd?: 'YYYY-MM-DD'}}
    failed: {},             // {'rowId|est' / 'rowId|planEnd' …: 错误文案}，键由 failKey() 拼
    sortKey: 'planEnd',
    sortDir: 'desc',
    tablePage: 0,
    search: '',
    dayFilter: null,
    groupFilter: null,
    heatField: null,        // both 口径下热力图当前看哪个字段（null=跟随设置）
    missingOnly: '',        // est / act / both（任一项未填），空字符串表示不过滤
    missingTop: true,       // 把这些行置顶（跟着提醒开关走，可在明细工具条临时关掉）
    groupTab: 'project',
    groupExpanded: {},
    submitting: false,
    submitProgress: null,   // {done, total}
    progress: null,         // {done, total, loaded}
    reqSeq: 0,
    loadController: null,
    scrollLock: null
  };

  const refs = {};

  /* ---------------------------------------------------------------- 基础 DOM */

  /** 薄封装 ui.h：统一只用 class/text/dataset/on*，其余属性一律建好后再赋值，避免依赖 h 的实现细节 */
  function el(tag, cls, text) {
    return NS.ui.h(tag, { class: cls || '', text: text === null || text === undefined ? '' : String(text) });
  }

  function add(parent) {
    for (let i = 1; i < arguments.length; i++) {
      const c = arguments[i];
      if (c) parent.appendChild(c);
    }
    return parent;
  }

  function btn(cls, text, onclick) {
    const b = NS.ui.h('button', { class: cls, text: text, onclick: onclick });
    b.type = 'button';
    return b;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  function toast(msg, type) {
    try {
      NS.ui.toast(refs.root, msg, type || 'info');
    } catch (e) {
      // toast 挂了也不能影响主流程
    }
  }

  function errMsg(e) {
    if (!e) return '未知错误';
    const m = e.message || String(e);
    return m === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : m;
  }

  function truncate(s, n) {
    const str = s === null || s === undefined ? '' : String(s);
    return str.length > n ? str.slice(0, n) + '…' : str;
  }

  function hours(n) {
    return U.fmtHours(Number(n) || 0);
  }

  /* ---------------------------------------------------------------- 挂载与开关 */

  function ensureMounted() {
    if (state.mounted) return;
    const m = NS.ui.mount(HOST_ID, { modal: true });
    refs.host = m.host;
    refs.root = m.root;

    const style = document.createElement('style');
    style.textContent = PANEL_CSS;
    refs.root.appendChild(style);

    buildShell();
    state.mounted = true;

    // Esc 关闭：捕获阶段拿，避免云效自己的处理器先吃掉
    refs.onKeydown = function (ev) {
      if (!state.open) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        // ui.confirmDialog 打开时 Esc 归它处理（它的监听在 shadow root 上，会被这里的捕获抢先）
        if (refs.closeDisplay || (refs.root && refs.root.querySelector('.yx-dlgmask'))) return;
        ev.stopPropagation();
        if (state.pickerOpen || state.filtersOpen) {
          const focusKey = state.pickerOpen ? 'members' : 'advanced';
          if (state.pickerOpen) state.pickerOpen = false;
          else state.filtersOpen = false;
          renderFilters();
          const control = refs.filters.querySelector('[data-focus-key="' + focusKey + '"]');
          if (control) control.focus();
          return;
        }
        close();
      }
    };
    document.addEventListener('keydown', refs.onKeydown, true);

    // 设置页改了偏好（尤其是「写入模式」这个唯一的安全开关）要立刻生效。
    try {
      NS.store.onChange(function (cfg) {
        const next = (cfg && cfg.prefs) || {};
        const before = state.prefs || {};
        state.prefs = next;
        applyTheme();
        if (before.defaultRange !== next.defaultRange && !state.submitting && !Object.keys(state.edits).length) {
          state.start = '';
          state.end = '';
          state.booted = false;
          state.hasSnapshot = false;
          if (state.open) load({ selection: true });
          return;
        }
        if (!state.open) return;
        if (before.dryRun !== next.dryRun) renderEditBar();
        const scopeChanged = NS.stats.taskScopeChanged(before, next, state.ctx && state.ctx.orgId);
        if (scopeChanged) {
          state.tablePage = 0;
          renderFilters();
        }
        if (state.booted && (
          scopeChanged ||
          before.workDiffBasis !== next.workDiffBasis ||
          before.hoursBasis !== next.hoursBasis ||
          before.warnMissingEst !== next.warnMissingEst ||
          before.dailyTargetHours !== next.dailyTargetHours
        )) renderAll();
      }, function (snapshots) {
        // 后台只更新空闲面板，保留手工输入和正在进行的写回。
        if (!state.open || !state.selection || !state.hasSnapshot || state.loading || state.paused ||
            state.submitting || Object.keys(state.edits).length || state.pickerOpen || state.filtersOpen) return;
        const active = refs.root.activeElement;
        if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
        const { scope, query } = state.selection;
        const latest = NS.rangeData.selectSnapshot(snapshots, scope, query);
        if (!latest || latest.savedAt <= state.loadedAt) return;
        showSnapshot(latest);
        state.error = null;
        renderFilters();
        renderAll();
      });
    } catch (e) {
      // 订阅失败不影响主流程，只是失去实时同步
    }
  }

  function applyTheme() {
    NS.ui.setTheme(refs.host, state.prefs && state.prefs.theme);
  }

  function lockScroll() {
    const de = document.documentElement;
    const bd = document.body;
    state.scrollLock = {
      html: de ? de.style.overflow : '',
      body: bd ? bd.style.overflow : ''
    };
    if (de) de.style.overflow = 'hidden';
    if (bd) bd.style.overflow = 'hidden';
  }

  function unlockScroll() {
    const lock = state.scrollLock;
    if (!lock) return;
    if (document.documentElement) document.documentElement.style.overflow = lock.html || '';
    if (document.body) document.body.style.overflow = lock.body || '';
    state.scrollLock = null;
  }

  function open() {
    ensureMounted();
    if (state.open) return;
    state.open = true;
    refs.overlay.classList.remove('yxp-hidden');
    lockScroll();
    refs.restoreFocus = NS.ui.focusDialog(refs.root, refs.dialog, refs.title);
    // 关闭期间后台可能已更新。正在编辑时保留原始行与草稿，避免旧值被静默替换。
    if (!state.submitting && (!state.hasSnapshot || !Object.keys(state.edits).length)) {
      load({ reopen: true });
    } else {
      renderFilters();
      renderAll();
      ensureConfig().then(function () {
        if (state.open) renderAll();
      });
    }
  }

  function close() {
    if (!state.open) return;
    if (refs.flushSearch) refs.flushSearch();
    if (refs.closeDisplay) refs.closeDisplay();
    state.open = false;
    state.pickerOpen = false;
    if (state.loadController) {
      state.loadController.abort();
      state.loadController = null;
      state.reqSeq++;
      state.loading = false;
    }
    if (refs.overlay) refs.overlay.classList.add('yxp-hidden');
    unlockScroll();
    if (refs.restoreFocus) refs.restoreFocus();
  }

  function isOpen() {
    return state.open === true;
  }

  function openDisplay() {
    if (!state.hasSnapshot || state.loading || refs.closeDisplay) return;
    const rows = taskScopeRows();
    const hasDraft = rows.some(isDirty);
    refs.closeDisplay = NS.display.open({
      root: refs.root, title: '个人工时统计', orgName: state.ctx && state.ctx.orgName,
      start: state.start, end: state.end, dateLabel: basisLabel(state.dateBasis),
      statusLabel: NS.stats.taskScopeLabel(taskScope()), savedAt: state.loadedAt,
      rows: hasDraft ? rows.map(r => ({ ...r, est: effective(r, 'est'), act: effective(r, 'act') })) : rows,
      hasDraft, summary: null, basis: hoursBasis() === 'both' ? 'both' : primaryField(), fieldMap: state.fieldMap,
      missingCounts: canWarnMissing() ? missingCounts(rows) : null,
      incomplete: !!(state.truncated || state.memberErrors.length || state.error || state.paused),
      onClose() { refs.closeDisplay = null; }
    });
  }

  function activePanel() {
    if (isOpen()) return NS.panel;
    const team = NS.teamPanel;
    return team && team.isOpen() ? team : null;
  }

  async function openDefault() {
    if (activePanel()) return;
    const prefs = await NS.store.getPrefs().catch(function () { return {}; });
    if (activePanel()) return;
    return prefs.defaultView === 'team' && NS.teamPanel ? NS.teamPanel.open() : open();
  }

  function toggle() {
    const active = activePanel();
    return active ? active.close() : openDefault();
  }

  /* ---------------------------------------------------------------- 骨架 */

  function buildShell() {
    const root = el('div', 'yxp-root');
    const overlay = el('div', 'yxp-overlay yxp-hidden');
    overlay.onclick = function (ev) {
      if (ev.target === overlay) close();
    };
    const card = el('div', 'yxp-card');
    card.addEventListener('click', function (event) {
      if (state.pickerOpen && !event.target.closest('.yxp-memberbox')) {
        state.pickerOpen = false;
        renderFilters();
      }
    });
    refs.dialog = card;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', HOST_ID + '-title');

    // 顶栏
    const top = el('div', 'yxp-top');
    const org = el('div', 'yxp-org', '正在识别组织…');
    const title = el('h1', 'yxp-title', '工时总览');
    title.id = HOST_ID + '-title';
    title.tabIndex = -1;
    refs.title = title;
    refs.org = org;
    const team = btn('yxp-btn ghost', '小组统计', function () {
      close();
      NS.teamPanel.open();
    });
    team.prepend(NS.ui.icon('users', 15));
    refs.display = btn('yxp-btn', '大屏模式', openDisplay);
    refs.display.disabled = true;
    add(top,
      add(el('div', 'yxp-logo'), NS.ui.icon('chart', 21)),
      add(el('div', 'yxp-heading'), title, org),
      el('div', 'yxp-spacer'),
      add(el('div', 'yxp-topactions'), refs.display, team, iconButton('gear', '打开设置', openOptions),
        iconButton('close', '关闭面板', close))
    );

    // 筛选区
    const filters = el('div', 'yxp-filters');
    refs.filters = filters;

    // 主体
    const body = el('div', 'yxp-body');
    refs.body = body;
    refs.stateBox = el('div', 'yxp-state yxp-hidden');
    refs.sections = el('div', 'yxp-sections');
    refs.missingNotice = el('div', 'yxp-missing-notice yxp-hidden');
    refs.missingNotice.setAttribute('role', 'group');
    refs.missingNotice.setAttribute('aria-label', '未填工时筛选');
    add(refs.sections, refs.missingNotice);

    refs.secOverview = el('section', 'yxp-sec yxp-overview');
    refs.secCalendar = el('section', 'yxp-sec');
    refs.secGroups = el('section', 'yxp-sec');
    refs.secTable = el('section', 'yxp-sec');
    const nav = buildViewTabs([
      [refs.secOverview, refs.secCalendar], [refs.secGroups], [refs.secTable]
    ]);
    add(body, refs.stateBox, refs.sections);

    // 底部
    const foot = el('div', 'yxp-foot');
    refs.footStatus = el('div', 'yxp-status', '');
    add(foot,
      refs.footStatus,
      btn('yxp-btn ghost', '复制 Markdown', copyMarkdown),
      btn('yxp-btn', '导出 CSV', exportCsv)
    );

    add(card, top, filters, nav, body, foot);
    add(overlay, card);
    add(root, overlay);
    refs.root.appendChild(root);
    refs.overlay = overlay;

    renderFilters();
  }

  function iconButton(icon, label, handler) {
    const button = btn('yxp-x', '', handler);
    button.title = label;
    button.setAttribute('aria-label', label);
    return add(button, NS.ui.icon(icon, 17));
  }

  function buildViewTabs(sections) {
    const nav = el('div', 'yxp-nav');
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', '工时统计视图');
    refs.views = {};
    refs.tabs = {};
    VIEWS.forEach(function ([key, label], index) {
      const tab = btn('yxp-navitem', label, function () { selectView(key); });
      if (key === 'tasks') {
        refs.missingBadge = el('span', 'yxp-missing-badge yxp-hidden');
        add(tab, refs.missingBadge);
      }
      const page = add(el('div', 'yxp-view'), ...sections[index]);
      tab.id = HOST_ID + '-tab-' + key;
      page.id = HOST_ID + '-view-' + key;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', page.id);
      page.setAttribute('role', 'tabpanel');
      page.setAttribute('aria-labelledby', tab.id);
      refs.tabs[key] = tab;
      refs.views[key] = page;
      add(nav, tab);
      add(refs.sections, page);
    });
    nav.onkeydown = function (event) {
      const current = VIEWS.findIndex(function (view) { return refs.tabs[view[0]] === event.target; });
      if (current < 0) return;
      const last = VIEWS.length - 1;
      const next = { ArrowLeft: (current + last) % VIEWS.length, ArrowRight: (current + 1) % VIEWS.length, Home: 0, End: last }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectView(VIEWS[next][0], true);
    };
    syncViewTabs();
    return nav;
  }

  function syncViewTabs() {
    VIEWS.forEach(function ([key]) {
      const selected = state.view === key;
      refs.tabs[key].setAttribute('aria-selected', String(selected));
      refs.tabs[key].tabIndex = selected ? 0 : -1;
      refs.views[key].hidden = !selected;
    });
  }

  function selectView(key, focus) {
    state.view = key;
    syncViewTabs();
    refs.body.scrollTop = 0;
    renderAll();
    if (focus) refs.tabs[key].focus();
  }

  /* ---------------------------------------------------------------- 筛选行 */

  function renderFilters() {
    refs.display.disabled = state.loading || !state.hasSnapshot || !taskScopeRows().length;
    const active = refs.root.activeElement;
    const focusKey = active && refs.filters.contains(active) ? active.dataset.focusKey : '';
    if (refs.memberPicker) {
      const keepList = refs.memberPicker.querySelector('.yxp-plist');
      refs.memberPickerScroll = keepList ? keepList.scrollTop : 0;
    }
    const box = clear(refs.filters);
    const presets = NS.period.picker({
      key: state.rangeKey, start: state.start, end: state.end,
      onChange: applyRange, disabled: state.submitting || !state.ctx
    });

    const memberBox = el('div', 'yxp-memberbox');
    const pickBtn = btn('yxp-btn', memberSummaryText(), function () {
      state.pickerOpen = !state.pickerOpen;
      if (state.pickerOpen) state.memberSearch = '';
      renderFilters();
      if (state.pickerOpen) {
        const search = refs.memberPicker.querySelector('.yxp-membersearch');
        if (search) search.focus();
      }
    });
    pickBtn.dataset.focusKey = 'members';
    pickBtn.setAttribute('aria-label', '选择统计成员，' + memberSummaryText());
    pickBtn.setAttribute('aria-expanded', String(state.pickerOpen));
    refs.memberPickBtn = pickBtn;
    add(memberBox, pickBtn);
    refs.memberBox = memberBox;
    if (state.pickerOpen) {
      if (!refs.memberPicker) refs.memberPicker = buildMemberPicker();
      add(memberBox, refs.memberPicker);
    } else {
      refs.memberPicker = null;
      refs.memberPickerScroll = 0;
    }

    const advanced = btn('yxp-btn ghost', '日期与口径', function () {
      state.filtersOpen = !state.filtersOpen;
      state.pickerOpen = false;
      renderFilters();
    });
    advanced.dataset.focusKey = 'advanced';
    advanced.setAttribute('aria-expanded', String(state.filtersOpen));

    const label = state.loading ? '暂停查询' : state.paused ? '继续查询' : state.hasSnapshot ? '刷新' : '查询';
    const refreshBtn = btn('yxp-btn' + (state.paused || !state.hasSnapshot ? ' primary' : ''), label, function () {
      if (!state.loading) return load({ force: true, resume: state.paused });
      state.loadController.abort('pause');
      refreshBtn.textContent = '正在暂停…';
      refreshBtn.disabled = true;
    });
    refreshBtn.dataset.focusKey = 'refresh';
    refreshBtn.disabled = state.submitting;
    if (!state.loading && !state.paused) refreshBtn.prepend(NS.ui.icon('refresh', 14));

    const status = NS.ui.taskScopeButton({
      root: refs.root, prefs: state.prefs, orgId: state.ctx && state.ctx.orgId,
      rows: () => state.hasSnapshot ? state.rows : [],
      disabled: state.submitting || (state.loading && !state.hasSnapshot)
    });
    add(box, add(el('div', 'yxp-rangebar'), presets,
      add(el('div', 'yxp-querytools'), advanced, status, memberBox, refreshBtn)
    ));

    if (state.filtersOpen) add(box, renderAdvancedFilters());

    refs.status = el('div', 'yxp-status');
    refs.status.setAttribute('role', 'status');
    add(box, add(el('div', 'yxp-querymeta'),
      el('span', 'yxp-hint', '按' + basisLabel(state.dateBasis) + '归集'), refs.status));
    if (state.fieldWarn) {
      const warnRow = el('div', 'yxp-note yxp-warnnote', state.fieldWarn);
      add(warnRow, btn('yxp-btn ghost yxp-tiny', '打开设置', openOptions));
      add(box, warnRow);
    }
    if (state.memberErrors.length) {
      const text = state.memberErrors.map(function (member) {
        return member.name + '（' + member.error + '）';
      }).join('、');
      add(box, el('div', 'yxp-note yxp-badnote',
        '以下成员未计入统计：' + text + (state.paused ? '。可继续查询。' : '。可刷新重试。')));
    }
    if (state.dateBasis === 'finishTime') {
      add(box, el('div', 'yxp-note',
        '按实际完成时间筛选计划完成日前后各 ' + NS.rangeData.FINISH_PAD_DAYS + ' 天的候选任务，可能有遗漏。'));
    }
    restoreMemberPickerScroll();
    if (focusKey) {
      const next = box.querySelector('[data-focus-key="' + focusKey + '"]') ||
        (focusKey === 'apply-dates' && advanced);
      if (next && !next.disabled) next.focus({ preventScroll: true });
    } else if (active && refs.memberPicker && refs.memberPicker.contains(active)) {
      active.focus({ preventScroll: true });
    }
    renderStatus();
  }

  function renderAdvancedFilters() {
    const draft = state.dateDraft || (state.dateDraft = { start: state.start, end: state.end });
    const form = el('form', 'yxp-advanced yxp-frow');
    add(form, NS.period.more({ key: state.rangeKey, onChange: applyRange, disabled: state.submitting || !state.ctx }));
    for (const [key, label] of [['start', '开始日期'], ['end', '结束日期']]) {
      const input = el('input', 'yxp-input yxp-num');
      input.type = 'date';
      input.value = draft[key];
      input.dataset.focusKey = key;
      input.oninput = function () { draft[key] = input.value; };
      if (state.rangeError) input.setAttribute('aria-invalid', 'true');
      add(form, add(el('label', 'yxp-field'), el('span', 'yxp-flabel', label), input));
    }
    const apply = btn('yxp-btn', '应用日期');
    apply.type = 'submit';
    apply.dataset.focusKey = 'apply-dates';
    form.onsubmit = function (event) {
      event.preventDefault();
      onCustomRange(draft.start, draft.end);
    };
    const basis = el('select', 'yxp-select');
    basis.dataset.focusKey = 'basis';
    BASIS_OPTIONS.forEach(function (option) {
      const item = el('option', '', option.optLabel);
      item.value = option.key;
      add(basis, item);
    });
    basis.value = state.dateBasis;
    basis.onchange = async function () {
      const next = basis.value;
      if (!await confirmQueryChange()) {
        basis.value = state.dateBasis;
        return;
      }
      state.dateBasis = next;
      state.dayFilter = null;
      NS.store.setPrefs({ dateBasis: next }).catch(error => {
        toast('归集口径保存失败：' + errMsg(error), 'error');
      });
      load({ selection: true });
    };
    add(form, apply, add(el('label', 'yxp-field'), el('span', 'yxp-flabel', '归集口径'), basis));
    if (state.rangeError) add(form, el('span', 'yxp-note yxp-bad', state.rangeError));
    return form;
  }

  function restoreMemberPickerScroll() {
    if (!refs.memberPicker || !refs.memberPickerScroll) return;
    const pl = refs.memberPicker.querySelector('.yxp-plist');
    if (pl) pl.scrollTop = refs.memberPickerScroll;
  }

  function memberSummaryText() {
    const me = selfName();
    const count = state.memberIds.length;
    if (!state.includeSelf) return count === 1 ? firstMemberName() : '成员 ' + count + ' 人';
    return count ? me + ' 等 ' + (count + 1) + ' 人' : '只看我';
  }

  function firstMemberName() {
    const id = state.memberIds[0];
    const c = id && state.contacts[id];
    return (c && c.name) || id || '';
  }

  function buildMemberPicker() {
    const box = el('div', 'yxp-picker');
    box.onclick = function (ev) { ev.stopPropagation(); };
    add(box, el('h4', '', '通讯录（本地积累，云效没有可用的成员搜索接口）'));

    const search = el('input', 'yxp-input yxp-membersearch');
    search.type = 'search';
    search.placeholder = '搜索成员姓名或 ID';
    search.setAttribute('aria-label', '搜索成员');
    search.value = state.memberSearch;
    add(box, search);

    const list = el('div', 'yxp-plist');
    const entries = [];
    const selfId = String((state.ctx && state.ctx.userId) || '');

    // 「我」也要有一个复选框：只加同事却摘不掉自己，就永远看不了「单看某个人」
    const selfItem = el('div', 'yxp-pitem');
    const selfLabel = el('label', '');
    const selfCb = el('input', '');
    selfCb.type = 'checkbox';
    selfCb.checked = !!state.includeSelf;
    selfCb.onchange = function () { onToggleSelf(selfCb.checked, selfCb); };
    add(selfLabel, selfCb, el('span', '', selfName() + '（我）'));
    add(selfItem, selfLabel);
    add(list, selfItem);
    entries.push({ node: selfItem, text: selfName() + ' 我 ' + selfId });

    const ids = Object.keys(state.contacts || {});
    ids.sort(function (a, b) {
      const na = (state.contacts[a] && state.contacts[a].name) || a;
      const nb = (state.contacts[b] && state.contacts[b].name) || b;
      return String(na).localeCompare(String(nb), 'zh-Hans-CN');
    });
    let shown = 0;
    ids.forEach(function (id) {
      if (id === selfId) return;
      shown++;
      const c = state.contacts[id] || {};
      const item = el('div', 'yxp-pitem');
      const label = el('label', '');
      const cb = el('input', '');
      cb.type = 'checkbox';
      cb.checked = state.memberIds.indexOf(id) >= 0;
      cb.onchange = function () { onToggleMember(id, cb.checked, cb); };
      add(label, cb, el('span', '', c.name || id));
      const rm = btn('yxp-x', '✕', function () { onRemoveContact(id); });
      rm.title = '从通讯录移除';
      add(item, label, rm);
      add(list, item);
      entries.push({ node: item, text: (c.name || '') + ' ' + id });
    });
    const emptyContacts = !shown ? el('div', 'yxp-status', '通讯录还是空的，先点下面的「从当前视图导入同事」。') : null;
    if (emptyContacts) add(list, emptyContacts);
    const noMatch = el('div', 'yxp-status yxp-hidden', '没有匹配的成员');
    add(list, noMatch);
    search.oninput = function () {
      state.memberSearch = search.value;
      const keyword = search.value.trim().toLowerCase();
      let matched = 0;
      entries.forEach(function (entry) {
        const visible = !keyword || entry.text.toLowerCase().includes(keyword);
        entry.node.classList.toggle('yxp-hidden', !visible);
        if (visible) matched++;
      });
      if (emptyContacts) emptyContacts.classList.toggle('yxp-hidden', !!keyword);
      noMatch.classList.toggle('yxp-hidden', !keyword || matched > 0);
      list.scrollTop = 0;
    };
    search.oninput();
    add(box, list);

    const foot = el('div', 'yxp-pfoot');
    refs.importBtn = btn('yxp-btn', '从当前视图导入同事', importColleagues);
    refs.importBtn.title = '扫描当前项目或视图最多 600 条工作项的负责人，不包含没有任务的成员';
    if (state.importing) setImportBtnBusy(true);
    add(foot,
      refs.importBtn,
      btn('yxp-btn ghost', '只看我', async function () {
        if (!await confirmQueryChange()) return;
        state.memberIds = [];
        state.includeSelf = true;
        saveMembers();
        invalidateMemberPicker();
        load({ selection: true });
      }),
      btn('yxp-btn ghost', '不含我', function () {
        if (!state.memberIds.length) {
          toast('先勾选至少一位同事，再把自己摘掉。', 'error');
          return;
        }
        onToggleSelf(false);
      })
    );
    add(box, foot);
    return box;
  }

  function invalidateMemberPicker() {
    refs.memberPicker = null;
  }

  // 通讯录内容签名：只有真的增删了人才重建选择器
  function contactsSig(map) {
    return Object.keys(map || {}).sort().join(',');
  }

  function refreshMemberSummary() {
    if (!refs.memberPickBtn) return;
    const label = memberSummaryText();
    refs.memberPickBtn.textContent = label;
    refs.memberPickBtn.setAttribute('aria-label', '选择统计成员，' + label);
  }

  async function confirmQueryChange() {
    if (state.submitting) {
      toast('正在提交工时改动，请等提交完成。', 'info');
      return false;
    }
    if (!Object.keys(state.edits).length) return true;
    return NS.ui.confirmDialog(refs.root, {
      title: '切换统计范围？',
      body: '当前任务明细有未提交的编辑。切换后将加载新范围，未提交的改动会丢失。',
      cancelText: '保留编辑',
      okText: '丢弃并切换',
      danger: true
    });
  }

  async function onToggleMember(id, on, control) {
    const i = state.memberIds.indexOf(id);
    // 取消最后一个人、且自己也没勾上 —— 那就一个人都不剩了，拦下来
    if (!on && i >= 0 && state.memberIds.length === 1 && !state.includeSelf) {
      toast('至少要选一个人。想看自己的话，勾上「' + selfName() + '（我）」。', 'error');
      const cb = refs.memberPicker && refs.memberPicker.querySelector('input[type=checkbox]:not(:checked)');
      if (cb) cb.checked = true;
      invalidateMemberPicker();
      renderFilters();
      return;
    }
    if (!await confirmQueryChange()) { control.checked = !on; return; }
    if (on && i < 0) state.memberIds.push(id);
    if (!on && i >= 0) state.memberIds.splice(i, 1);
    saveMembers();
    refreshMemberSummary();
    load({ selection: true });
  }

  async function onToggleSelf(on, cb) {
    if (!on && !state.memberIds.length) {
      toast('至少要选一个人。先勾一位同事，再把自己摘掉。', 'error');
      if (cb) cb.checked = true;                  // 勾回去，别让界面停在一个不成立的状态
      return;
    }
    if (!await confirmQueryChange()) { if (cb) cb.checked = !on; return; }
    state.includeSelf = !!on;
    if (!cb) invalidateMemberPicker();
    saveMembers();
    refreshMemberSummary();
    load({ selection: true });
  }

  async function onRemoveContact(id) {
    const orgId = state.ctx && state.ctx.orgId;
    if (!orgId) return;
    const selected = state.memberIds.includes(id);
    if (selected && !await confirmQueryChange()) return;
    try {
      const book = await NS.store.removeContact(orgId, id);
      if (!state.open || !state.ctx || state.ctx.orgId !== orgId) return;
      state.contacts = book;
      state.contactsSig = contactsSig(book);
      const list = refs.memberPicker && refs.memberPicker.querySelector('.yxp-plist');
      const top = list ? list.scrollTop : 0;
      invalidateMemberPicker();
      if (selected) {
        state.memberIds = state.memberIds.filter(function (memberId) { return memberId !== id; });
        if (!state.memberIds.length) state.includeSelf = true;
        saveMembers();
        load({ selection: true });
      } else {
        renderFilters();
      }
      const next = refs.memberPicker && refs.memberPicker.querySelector('.yxp-plist');
      if (next) next.scrollTop = top;
    } catch (error) {
      toast('移除联系人失败：' + errMsg(error), 'error');
    }
  }

  function rememberFilters(patch) {
    NS.store.setPanelState(state.ctx, 'personal', patch).catch(error => {
      toast('本次选择已生效，保存筛选失败：' + errMsg(error), 'error');
    });
  }

  async function applyRange(range) {
    if (!state.rangeError && state.rangeKey === range.key &&
        state.start === range.start && state.end === range.end) return;
    if (!await confirmQueryChange()) return;
    state.rangeKey = range.key;
    state.start = range.start;
    state.end = range.end;
    state.dateDraft = null;
    state.rangeError = '';
    state.dayFilter = null;
    state.filtersOpen = false;
    rememberFilters({ range, defaultRange: state.prefs.defaultRange });
    load({ selection: true });
  }

  function onCustomRange(start, end) {
    if (!start || !end || start > end) {
      state.rangeError = !start || !end ? '请选择完整的开始和结束日期。' : '结束日期不能早于开始日期。';
      renderFilters();
      return;
    }
    return applyRange({ key: 'custom', start, end });
  }

  function renderStatus() {
    if (!refs.status) return;
    const range = state.start && state.end ? state.start + ' 至 ' + state.end : '';
    const bits = [range];
    if (state.loading || state.paused) {
      const p = state.progress;
      const label = state.loading ? '查询中' : state.error ? '查询中断' : '已暂停';
      bits.push(p && p.total ? label + ' ' + p.done + '/' + p.total + ' 位成员' : label);
      if (p && p.loaded) bits.push('已读取 ' + p.loaded + ' 条');
      if (state.hasSnapshot && !state.memberErrors.length) bits.push('显示上次结果');
    }
    if (state.hasSnapshot) {
      if (!state.loading) bits.push('共 ' + taskScopeRows().length + ' 条');
      const scope = taskScope();
      if (scope !== 'all') bits.push(truncate(NS.stats.taskScopeLabel(scope), 40));
      if (state.truncated) bits.push('已达分页上限，数据可能不全');
      if (state.loadedAt) {
        const d = new Date(state.loadedAt);
        bits.push('更新于 ' + U.toYMD(d) + ' ' + d.toLocaleTimeString('zh-CN', {
          hour: '2-digit', minute: '2-digit', hour12: false
        }));
      }
    }
    refs.status.textContent = bits.filter(Boolean).join(' · ');

    if (refs.footStatus) {
      const parts = [];
      if (state.fieldMap && state.fieldMap.lowConfidence) parts.push('工时字段为低置信匹配，可在设置页手动指定');
      // 详细的失败原因已经在筛选区那条醒目提示里了，这里只留一个计数，避免重复刷屏
      if (state.memberErrors.length) {
        parts.push(state.memberErrors.length + ' 位成员加载失败，统计不含其数据（见上方提示）');
      }
      if (state.error && state.hasSnapshot) {
        parts.push((state.paused ? '可继续查询：' : '刷新失败，显示上次结果：') + state.error.message);
      }
      refs.footStatus.textContent = parts.join(' · ');
      refs.footStatus.className = 'yxp-status' + (state.memberErrors.length || state.error ? ' yxp-bad' : '');
    }
  }

  /* ---------------------------------------------------------------- 数据加载 */

  async function ensureConfig() {
    try {
      state.prefs = await NS.store.getPrefs();
    } catch (e) {
      state.prefs = {};
    }
    // 只在首次启动时从存储取：setPrefs 是异步的，而 onToggleSelf 改完 state 立刻就 load()，
    // 这里若每次都读，会在写入落盘前读到旧值，把用户刚点的选择顶回去。
    if (!state.booted) state.includeSelf = state.prefs.includeSelf !== false;
    applyTheme();
    // 成员按组织分桶，在 rangeData.resolve() 识别组织后读取。
  }

  function saveMembers() {
    const orgId = state.ctx && state.ctx.orgId;
    if (!orgId) return;
    Promise.all([
      NS.store.setMembers(orgId, state.memberIds.slice()),
      NS.store.setPrefs({ includeSelf: !!state.includeSelf })
    ]).then(function () {
      if (NS.summarybar && typeof NS.summarybar.refresh === 'function') NS.summarybar.refresh();
    }).catch(function () {});
  }

  /** 选中的总人数（含自己）。为 0 时不该发查询——一个人都没选，拉回来必然是空表 */
  function pickedCount() {
    return (state.includeSelf ? 1 : 0) + state.memberIds.length;
  }

  function selfName() {
    return (state.ctx && state.ctx.name) || '我';
  }

  function showSnapshot(snapshot) {
    state.rows = snapshot.rows || [];
    state.hasSnapshot = true;
    state.snapshotKey = snapshot.cacheKey;
    state.memberErrors = snapshot.memberErrors || [];
    state.truncated = !!snapshot.truncated;
    state.loadedAt = Number(snapshot.savedAt) || 0;
  }

  async function load(options) {
    if (state.submitting) return;
    const mode = options || {};
    ensureMounted();
    if (state.loadController) state.loadController.abort();
    const controller = new AbortController();
    state.loadController = controller;
    const seq = ++state.reqSeq;
    let keepVisible = !mode.selection && state.hasSnapshot;
    state.loading = true;
    state.paused = false;
    state.error = null;
    state.progress = null;
    if (!keepVisible) {
      state.hasSnapshot = false;
      state.tablePage = 0;
      state.memberErrors = [];
      state.fieldWarn = '';
      state.truncated = false;
    }
    renderFilters();
    if (!keepVisible) renderLoadingBody();
    else if (!taskScopeRows().length) renderEmptyBody();
    else renderEditBar();

    try {
      await ensureConfig();
      if (seq !== state.reqSeq) return;
      // 把界面上的实时选择带进去，别让 resolve 回读存储把它覆盖掉（详见 rangeData.resolve 注释）。
      // 初次打开和重新打开时，读取当前组织最近保存的成员范围。
      const scope = await NS.rangeData.resolve(state.prefs, state.booted && !mode.reopen ? {
        includeSelf: state.includeSelf,
        memberIds: state.memberIds
      } : null);
      if (seq !== state.reqSeq) return;
      if (!state.booted || mode.reopen || !state.ctx || state.ctx.orgId !== scope.ctx.orgId ||
          state.ctx.userId !== scope.ctx.userId) {
        const saved = await NS.store.getPanelState(scope.ctx, 'personal');
        if (seq !== state.reqSeq) return;
        const preset = (saved.defaultRange === state.prefs.defaultRange && NS.period.resolve(saved.range)) ||
          NS.rangeData.rangeFromPrefs(state.prefs);
        state.rangeKey = preset.key;
        state.start = preset.start;
        state.end = preset.end;
        state.dateDraft = null;
        state.rangeError = '';
        state.dateBasis = state.prefs.dateBasis || 'planEnd';
        state.search = typeof saved.search === 'string' ? saved.search : '';
      }
      state.ctx = scope.ctx;
      state.includeSelf = scope.includeSelf !== false;
      state.memberIds = scope.memberIds.slice();
      state.memberOrgId = String((scope.ctx && scope.ctx.orgId) || '');
      state.contacts = scope.contacts || {};
      if (refs.org) refs.org.textContent = (state.ctx && (state.ctx.orgName || state.ctx.orgId)) || '未知组织';
      const sig = contactsSig(state.contacts);
      if (sig !== state.contactsSig) {
        state.contactsSig = sig;
        invalidateMemberPicker();
      }
      state.fieldMap = scope.fieldMap;
      state.fieldWarn = scope.fieldWarn;

      const query = {
        start: state.start,
        end: state.end,
        dateBasis: state.dateBasis,
        excludeCancelled: state.prefs.excludeCancelled !== false
      };
      const key = NS.rangeData.cacheKey(scope, query);
      if (keepVisible && key !== state.snapshotKey) {
        keepVisible = false;
        state.hasSnapshot = false;
        state.memberErrors = [];
        state.truncated = false;
        state.tablePage = 0;
        state.dayFilter = null;
        renderFilters();
        renderLoadingBody();
      }
      const result = await NS.rangeData.loadSnapshot(scope, Object.assign({}, query, {
        signal: controller.signal,
        force: !!mode.force,
        resume: !!mode.resume,
        onProgress: function (p) {
          if (seq !== state.reqSeq) return;
          state.progress = p;
          renderStatus();
        }
      }));
      if (seq !== state.reqSeq) return;

      const snapshot = result.snapshot;
      state.paused = !!result.paused;
      state.progress = state.paused ? result.progress : null;
      if (result.error) state.error = { kind: 'other', message: errMsg(result.error) };
      if (snapshot) {
        state.selection = { scope, query };
        showSnapshot(snapshot);
      }
      if (!keepVisible) {
        state.edits = {};
        state.failed = {};
        state.failedDetail = {};
        state.groupFilter = null;
      }
      state.booted = true;
      state.loading = false;
      if (!state.hasSnapshot) {
        renderFilters();
        renderAll();
        return;
      }
      // 重新取数后仍停在旧的单日下钻上，很容易出现「明细 0 / N 条」而用户不知道为什么
      const scopedRows = taskScopeRows();
      if (state.dayFilter && scopedRows.every(function (r) { return r.date !== state.dayFilter; })) {
        state.dayFilter = null;
      }
      // 置顶开关跟着设置页的总开关走（面板里可临时取消勾选，重新取数时回到设置的值）
      state.missingTop = !(state.prefs && state.prefs.warnMissingEst === false);
      renderFilters();
      renderAll();
      if (mode.force && !state.paused && NS.summarybar && typeof NS.summarybar.refresh === 'function') {
        NS.summarybar.refresh();
      }
    } catch (e) {
      if (seq !== state.reqSeq) return;
      state.loading = false;
      const msg = errMsg(e);
      state.error = {
        message: msg,
        kind: e && e.__yxwtField ? 'field' : (msg.indexOf('未登录') >= 0 ? 'login' : 'other')
      };
      renderFilters();
      renderAll();
    } finally {
      if (seq === state.reqSeq) state.loadController = null;
    }
  }

  /* ---------------------------------------------------------------- 主体状态：加载中 / 出错 / 空 */

  function showStateBox() {
    refs.missingBadge.classList.add('yxp-hidden');
    refs.sections.classList.add('yxp-hidden');
    refs.stateBox.classList.remove('yxp-hidden');
    return clear(refs.stateBox);
  }

  function showSections() {
    refs.stateBox.classList.add('yxp-hidden');
    refs.sections.classList.remove('yxp-hidden');
  }

  function renderLoadingBody() {
    const box = showStateBox();
    const cards = el('div', 'yxp-cards');
    for (let i = 0; i < 5; i++) {
      const s = el('div', 'yxp-skel');
      s.style.height = '68px';
      add(cards, s);
    }
    const bar = el('div', 'yxp-skel');
    bar.style.height = '150px';
    bar.style.marginTop = '12px';
    add(box, el('div', 'yxp-status', '正在查询工作项…'), cards, bar);
    box.className = 'yxp-state';
    box.style.textAlign = 'left';
  }

  function renderInterruptedBody() {
    const box = showStateBox();
    box.className = 'yxp-state';
    box.style.textAlign = 'center';
    const kind = state.error && state.error.kind;
    const title = state.paused ? (state.error ? '查询中断' : '查询已暂停') :
      (kind === 'login' ? '需要先登录云效' : '统计失败');
    add(box, el('div', 'big', title));
    add(box, el('div', 'msg', state.error ? state.error.message : '继续查询后，将接着加载尚未完成的成员。'));

    const acts = el('div', 'acts');
    add(acts, btn('yxp-btn primary', state.paused ? '继续查询' : '重试', function () {
      load({ force: true, resume: state.paused });
    }));
    if (kind === 'login') {
      const a = el('a', 'yxp-btn', '去登录云效');
      a.href = 'https://devops.aliyun.com/projex/workitem';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.textDecoration = 'none';
      add(acts, a);
    }
    if (kind === 'field') add(acts, btn('yxp-btn', '打开设置页手动指定字段', openOptions));
    add(box, acts);
  }

  function renderEmptyBody() {
    const box = showStateBox();
    box.className = 'yxp-state';
    box.style.textAlign = 'center';
    const scope = taskScope();
    if (scope !== 'all' && state.rows.length) {
      add(box, el('div', 'big', scope === 'completed' ? '这个区间没有已完成任务' : '这个区间没有符合所选状态的任务'),
        el('div', 'msg', '当前共 ' + state.rows.length + ' 条任务。可在上方“任务状态”中调整筛选。'),
        add(el('div', 'acts'), btn('yxp-btn primary', '查看全部任务', function () {
          NS.store.setTaskScope(state.ctx.orgId, 'all').catch(error => toast(errMsg(error), 'error'));
        })));
      return;
    }
    add(box, el('div', 'big', '这个区间没有查到工作项'));
    add(box, el('div', 'msg', '试试换个时间范围，或把归集口径从「' + basisLabel(state.dateBasis) +
      '」换成别的，也可能是这些任务没填工时字段。'));
    const acts = el('div', 'acts');
    if (!state.loading && !state.paused) {
      add(acts, btn('yxp-btn primary', '刷新此区间', function () { load({ force: true }); }));
    }
    add(acts, btn('yxp-btn', '打开设置', openOptions));
    add(box, acts);
  }

  function basisLabel(key) {
    for (let i = 0; i < BASIS_OPTIONS.length; i++) if (BASIS_OPTIONS[i].key === key) return BASIS_OPTIONS[i].label;
    return key;
  }

  /* ---------------------------------------------------------------- 渲染：总入口 */

  function renderAll() {
    refs.display.disabled = state.loading || !state.hasSnapshot || !taskScopeRows().length;
    if ((state.error || state.paused) && !state.hasSnapshot) { renderInterruptedBody(); return; }
    if (state.loading && !state.hasSnapshot) { renderLoadingBody(); return; }
    if (!state.hasSnapshot) { renderStatus(); return; }
    const rows = taskScopeRows();
    // 切换区间、任务状态或展示口径后，不能留着无效的漏填筛选。
    if (state.missingOnly === 'both' && !(canWarnMissing('est') && canWarnMissing('act'))) {
      state.missingOnly = priorityField();
    }
    if (state.missingOnly && !rows.some(r => isMissing(r, state.missingOnly))) state.missingOnly = '';
    if (!rows.length) { renderEmptyBody(); return; }
    showSections();
    if (state.view !== 'tasks') renderMissingNotice();
    renderOverview();
    renderCalendar();
    renderGroups();
    renderTable();
    renderStatus();
  }

  /* -------------------------------------------------- 统计展示口径（预计 / 实际 / 两者） */

  /**
   * 展示指标（热力图着色、日均、未填告警、分组排序）拿哪个字段当基准。
   * 天然双值的地方（预计/实际/偏差三张卡、明细两列、CSV）不受这里影响，它们本来就并排给。
   */
  function hoursBasis() {
    const b = state.prefs && state.prefs.hoursBasis;
    return b === 'actual' || b === 'both' ? b : 'estimated';
  }

  function taskScope() {
    return NS.stats.taskScopeFor(state.prefs, state.ctx && state.ctx.orgId);
  }

  function workDiffBasis() {
    const b = state.prefs && state.prefs.workDiffBasis;
    return b === 'estimated' || b === 'actual' ? b : 'max';
  }

  function workDiffBasisLabel() {
    const b = workDiffBasis();
    return b === 'estimated' ? '预计工时' : (b === 'actual' ? '实际工时' : '预计/实际逐任务取较大值');
  }

  function usesEst() { const b = hoursBasis(); return b === 'estimated' || b === 'both'; }
  function usesAct() { const b = hoursBasis(); return b === 'actual' || b === 'both'; }

  /** 只能选一个字段的场景（热力图着色、分组排序）用它 —— both 时默认落在预计上 */
  function primaryField() { return hoursBasis() === 'actual' ? 'act' : 'est'; }

  /** 界面上叫什么：字段名是运行时探测的，能拿到真名就用真名 */
  function fieldLabel(which) {
    const fm = state.fieldMap || {};
    const f = which === 'act' ? fm.actual : fm.estimated;
    return (f && f.name) || (which === 'act' ? '实际工时' : '预计工时');
  }

  /* -------------------------------------------------- 未填工时的警示 */

  // 工时列可能只读；提醒只取决于展示口径和字段是否已识别。
  function canWarnMissing(which) {
    if (state.prefs && state.prefs.warnMissingEst === false) return false;
    const fm = state.fieldMap || {};
    if (which === 'est') return !!(usesEst() && fm.estimated && fm.estimated.id);
    if (which === 'act') return !!(usesAct() && fm.actual && fm.actual.id);
    return canWarnMissing('est') || canWarnMissing('act');
  }

  function isMissing(r, which) {
    if (!r || r.isCancelled || !which) return false;
    if (which === 'both') return isMissing(r, 'est') || isMissing(r, 'act');
    return canWarnMissing(which) && effective(r, which) <= 0;
  }

  // 双口径下预计优先，避免实际工时普遍未登记时整张表都是红色。
  function priorityField() {
    return state.missingOnly === 'act' || !canWarnMissing('est') ? 'act' : 'est';
  }

  function missingCounts(rows) {
    const counts = { est: 0, act: 0, both: 0 };
    rows.forEach(function (r) {
      const est = isMissing(r, 'est');
      const act = isMissing(r, 'act');
      if (est) counts.est++;
      if (act) counts.act++;
      if (est || act) counts.both++;
    });
    return counts;
  }

  function renderMissingNotice() {
    const notice = clear(refs.missingNotice);
    const badge = refs.missingBadge;
    const inTable = state.view === 'tasks';
    const selected = inTable && state.missingOnly;
    const enabled = canWarnMissing();
    const totals = missingCounts(enabled ? taskScopeRows() : []);
    badge.classList.toggle('yxp-hidden', !totals.both);
    badge.textContent = totals.both ? '未填 ' + totals.both : '';
    badge.title = '当前任务状态范围内未填工时的任务数，同一任务只计一次';
    // 明细页的按钮数量与点击后的列表一致；页签始终显示当前统计范围的去重数。
    const local = inTable && (state.dayFilter || state.groupFilter || state.search.trim());
    const counts = enabled && local ? missingCounts(visibleRows(true)) : totals;
    if (inTable && refs.missingPin) refs.missingPin.classList.toggle('yxp-hidden', !counts.both);
    notice.classList.toggle('yxp-hidden', !counts.both && !selected);
    if (!counts.both && !selected) return;
    // 有筛选且最后一条刚补完时，保留清除入口，避免留下不知如何退出的空表。
    notice.classList.toggle('is-clear', !counts.both);
    const title = el('strong', 'yxp-missing-title', !counts.both ? '当前没有待补工时' : local ? '筛选内待补工时' : '工时待补');
    title.prepend(NS.ui.icon(counts.both ? 'alert' : 'check', 18));
    add(notice, title);
    const labels = { est: '未填预计', act: '未填实际', both: '任一未填' };
    Object.keys(labels).forEach(function (which) {
      const active = selected === which;
      if (!active && (!counts[which] || (which === 'both' && !(counts.est && counts.act)))) return;
      const primary = counts.both && which === (counts.est ? 'est' : 'act');
      const button = btn('yxp-btn' + (primary ? ' priority' : ''), labels[which], function () {
        toggleMissingOnly(which);
      });
      button.dataset.missing = which;
      button.setAttribute('aria-pressed', String(active));
      button.title = active ? '取消未填筛选' : which === 'both' ? '查看任一项未填的任务' : '查看未填' + fieldLabel(which) + '的任务';
      add(button, el('b', '', counts[which]), el('span', '', '条'));
      if (!active) add(button, el('span', '', '›'));
      add(notice, button);
    });
    if (selected) {
      add(notice, btn('yxp-btn yxp-missing-clear', '清除未填筛选', function () { toggleMissingOnly(selected); }));
    }
  }

  function toggleMissingOnly(which) {
    if (state.view !== 'tasks') return showTasks({ missing: which });
    state.missingOnly = state.missingOnly === which ? '' : which;
    state.tablePage = 0;
    renderTableBody();
    refs.tableWrap.scrollTop = 0;
    const button = refs.missingNotice.querySelector('[data-missing="' + which + '"]');
    (button || refs.tabs.tasks).focus();
  }

  function showTasks(filter) {
    state.dayFilter = filter.day || null;
    state.groupFilter = filter.group || null;
    state.missingOnly = filter.missing || '';
    if (state.search) rememberFilters({ search: '' });
    state.search = '';
    state.tablePage = 0;
    selectView('tasks', true);
  }

  /** 设置里的任务状态范围统一作用于概览、日历、分组和明细。 */
  function taskScopeRows() {
    return NS.stats.filterByTaskScope(state.rows, taskScope());
  }

  /** 当前明细表可见的行（任务状态范围 + 搜索 + 选中某天 + 只看未填） */
  function visibleRows(ignoreMissing) {
    const q = state.search.trim().toLowerCase();
    const missOnly = !ignoreMissing && state.missingOnly;
    return taskScopeRows().filter(function (r) {
      if (state.dayFilter && r.date !== state.dayFilter) return false;
      const group = state.groupFilter;
      if (group && String(NS.stats.groupKeyOf(r, group.by).key) !== group.key) return false;
      if (missOnly && !isMissing(r, missOnly)) return false;
      if (!q) return true;
      return (
        String(r.sn || '').toLowerCase().indexOf(q) >= 0 ||
        String(r.subject || '').toLowerCase().indexOf(q) >= 0 ||
        String(r.project || '').toLowerCase().indexOf(q) >= 0
      );
    });
  }

  function filterActive() {
    return taskScope() !== 'all' || !!(state.dayFilter || state.groupFilter || state.search.trim() ||
      (state.missingOnly && canWarnMissing()));
  }

  /* ---------------------------------------------------------------- 概览卡 */

  function renderOverview() {
    if (state.view !== 'overview') return;
    const sec = clear(refs.secOverview);
    const rows = taskScopeRows();
    const s = NS.stats.summarize(rows) || { count: 0, est: 0, act: 0, diff: 0, days: 0, avgPerDay: 0 };
    const od = NS.stats.overdue(rows, Date.now()) || { total: 0, overdue: 0, rate: 0 };

    const head = el('h2', 'yxp-sechead', '区间汇总');
    add(sec, head);

    const fm = state.fieldMap || {};
    const noEst = !(fm.estimated && fm.estimated.id);
    const noAct = !(fm.actual && fm.actual.id);

    const cards = el('div', 'yxp-metrics');
    // 只用预计的团队不该看到实际工时那一套，反之亦然；「偏差」是两者相减，只有都用时才有意义
    if (usesEst()) {
      add(cards, card(fieldLabel('est'), hours(s.est), 'h',
        noEst ? '字段未识别，按 0 计算' : '', noEst ? 'yxp-warn' : '', { prominent: !noEst }));
    }
    if (usesAct()) {
      add(cards, card(fieldLabel('act'), hours(s.act), 'h',
        noAct ? '字段未识别，按 0 计算' : '', noAct ? 'yxp-warn' : '', { prominent: !usesEst() && !noAct }));
    }
    add(cards, card('任务数', String(s.count), '', ''));

    if (hoursBasis() === 'both') {
      const diff = Number(s.diff) || 0;
      add(cards, card('偏差', (diff > 0 ? '+' : '') + hours(diff), 'h',
        fieldLabel('act') + ' − ' + fieldLabel('est'),
        diff < 0 ? 'yxp-good' : (diff > 0 ? 'yxp-warn' : '')));
    }

    const daysSub = (Number(s.days) || 0) + ' 个有效日';
    if (hoursBasis() === 'both') {
      add(cards, card('日均工时', hours(s.avgPerDay) + ' / ' + hours(s.avgPerDayAct), 'h',
        daysSub + ' · ' + fieldLabel('est') + ' / ' + fieldLabel('act')));
    } else {
      const v = hoursBasis() === 'actual' ? s.avgPerDayAct : s.avgPerDay;
      add(cards, card('日均工时', hours(v), 'h', daysSub));
    }

    const rate = Number(od.rate) || 0;
    add(cards, card('逾期率', hours(rate), '%', (od.overdue || 0) + '/' + (od.total || 0) + ' 逾期',
      rate > 20 ? 'yxp-bad' : ''));

    add(sec, cards);

    // 工时目标统一从新的一行开始；所有范围都有总工时和总偏差，本周/本月再追加截止今日两项。
    const workCards = el('div', 'yxp-cards yxp-workcards');

    const work = NS.workcalendar.summarize(state.start, state.end, dailyTarget(), pickedCount());
    let workSub = work.workdays + ' 个工作日 × ' + hours(work.dailyHours) + 'h';
    if (work.memberCount > 1) workSub += ' × ' + work.memberCount + ' 人';
    if (work.unsupportedYears.length) {
      workSub = '仅按周一至周五 · 缺少 ' + work.unsupportedYears.join('、') + ' 年安排，请更新脚本';
    }
    add(workCards, card('工作日总工时', hours(work.hours), 'h', workSub,
      work.unsupportedYears.length ? 'yxp-warn' : ''));

    addWorkDiffCard(workCards, '工时偏差', rows, work.hours, '工作日总工时');

    if (state.rangeKey === 'thisMonth' || state.rangeKey === 'thisWeek') {
      const today = U.toYMD(new Date());
      const throughEnd = today < state.end ? today : state.end;
      const through = NS.workcalendar.summarize(state.start, throughEnd, dailyTarget(), pickedCount());
      let throughSub = through.workdays + ' 个工作日 × ' + hours(through.dailyHours) + 'h';
      if (through.memberCount > 1) throughSub += ' × ' + through.memberCount + ' 人';
      if (through.unsupportedYears.length) {
        throughSub = '仅按周一至周五 · 缺少 ' + through.unsupportedYears.join('、') + ' 年安排，请更新脚本';
      }
      add(workCards, card('截止今日工时', hours(through.hours), 'h', throughSub,
        through.unsupportedYears.length ? 'yxp-warn' : ''));

      addWorkDiffCard(workCards, '截止今日工时偏差', rows, through.hours, '截止今日工时');
    }
    add(sec, workCards);
  }

  /**
   * 「跟工作日目标比」的偏差卡使用独立设置，不影响热力图、日均等展示口径。
   */
  function addWorkDiffCard(box, label, rows, targetHours, targetName) {
    const total = NS.stats.workHoursTotal(rows, workDiffBasis());
    const diff = total - targetHours;
    const sign = (diff > 0 ? '+' : '') + hours(diff);
    const tone = diff > 0 ? 'yxp-bad' : (diff < 0 ? 'yxp-good' : '');
    add(box, card(label, sign, 'h', workDiffBasisLabel() + ' − ' + targetName, tone));
  }

  function card(label, value, unit, sub, cls, opts) {
    const o = opts || {};
    const box = el('div', 'yxp-cardbox' + (o.prominent ? ' yxp-hero' : ''));
    const val = el('div', 'yxp-cardval' + (cls ? ' ' + cls : ''), value);
    if (unit) add(val, el('small', '', unit));
    add(box, el('div', 'yxp-cardlabel', label), val);
    if (sub) add(box, el('div', 'yxp-cardsub', sub));
    return box;
  }

  /* ---------------------------------------------------------------- 日历热力图 */

  function renderCalendar() {
    if (state.view !== 'overview') return;
    const sec = clear(refs.secCalendar);
    const target = dailyTarget();
    const days = NS.stats.byDay(taskScopeRows(), state.start, state.end, {
      dailyTargetHours: target,
      isWorkday: function (ymd) { return NS.workcalendar.classify(ymd).workday; }
    }) || [];

    // 一个格子只能有一种颜色，所以热力图必须落到单一字段上；both 口径给个切换让用户自己选
    const field = state.heatField === 'act' || state.heatField === 'est'
      ? state.heatField : primaryField();
    const fieldName = fieldLabel(field);

    const head = el('h2', 'yxp-sechead', '工时日历');
    add(head, el('span', 'yxp-sub', '选择日期查看任务'));
    add(head, el('div', 'yxp-spacer'));
    if (hoursBasis() === 'both') {
      const sw = el('div', 'yxp-tabs');
      [['est', fieldLabel('est')], ['act', fieldLabel('act')]].forEach(function (pair) {
        add(sw, btn('yxp-tab' + (field === pair[0] ? ' on' : ''), pair[1], function () {
          state.heatField = pair[0];
          renderCalendar();
        }));
      });
      add(head, sw);
    }
    add(head, legend(fieldName));
    add(sec, head);

    if (!days.length) {
      add(sec, el('div', 'yxp-status', '区间无效或超过 ' + (U.MAX_DAYS || 400) + ' 天上限。'));
      return;
    }

    let max = 0;
    days.forEach(function (d) { const v = d[field]; if (v > max) max = v; });

    const wrap = el('div', 'yxp-calwrap');
    const grid = el('div', 'yxp-cal');
    ['一', '二', '三', '四', '五', '六', '日'].forEach(function (w) {
      add(grid, el('div', 'yxp-calhead', w));
    });

    // 首周补空：周一为一周之始，getDay() 里周日是 0，要换算成第 6 列
    const first = U.parseYMD(days[0].ymd);
    const lead = first ? (first.getDay() === 0 ? 6 : first.getDay() - 1) : 0;
    for (let i = 0; i < lead; i++) add(grid, el('div', 'yxp-day empty'));

    days.forEach(function (d) {
      const val = d[field];
      const lv = heatLevel(val, max);
      const cls = ['yxp-day', 'lv' + lv];
      if (!d.isWorkday) cls.push('weekend');
      if (d.isWorkday && d.target > 0 && val < d.target) cls.push('short');
      if (state.dayFilter === d.ymd) cls.push('on');
      const cell = btn(cls.join(' '), '', function () { onPickDay(d.ymd); });
      const dd = U.parseYMD(d.ymd);
      const dayNum = dd ? (dd.getDate() === 1 ? (dd.getMonth() + 1) + '/1' : String(dd.getDate())) : d.ymd;
      const hv = el('div', 'h', val ? hours(val) : '·');
      if (val) add(hv, el('small', 'yxp-unit', 'h'));
      add(cell, el('div', 'd', dayNum), hv);
      const tipParts = [];
      if (usesEst()) tipParts.push(fieldLabel('est') + ' ' + hours(d.est) + 'h');
      if (usesAct()) tipParts.push(fieldLabel('act') + ' ' + hours(d.act) + 'h');
      cell.title = d.ymd + ' · ' + d.count + ' 个任务 · ' + tipParts.join(' / ') +
        (d.deficit > 0 ? ' · 缺 ' + hours(d.deficit) + 'h' : '');
      cell.dataset.ymd = d.ymd;
      add(grid, cell);
    });

    add(wrap, grid);
    add(sec, wrap);

    // daysBetween 到 MAX_DAYS 就截断，此时 days.length===400 走不到上面的空分支，
    // 概览/分组/明细仍是完整区间，只有日历少一截，不说明用户根本发现不了
    const maxDays = U.MAX_DAYS || 400;
    if (days.length >= maxDays) {
      add(sec, el('div', 'yxp-note',
        '区间超过 ' + maxDays + ' 天，热力图只画到 ' + days[days.length - 1].ymd +
        '；上方概览、分组与明细仍是完整区间的数据。'));
    }
  }

  function legend(fieldName) {
    const box = el('div', 'yxp-legend');
    // 说明色阶量的是「预计工时」而不是任务数——格子里的大数字同口径
    add(box, el('span', '', fieldName + ' 少'));
    for (let i = 0; i <= 4; i++) {
      const i0 = el('i', '');
      i0.style.background = 'var(--yxp-h' + i + ')';
      add(box, i0);
    }
    add(box, el('span', '', '多'));

    // 每日标准工时设成 0 表示关掉缺口提醒，此时不该再画「不足」图例
    const t = dailyTarget();
    if (t > 0) {
      const warn = el('i', '');
      warn.style.background = 'transparent';
      warn.style.border = '1.5px dashed var(--yxp-warn)';
      add(box, warn, el('span', '', '工作日不足 ' + hours(t) + 'h'));
    }
    return box;
  }

  /**
   * 每日标准工时。0 是合法值（用户想关掉工作日缺口提醒），不能被 `|| 8` 顶回 8。
   * 判空口径与 stats.byDay 保持一致：只有 null/undefined/空串/非数才回落默认 8。
   */
  function dailyTarget() {
    const raw = state.prefs ? state.prefs.dailyTargetHours : undefined;
    if (raw === null || raw === undefined || raw === '') return 8;
    const n = Number(raw);
    return isFinite(n) && n >= 0 ? n : 8;
  }

  function heatLevel(est, max) {
    const v = Number(est) || 0;
    if (v <= 0) return 0;
    if (!(max > 0)) return 1;
    const r = v / max;
    if (r <= 0.25) return 1;
    if (r <= 0.5) return 2;
    if (r <= 0.75) return 3;
    return 4;
  }

  function onPickDay(ymd) {
    showTasks({ day: ymd });
  }

  /* ---------------------------------------------------------------- 分组统计 */

  function renderGroups() {
    if (state.view !== 'groups') return;
    const sec = clear(refs.secGroups);
    const head = el('h3', 'yxp-sechead', '分组统计');
    const tabs = el('div', 'yxp-tabs');
    GROUP_TABS.forEach(function (t) {
      add(tabs, btn('yxp-tab' + (state.groupTab === t.key ? ' on' : ''), t.label, function () {
        state.groupTab = t.key;
        renderGroups();
      }));
    });
    add(head, tabs);
    add(sec, head);

    const rows = taskScopeRows();
    const groups = NS.stats.groupBy(rows, state.groupTab, primaryField()) || [];
    if (!groups.length) {
      add(sec, el('div', 'yxp-status', '没有可分组的数据。'));
      return;
    }

    // 条形长度按主口径的工时；该口径全是 0 时退回按条数，免得画出一排空条
    const pf = primaryField();
    let maxEst = 0;
    let maxCount = 0;
    groups.forEach(function (g) {
      if (g[pf] > maxEst) maxEst = g[pf];
      if (g.count > maxCount) maxCount = g.count;
    });
    const useEst = maxEst > 0;
    const max = useEst ? maxEst : maxCount;

    const bars = el('div', 'yxp-bars');
    const expanded = !!state.groupExpanded[state.groupTab];
    const shown = expanded ? groups : groups.slice(0, GROUP_TOP);
    shown.forEach(function (g) {
      const line = btn('yxp-bar', '', function () {
        showTasks({ group: { by: state.groupTab, key: g.key, label: g.label } });
      });
      const label = el('span', 'yxp-barlabel', g.label || g.key || '(空)');
      label.title = String(g.label || g.key || '');
      const track = el('span', 'yxp-bartrack');
      const fill = el('span', 'yxp-barfill');
      const metric = useEst ? g[primaryField()] : g.count;
      fill.style.width = Math.max(2, Math.round((metric / (max || 1)) * 100)) + '%';
      add(track, fill);
      const val = el('span', 'yxp-barval',
        [g.count + ' 条'].concat(
          usesEst() ? [fieldLabel('est') + ' ' + hours(g.est) + 'h'] : [],
          usesAct() ? [fieldLabel('act') + ' ' + hours(g.act) + 'h'] : []
        ).join(' · '));
      add(line, label, track, val);
      add(bars, line);
    });
    add(sec, bars);

    if (groups.length > GROUP_TOP) {
      add(sec, btn('yxp-btn ghost', expanded ? '收起' : '其余 ' + (groups.length - GROUP_TOP) + ' 项', function () {
        state.groupExpanded[state.groupTab] = !expanded;
        renderGroups();
      }));
    }
  }

  /* ---------------------------------------------------------------- 明细表 */

  /**
   * 明细表当前该显示哪几列：只用预计就不摆实际那一列，反之亦然。
   * 计划开始时间没识别出来时整列都是空的，不摆（计划完成是默认归集口径，一直留着）。
   */
  function visibleColumns() {
    return COLUMNS.filter(function (c) {
      if (c.key === 'est') return usesEst();
      if (c.key === 'act') return usesAct();
      if (c.key === 'planStart') return !!rawFieldOf('planStart');
      return true;
    });
  }

  function renderTable() {
    if (state.view !== 'tasks') return;
    const sec = clear(refs.secTable);
    // 「能不能编辑」是按列判断的（预计 / 实际 / 两个计划日期各自看字段有没有识别出来）
    const canEditAct = canEditField('act');
    const canEdit = canEditAct || canEditField('est');

    const head = el('h2', 'yxp-sechead', '任务明细');
    refs.tableCount = el('span', 'yxp-sub', '');
    add(head, refs.tableCount);
    add(sec, head);

    // 工具条
    const bar = el('div', 'yxp-tbar');
    const search = el('input', 'yxp-input');
    search.type = 'search';
    search.placeholder = '搜索标题 / 编号 / 项目';
    search.setAttribute('aria-label', '搜索任务标题、编号或项目');
    search.value = state.search;
    search.style.width = '220px';
    // 搜索只重绘表体和统计，不重建工具条，否则输入框会被销毁、焦点丢失
    let savedSearch = state.search;
    function saveSearch() {
      if (refs.flushSearch === saveSearch) refs.flushSearch = null;
      if (search.value !== state.search || savedSearch === state.search) return;
      savedSearch = state.search;
      rememberFilters({ search: state.search });
    }
    const onSearch = U.debounce(function () {
      if (!search.isConnected || !state.open) return;
      saveSearch();
      state.tablePage = 0;
      renderTableBody();
    }, 220);
    search.oninput = () => {
      state.search = search.value;
      refs.flushSearch = saveSearch;
      onSearch();
    };
    search.onchange = saveSearch;
    add(bar, search);

    if (state.dayFilter || state.groupFilter) {
      const label = state.dayFilter || state.groupFilter.label;
      const remove = btn('yxp-btn ghost', label + ' ×', function () {
        state.dayFilter = null;
        state.groupFilter = null;
        state.tablePage = 0;
        renderTable();
        refs.secTable.querySelector('input[type="search"]').focus();
      });
      remove.setAttribute('aria-label', '清除筛选 ' + label);
      add(bar, remove);
    }

    refs.missingPin = null;
    if (canWarnMissing()) {
      const cb = el('input', '');
      cb.type = 'checkbox';
      cb.checked = !!state.missingTop;
      cb.onchange = function () {
        state.missingTop = !!cb.checked;
        state.tablePage = 0;
        renderTableBody();
      };
      refs.missingPin = add(el('label', 'yxp-check'), cb, el('span', '', '未填置顶'));
      refs.missingPin.title = '未填工时排在最前，未填预计优先，同类任务按所选列排序';
      add(bar, refs.missingPin);
    }

    if (canEditAct && usesAct()) {
      // 「按预计工时填充」写的是实际工时，所以只看实际字段识别没识别出来
      refs.fillBtn = btn('yxp-btn', '按预计工时一键填充', fillFromEstimated);
      syncFillBtn();
      add(bar, refs.fillBtn);
    } else {
      refs.fillBtn = null;
    }
    if (fieldIdConflict()) {
      add(bar, el('span', 'yxp-note',
        '「预计工时」和「实际工时」指向了同一个字段，已禁用「预计」列编辑（同时写会互相覆盖）。请到设置页修正映射。'));
    } else if (!canEdit && (rawFieldOf('est') || rawFieldOf('act'))) {
      add(bar, el('span', 'yxp-note', '工时列只读。'));
    } else if (!canEdit) {
      add(bar, el('span', 'yxp-note', '未识别到工时字段，工时列只读。可到设置页手动指定。'));
    } else if (!canEditAct && usesAct()) {
      add(bar, el('span', 'yxp-note', '未识别到「' + fieldLabel('act') + '」字段，这一列只读。'));
    } else if (!canEditField('est') && usesEst()) {
      add(bar, el('span', 'yxp-note', '未识别到「' + fieldLabel('est') + '」字段，这一列只读。'));
    }
    if (dateFieldConflict()) {
      add(bar, el('span', 'yxp-note',
        '「计划开始时间」和「计划完成时间」指向了同一个字段，已禁用「计划开始」列编辑。请到设置页修正映射。'));
    }
    add(sec, bar);

    // 改动条
    refs.editBar = el('div', 'yxp-editbar yxp-hidden');
    add(sec, refs.editBar);

    const wrap = el('div', 'yxp-tablewrap');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', '任务列表');
    refs.tableWrap = wrap;
    const table = el('table', 'yxp-table');
    const thead = el('thead', '');
    const tr = el('tr', '');
    // 排序列被口径藏掉了就退回默认，否则表头没有它、点不着也改不回来
    if (!visibleColumns().some(function (c) { return c.key === state.sortKey; })) {
      state.sortKey = 'planEnd';
      state.sortDir = 'desc';
    }
    visibleColumns().forEach(function (c) {
      const sortable = c.sortable !== false;
      const on = sortable && state.sortKey === c.key;
      const colLabel = c.key === 'est' ? fieldLabel('est')
        : (c.key === 'act' ? fieldLabel('act') : c.label);
      const th = el('th', c.cls + (sortable ? '' : ' nosort'), colLabel);
      // ✎ 只在这一列真的可编辑时才显示，字段没识别出来就不该给人错觉。
      // 它表达的是「这列能改」，不是列名的一部分：aria-hidden，也不进 th 的 title / 可访问名，
      // 否则排序按钮的可访问名会变成「实际 铅笔 降序」。
      if (c.editable && canEditField(c.editable)) {
        const mark = el('span', '', ' ✎');
        mark.setAttribute('aria-hidden', 'true');
        mark.title = '这一列可以直接编辑';
        add(th, mark);
      }
      if (on) {
        const arrow = el('span', '', state.sortDir === 'asc' ? ' ▲' : ' ▼');
        arrow.setAttribute('aria-hidden', 'true');   // 排序方向已经由 aria-sort 表达
        add(th, arrow);
      }
      if (sortable) {
        // 排序没有第二个入口，只挂 onclick 会让键盘/读屏用户完全用不了：
        // 补 tabindex + role + aria-sort，并接管 Enter/Space
        const doSort = function () {
          if (state.sortKey === c.key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
          else { state.sortKey = c.key; state.sortDir = c.key === 'est' || c.key === 'act' ? 'desc' : 'asc'; }
          state.tablePage = 0;
          renderTable();
          const next = refs.tbody && refs.tbody.parentNode
            ? refs.tbody.parentNode.querySelector('th[data-sortkey="' + c.key + '"]')
            : null;
          if (next && next.focus) { try { next.focus(); } catch (e) { /* 忽略 */ } }
        };
        th.onclick = doSort;
        th.onkeydown = function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
            ev.preventDefault();
            doSort();
          }
        };
        th.tabIndex = 0;
        th.dataset.sortkey = c.key;
        th.setAttribute('role', 'columnheader');
        th.setAttribute('aria-sort', on ? (state.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
        th.title = '点击或按回车按「' + colLabel + '」排序';
      }
      add(tr, th);
    });
    add(thead, tr);

    refs.tbody = el('tbody', '');
    add(table, thead, refs.tbody);
    add(wrap, table);
    add(sec, wrap);

    refs.pageNav = el('div', 'yxp-pages yxp-hidden');
    refs.tableNote = el('span', 'yxp-status');
    refs.tableNote.setAttribute('role', 'status');
    refs.previousPage = btn('yxp-btn', '上一页', function () { changePage(-1); });
    refs.nextPage = btn('yxp-btn', '下一页', function () { changePage(1); });
    add(sec, add(refs.pageNav, refs.tableNote, refs.previousPage, refs.nextPage));

    renderTableBody();
  }

  /** 填充按钮的文案/条数/禁用态跟着当前筛选走（搜索只重绘表体，也要同步） */
  function syncFillBtn() {
    const b = refs.fillBtn;
    if (!b) return;
    const fillable = visibleRows().filter(function (r) { return fillableFrom(r) > 0; }).length;
    b.textContent = '按预计填充 ' + fillable + ' 条';
    b.title = '处理筛选结果所有页中「实际工时」为 0 且云效已有预计工时的任务（' + fillable +
      ' 条），仍需点「提交到云效」才会写回';
    b.disabled = !!state.submitting || !fillable;
  }

  /** 只重绘表体 + 行数文案 + 改动条，供搜索/编辑等高频操作调用 */
  function renderTableBody() {
    if (!refs.tbody) return;
    renderMissingNotice();
    renderPageRows();
    syncFillBtn();
    renderEditBar();
  }

  function renderPageRows(keepRows) {
    const rows = sortRows(visibleRows());
    const tbody = refs.tbody;
    const pageCount = Math.max(1, Math.ceil(rows.length / TABLE_PAGE_SIZE));
    state.tablePage = Math.max(0, Math.min(state.tablePage, pageCount - 1));
    const from = state.tablePage * TABLE_PAGE_SIZE;
    const to = Math.min(from + TABLE_PAGE_SIZE, rows.length);
    // 补完一行后只从下一页补齐缺口，保留已经获得焦点的输入框。
    if (!keepRows) clear(tbody);
    const existing = new Set(Array.from(tbody.children, tr => tr.dataset.rid));
    rows.slice(from, to).forEach(function (r) {
      if (tbody.children.length < to - from && !existing.has(String(r.id))) add(tbody, buildRow(r));
    });
    if (!rows.length) {
      const cell = el('td', 'yxp-no-results', '没有符合筛选条件的任务');
      cell.colSpan = visibleColumns().length;
      add(tbody, add(el('tr'), cell));
    }

    refs.tableCount.textContent = rows.length + ' / ' + taskScopeRows().length + ' 条';
    refs.pageNav.classList.toggle('yxp-hidden', pageCount === 1);
    refs.tableNote.textContent = rows.length ? (from + 1) + '–' + to + ' / ' + rows.length + ' 条' : '';
    refs.previousPage.disabled = state.tablePage === 0;
    refs.nextPage.disabled = state.tablePage >= pageCount - 1;
  }

  function changePage(step) {
    state.tablePage += step;
    renderTableBody();
    refs.tableWrap.scrollTop = 0;
    const target = step < 0 ? refs.previousPage : refs.nextPage;
    if (target.disabled) (step < 0 ? refs.nextPage : refs.previousPage).focus();
  }

  function buildRow(r) {
    const tr = el('tr', rowClass(r));
    tr.dataset.rid = r.id;
    // 在同一行里可以连续补两列。离开这一行再移除已补全的任务，不重建下一个输入框。
    if (state.missingOnly) {
      tr.addEventListener('focusout', function (event) {
        if (tr.contains(event.relatedTarget) || isMissing(r, state.missingOnly)) return;
        requestAnimationFrame(function () {
          if (!tr.isConnected || state.view !== 'tasks' || tr.contains(refs.root.activeElement) || isMissing(r, state.missingOnly)) return;
          tr.remove();
          renderPageRows(true);
        });
      });
    }

    add(tr, el('td', 'yxp-c-sn', r.sn || ''));

    const tdSubject = el('td', 'yxp-c-subject');
    const sub = el('div', '', r.subject || '(无标题)');
    sub.title = r.subject || '';
    add(tdSubject, sub);
    add(tr, tdSubject);

    const tdProject = el('td', 'yxp-c-project');
    const pj = el('div', '', r.project || '(无项目)');
    pj.title = r.project || '';
    add(tdProject, pj);
    add(tr, tdProject);

    const tdStatus = el('td', 'yxp-c-status');
    add(tdStatus, el('span', 'yxp-pill', r.status || '—'));
    add(tr, tdStatus);

    add(tr, el('td', 'yxp-c-assignee', r.assignee || '—'));
    if (usesEst()) add(tr, numCell(r, 'est', tr));
    if (usesAct()) add(tr, numCell(r, 'act', tr));

    if (rawFieldOf('planStart')) add(tr, dateCell(r, 'planStart', tr));
    add(tr, dateCell(r, 'planEnd', tr));

    const tdOpen = el('td', 'yxp-c-open');
    if (r.url) {
      const a = el('a', 'yxp-link', '↗');
      a.href = r.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = '在云效里打开';
      add(tdOpen, a);
    } else {
      tdOpen.textContent = '—';
    }
    add(tr, tdOpen);
    return tr;
  }

  /** 工时数值单元格：字段识别得出来就是可编辑输入框，否则只读 */
  function numCell(r, which, tr) {
    const td = el('td', 'yxp-c-num');
    const miss = isMissing(r, which);
    if (!canEditField(which)) {
      if (miss) {
        const flag = el('span', 'yxp-miss' + (which === priorityField() ? '' : ' secondary'), '未填');
        flag.title = '未填' + fieldLabel(which);
        add(td, flag);
      } else {
        td.textContent = hours(r[which]);
      }
      return td;
    }
    const inp = el('input', 'yxp-actinput');
    inp.type = 'number';
    inp.step = '0.5';
    inp.min = '0';
    // 明确改成 0 也属于未填，但待提交的这个 0 必须让用户看得见。
    function displayValue() {
      return isMissing(r, which) && !has(editsOf(r) || {}, which) ? '' : hours(effective(r, which));
    }
    inp.value = displayValue();
    inp.disabled = !!state.submitting;
    syncHourInput(r, which, inp);
    inp.oninput = function () { onValInput(r, which, inp, tr); };
    inp.onblur = function () { inp.value = displayValue(); };
    add(td, inp);
    const err = state.failed[failKey(r.id, which)];
    if (err) add(td, el('div', 'yxp-err', truncate(err, 28)));
    return td;
  }

  function syncHourInput(r, which, inp) {
    const miss = isMissing(r, which);
    const label = fieldLabel(which);
    inp.classList.toggle('miss', miss);
    inp.classList.toggle('secondary', miss && which !== priorityField());
    inp.placeholder = miss ? '未填' : '';
    inp.title = label + ' 原值 ' + hours(r[which]) + 'h' + (miss ? ' · 未填' : '');
    inp.setAttribute('aria-label', label + '（' + (r.sn || r.id) + '）' + (miss ? '未填' : ''));
  }

  /** 计划日期单元格：字段识别得出来就是原生日期框，否则只读 */
  function dateCell(r, which, tr) {
    const td = el('td', 'yxp-c-date');
    if (!canEditField(which)) {
      td.textContent = r[which] || '—';
      return td;
    }
    const inp = el('input', 'yxp-actinput yxp-dateinput');
    inp.type = 'date';
    inp.value = effectiveDate(r, which) || '';
    inp.disabled = !!state.submitting;
    const f = fieldOf(which);
    inp.title = f.name + ' 原值 ' + (r[which] || '空') + '（不支持在这里清空）';
    inp.setAttribute('aria-label', f.name + '（' + (r.sn || r.id) + '）');
    inp.oninput = function () { onDateInput(r, which, inp, tr); };
    inp.onblur = function () { onDateBlur(r, which, inp, tr); };
    add(td, inp);
    const err = state.failed[failKey(r.id, which)];
    if (err) add(td, el('div', 'yxp-err', truncate(err, 28)));
    return td;
  }

  // 编辑状态按「行 + 字段」两级存：state.edits[rowId] = { est?, act?, planStart?, planEnd? }
  // 只放真正改过的字段。失败原因按 rowId|字段 存，避免一行几个字段互相覆盖错误提示。
  // kind 决定走哪个写接口：工时是专用的记录接口，日期是普通字段赋值（见 api.js）。
  const EDITABLE = [
    { which: 'est', mapKey: 'estimated', label: '预计工时', kind: 'hours' },
    { which: 'act', mapKey: 'actual', label: '实际工时', kind: 'hours' },
    { which: 'planStart', mapKey: 'planStart', label: '计划开始时间', kind: 'date' },
    { which: 'planEnd', mapKey: 'planEnd', label: '计划完成时间', kind: 'date' }
  ];

  function rawFieldOf(which) {
    const item = EDITABLE.filter(function (x) { return x.which === which; })[0];
    const fm = state.fieldMap || {};
    const f = item ? fm[item.mapKey] : null;
    return f && f.id ? { id: f.id, name: (f.name || item.label), label: item.label } : null;
  }

  // 预计 / 实际映射到了同一个字段 id：两列各自提交会对同一个字段连写两次，
  // api.saveWorkHours 每次只对自己那一次「读-写-复核」，两次都会报成功，
  // 云效上却只剩后写的那个值，先写的被静默吞掉。自动探测已经去过重（detect.js），
  // 这种错配只可能来自设置页手填，这里一律只保留「实际」列可编辑并给出提示。
  function fieldIdConflict() {
    const e = rawFieldOf('est');
    const a = rawFieldOf('act');
    return !!(e && a && e.id === a.id);
  }

  // 两个计划日期指向同一字段同理：只保留「计划完成」可编辑（它是默认归集口径）
  function dateFieldConflict() {
    const s = rawFieldOf('planStart');
    const e = rawFieldOf('planEnd');
    return !!(s && e && s.id === e.id);
  }

  function fieldOf(which) {
    if (which === 'est' && fieldIdConflict()) return null;
    if (which === 'planStart' && dateFieldConflict()) return null;
    return rawFieldOf(which);
  }

  function canEditField(which) {
    return !!fieldOf(which);
  }

  function failKey(rowId, which) {
    return rowId + '|' + which;
  }

  function rowClass(r) {
    const anyFail = EDITABLE.some(function (x) { return state.failed[failKey(r.id, x.which)]; });
    if (anyFail) return 'failed';
    if (isDirty(r)) return 'edited';
    return isMissing(r, priorityField()) ? 'missing' : '';
  }

  function has(obj, k) {
    return Object.prototype.hasOwnProperty.call(obj, k);
  }

  function editsOf(r) {
    return has(state.edits, r.id) ? state.edits[r.id] : null;
  }

  function isDirty(r) {
    const e = editsOf(r);
    return !!e && Object.keys(e).length > 0;
  }

  function effective(r, which) {
    const e = editsOf(r);
    if (e && has(e, which)) return e[which];
    return Number(r[which]) || 0;
  }

  /** 计划日期的当前值（含本地未提交的改动）：'YYYY-MM-DD' 或 null */
  function effectiveDate(r, which) {
    const e = editsOf(r);
    if (e && has(e, which)) return e[which];
    return r[which] || null;
  }

  function setEdit(r, which, value) {
    let e = editsOf(r);
    if (value === null) {
      if (!e) return;
      delete e[which];
      if (!Object.keys(e).length) delete state.edits[r.id];
      return;
    }
    if (!e) { e = {}; state.edits[r.id] = e; }
    e[which] = value;
  }

  function onValInput(r, which, inp, tr) {
    const wasMissing = isMissing(r, which);
    const raw = String(inp.value || '').trim();
    if (raw === '') {
      setEdit(r, which, null);
    } else {
      const v = parseFloat(raw);
      if (!isFinite(v) || v < 0) return;          // 非法值先不记，失焦时会被回填
      // 存的精度必须和展示精度一致（hours() 只保留一位小数）：否则输入 1.25 会显示成
      // 1.3、确认弹窗也写 1.3，真正写进云效的却是 1.25，用户确认的和写入的不是同一个数。
      const rounded = Math.round(v * 10) / 10;
      const cur = Number(r[which]) || 0;
      // 实际工时只能加不能减（云效那边是登记记录累加，没有负登记）
      if (which === 'act' && rounded < cur) {
        toast('「实际工时」在云效里是工时登记的累加值，只能增加不能改小。要调小请到该工作项的「工时」页删掉对应的登记记录。', 'error');
        inp.value = hours(effective(r, which));
        return;
      }
      if (rounded === cur) setEdit(r, which, null);
      else setEdit(r, which, rounded);
    }
    clearCellFailure(r, which, inp);
    tr.className = rowClass(r);
    // 只更新缺项标记和计数，逐位输入时保留当前输入框与焦点。
    if (wasMissing !== isMissing(r, which)) {
      syncHourInput(r, which, inp);
      renderMissingNotice();
    }
    renderEditBar();
    // fillable 的判据里有 effective(r,'act')，编辑单元格会直接改变可填条数，
    // 按钮的文案和禁用态必须跟着走（syncFillBtn 只改 textContent/title/disabled，不抢焦点）
    syncFillBtn();
  }

  function clearCellFailure(r, which, inp) {
    delete state.failed[failKey(r.id, which)];
    // 失败提示是渲染时挂在这个单元格上的子节点，值一改就该跟着消失，
    // 否则用户改完还看着红字，会以为又失败了一次而重复提交
    const cell = inp.parentNode;
    const errNode = cell && cell.querySelector ? cell.querySelector('.yxp-err') : null;
    if (errNode && errNode.parentNode) errNode.parentNode.removeChild(errNode);
  }

  // 键盘逐位敲年份时，原生日期框会先吐出 0002-09-16、0020-09-16 这种中间值（都会触发 input），
  // 这些既不能记成改动，也不能拿去判「开始晚于完成」，否则年份根本敲不完
  function plausibleYMD(v) {
    const m = /^(\d{4})-\d{2}-\d{2}$/.exec(v);
    return !!m && Number(m[1]) >= 1970 && Number(m[1]) <= 2099;
  }

  /**
   * 计划日期只在本地记改动，**不**跟着改归集日期、不挪日历格子：
   * 写回成功之前它还不是云效上的事实，统计仍按云效上的原值算。
   */
  function onDateInput(r, which, inp, tr) {
    const v = String(inp.value || '').trim();
    if (v === '') {
      setEdit(r, which, null);     // 不支持清空：清掉就当没改，失焦时框里恢复原值
    } else {
      if (!plausibleYMD(v)) return;
      setEdit(r, which, v === (r[which] || '') ? null : v);
    }
    clearCellFailure(r, which, inp);
    tr.className = rowClass(r);
    renderEditBar();
  }

  /**
   * 开始晚于完成的组合在失焦时退回本次改的这个日期：放在输入时判，逐位敲日期也会被误拦。
   * 只在这个格子真有改动时才判——云效上原本就颠倒的数据，路过一下不该每次都弹错。
   */
  function onDateBlur(r, which, inp, tr) {
    const e = editsOf(r);
    const bad = e && has(e, which) ? datePairError(r) : '';
    if (bad) {
      setEdit(r, which, null);
      tr.className = rowClass(r);
      renderEditBar();
      toast(bad, 'error');
    }
    inp.value = effectiveDate(r, which) || '';
  }

  function datePairError(r) {
    const s = effectiveDate(r, 'planStart');
    const e = effectiveDate(r, 'planEnd');
    if (!s || !e || s <= e) return '';
    return '「计划开始时间」（' + s + '）不能晚于「计划完成时间」（' + e + '）。' +
      '要整体往后挪，先改计划完成；往前挪，先改计划开始。';
  }

  function sortRows(rows) {
    const key = state.sortKey;
    const dir = state.sortDir === 'asc' ? 1 : -1;
    // 预计未填优先，各段内部仍按用户选的列排。
    const pinMissing = state.missingTop && canWarnMissing();
    const out = rows.slice();
    out.sort(function (a, b) {
      if (pinMissing) {
        const am = isMissing(a, 'est') ? 0 : isMissing(a, 'act') ? 1 : 2;
        const bm = isMissing(b, 'est') ? 0 : isMissing(b, 'act') ? 1 : 2;
        if (am !== bm) return am - bm;
      }
      const av = sortVal(a, key);
      const bv = sortVal(b, key);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv), 'zh-Hans-CN') * dir;
    });
    return out;
  }

  function sortVal(r, key) {
    if (key === 'est') return effective(r, 'est');
    if (key === 'act') return effective(r, 'act');
    if (key === 'planEnd' || key === 'planStart') return effectiveDate(r, key) || '';
    return r[key] === null || r[key] === undefined ? '' : r[key];
  }

  /* ---------------------------------------------------------------- 改动条 / 提交 */

  function changedList() {
    const out = [];
    state.rows.forEach(function (r) {
      const e = editsOf(r);
      if (!e) return;
      const items = [];
      EDITABLE.forEach(function (x) {
        if (!has(e, x.which)) return;
        const f = fieldOf(x.which);
        if (!f) return;                              // 字段没识别出来就不提交
        items.push({
          row: r, which: x.which, kind: x.kind, fieldId: f.id, fieldLabel: x.label,
          from: x.kind === 'date' ? (r[x.which] || null) : (Number(r[x.which]) || 0),
          to: e[x.which]
        });
      });
      // 一行两个计划日期都改时是分两次写的，中间态也得是「开始 ≤ 完成」，免得云效拦下第二次。
      // 默认先写开始；新开始晚于旧完成（整体往后挪）时必须先写完成。
      const si = indexOfWhich(items, 'planStart');
      const ei = indexOfWhich(items, 'planEnd');
      if (si >= 0 && ei >= 0 && r.planEnd && items[si].to > r.planEnd) {
        const tmp = items[si];
        items[si] = items[ei];
        items[ei] = tmp;
      }
      items.forEach(function (c) { out.push(c); });
    });
    return out;
  }

  function indexOfWhich(items, which) {
    for (let i = 0; i < items.length; i++) if (items[i].which === which) return i;
    return -1;
  }

  /** 把所有写入失败的诊断信息整理成一段纯文本，方便直接贴给开发者定位 */
  function copyFailureReport() {
    const fm = state.fieldMap || {};
    const lines = [];
    lines.push('# 云效工时统计 · 写入失败诊断');
    lines.push('插件版本: ' + pluginVersion());
    lines.push('组织: ' + ((state.ctx && (state.ctx.orgName || state.ctx.orgId)) || '未知'));
    lines.push('字段映射: 预计=' + fieldSig(fm.estimated) + '  实际=' + fieldSig(fm.actual) +
      '  计划开始=' + fieldSig(fm.planStart) + '  计划完成=' + fieldSig(fm.planEnd));
    lines.push('写入模式: ' + (isDryRun() ? '只读预演' : '真实写回'));
    lines.push('');
    Object.keys(state.failed).forEach(function (k) {
      const parts = String(k).split('|');
      const row = state.rows.filter(function (r) { return r.id === parts[0]; })[0];
      lines.push('- ' + (row ? (row.sn || row.id) : parts[0]) + '  [' + parts[1] + ']');
      lines.push('  ' + state.failed[k]);
      const detail = state.failedDetail && state.failedDetail[k];
      if (detail && detail.length) {
        detail.forEach(function (d) { lines.push('    · ' + d); });
      }
    });
    const text = lines.join('\n');
    U.copyText(text).then(function (okc) {
      if (okc) toast('已复制失败详情，分享前请检查组织、工作项和错误信息', 'success');
      else toast('复制失败，请检查剪贴板权限后重试', 'error');
    });
  }

  function fieldSig(f) {
    return f && f.id ? (f.name || '?') + '#' + f.id : '（未识别）';
  }

  function pluginVersion() {
    try {
      return (chrome.runtime.getManifest() || {}).version || '?';
    } catch (e) {
      return '?';
    }
  }

  function renderEditBar() {
    if (!refs.editBar) return;
    const bar = clear(refs.editBar);
    const list = changedList();
    const failedCount = Object.keys(state.failed).length;

    if (!list.length && !failedCount && !state.submitting) {
      bar.classList.add('yxp-hidden');
      return;
    }
    bar.classList.remove('yxp-hidden');

    if (state.submitting) {
      const p = state.submitProgress || { done: 0, total: list.length };
      add(bar, el('span', '', '提交中 ' + p.done + '/' + p.total + '…'));
      return;
    }

    const dryRun = isDryRun();
    add(bar, el('strong', '', '已修改 ' + list.length + ' 条'));
    if (filterActive()) {
      const visibleIds = {};
      visibleRows().forEach(function (r) { visibleIds[r.id] = 1; });
      const hidden = list.filter(function (c) { return !visibleIds[c.row.id]; }).length;
      if (hidden) add(bar, el('span', 'yxp-status', '（其中 ' + hidden + ' 条不在当前筛选内，提交时一并写回）'));
    }
    if (failedCount) {
      add(bar, el('span', 'yxp-bad', '· ' + failedCount + ' 条提交失败'));
      // 写入端点是逆向出来的，失败时最有价值的就是云效原话和 traceId。
      // 让用户一键复制发出来，比让他去开 DevTools 现实得多。
      add(bar, btn('yxp-btn ghost yxp-tiny', '复制失败详情', copyFailureReport));
    }
    add(bar, el('span', 'yxp-status', dryRun
      ? (isStaleCtx()
        ? '· 身份是离线缓存，已强制只读预演（刷新确认组织后才能写回）'
        : '· 当前是只读预演模式（不会写回云效）')
      : '· 当前会真实写回云效'));
    add(bar, el('div', 'yxp-spacer'));
    const submitBtn = btn('yxp-btn primary', dryRun ? '提交（预演）' : '提交到云效', submitEdits);
    submitBtn.disabled = !list.length || state.loading;
    add(bar, submitBtn);
    add(bar, btn('yxp-btn', '撤销全部', undoAll));
  }

  // 写入模式存在 prefs.dryRun（store.DEFAULTS 与设置页都用这个键），缺省一律按预演处理。
  // 另外：身份是降级缓存来的（ctx.stale）时一律按预演处理——那份 orgId 未必是当前页面的组织，
  // 字段 id 跨组织不通用，拿 A 组织的「实际工时」id 去写 B 组织的工作项会覆盖掉别的字段。
  function isDryRun() {
    if (state.ctx && state.ctx.stale) return true;
    return !state.prefs || state.prefs.dryRun !== false;
  }

  function isStaleCtx() {
    return !!(state.ctx && state.ctx.stale);
  }

  function undoAll() {
    state.edits = {};
    state.failed = {};
    renderTable();
  }

  /**
   * 一键填充的判据与来源值：实际工时（含本地未提交的改动）为 0，且云效上已经有预计工时。
   * 填充来源只认 r.est（云效上的现值），不认本地还没写回的预计工时——两个字段是各自
   * 独立提交的两次 saveWorkHours，没有事务关系，预计那条写失败时实际就会被填成一个
   * 从未落库的数（云效上变成「预计 0h、实际 8h」）。
   * 返回 0 表示这行不该填。
   */
  function fillableFrom(r) {
    const est = Number(r.est) || 0;
    if (est <= 0) return 0;
    if (effective(r, 'act') !== 0) return 0;
    return est;
  }

  function fillFromEstimated() {
    // 只填当前筛选下看得见的行。用 state.rows 会把用户根本看不到的行一起标脏并进入待提交列表，
    // 确认弹窗里滚几十行谁也不会逐条核对，真实写回是不可撤销的。
    const rows = visibleRows();
    let n = 0;
    let pendingEst = 0;   // 预计工时有本地未提交改动的候选行：填的是云效现值，不是屏幕上那个数
    rows.forEach(function (r) {
      const e = editsOf(r);
      const dirtyEst = !!(e && has(e, 'est'));
      const est = fillableFrom(r);
      if (!est) {
        if (dirtyEst && effective(r, 'act') === 0) pendingEst++;
        return;
      }
      if (dirtyEst) pendingEst++;
      setEdit(r, 'act', est);
      n++;
    });
    if (!n) {
      syncFillBtn();
      toast('没有需要填充的行（只填当前列表里实际工时为 0 且云效上已有预计工时的行）' +
        (pendingEst ? '；有 ' + pendingEst + ' 行的预计工时还没写回云效，不能当填充来源' : ''), 'info');
      return;
    }
    renderTable();
    toast('已按预计工时填充 ' + n + ' 条' + (filterActive() ? '（仅当前筛选）' : '') +
      '（本地改动，需要点「提交」才会写回）' +
      (pendingEst ? '；其中 ' + pendingEst + ' 行的预计工时有未提交改动，填的是云效上的现值' : ''), 'success');
  }

  /**
   * 确认弹窗里的「旧值 → 新值」。hours() 会四舍五入到一位小数，云效上的原值可能有更细的
   * 小数（别人写的 1.25），照 hours() 打会出现「1.3 → 1.3」这种看不出在改什么的行。
   * 只要任一边格式化后和真实数值对不上，就退回原始数值显示——弹窗里的数字必须就是要写的数字。
   */
  function changeText(from, to) {
    const a = hours(from);
    const b = hours(to);
    if (a === b || String(Number(from) || 0) !== a || String(Number(to) || 0) !== b) {
      return String(Number(from) || 0) + ' → ' + String(Number(to) || 0);
    }
    return a + ' → ' + b;
  }

  /**
   * 真写这条日期后，和云效上另一个日期的现值（本批已写成功的会就地更新到 r 上）是否颠倒。
   * 只用于真实写入：预演时 r 不更新，拿它判会把合法的第二条误拦下。
   */
  function invertsSavedPair(c) {
    const other = c.which === 'planStart' ? c.row.planEnd : c.row.planStart;
    if (!other) return false;
    return c.which === 'planStart' ? c.to > other : c.to < other;
  }

  /** 这条日期改动写回后，按当前归集口径是否就不属于当前区间了 */
  function leavesRange(c) {
    return c.kind === 'date' && c.which === state.dateBasis && (c.to < state.start || c.to > state.end);
  }

  async function submitEdits() {
    if (state.loading) return;
    const list = changedList();
    if (!list.length) return;
    // changedList 已经把「字段没识别出来」的改动过滤掉了，这里只做兜底
    if (!state.fieldMap) {
      toast('还没识别到字段映射，无法提交', 'error');
      return;
    }
    // 失焦时已经拦过，这里防的是焦点还在日期框里就点了提交之类的漏网情况。
    // 只查改了日期的行：云效上原本就颠倒的数据不该挡住同一行的工时提交
    const badPair = list.filter(function (c) { return c.kind === 'date'; })
      .map(function (c) { return datePairError(c.row); }).filter(Boolean)[0];
    if (badPair) {
      toast(badPair, 'error');
      return;
    }
    const dryRun = isDryRun();

    // 实际工时在云效里是「登记记录累加」，弹窗必须说清这次是「登记多少」，
    // 否则用户看到「0 → 7」会以为是赋值，下次改成 5 时预期完全错位。
    const actNote = list.some(function (c) { return c.which === 'act'; })
      ? '\n注意：「实际工时」在云效里是工时登记的累加值，这里会为你补登记差额（只能增加，不能改小）。'
      : '';
    const leaving = list.filter(leavesRange).length;
    const moveNote = leaving
      ? '\n注意：有 ' + leaving + ' 条改完「' + basisLabel(state.dateBasis) + '」后不在当前区间（' +
        state.start + ' ~ ' + state.end + '），写回后会从本区间的统计里移出。'
      : '';
    const lines = list.map(function (c) {
      const base = '· ' + (c.row.sn || c.row.id) + ' ' + truncate(c.row.subject, 22) + '  [' + c.fieldLabel + '] ' +
        (c.kind === 'date' ? (c.from || '空') + ' → ' + c.to : changeText(c.from, c.to));
      if (c.kind === 'date') return base + (leavesRange(c) ? '（移出当前区间）' : '');
      if (c.which !== 'act') return base;
      const d = Math.round((Number(c.to) - Number(c.from)) * 10) / 10;
      return base + '（登记 +' + hours(d) + 'h）';
    });
    const bodyText = '共 ' + list.length + ' 条改动，写入模式：' + (dryRun ? '只读预演（不会真正写回云效）' : '写回云效（不可撤销）') + '\n' + lines.join('\n') + actNote + moveNote;

    // 标题必须说清这次到底要写哪几个字段：它是不可撤销写入前的第一眼信息，
    // 也是 confirmDialog 给读屏用的 aria-label（ui.js 用 title 当可访问名）。
    const labels = [];
    list.forEach(function (c) {
      if (labels.indexOf(c.fieldLabel) < 0) labels.push(c.fieldLabel);
    });
    const fieldsText = labels.join(' / ');

    let ok = false;
    try {
      ok = await NS.ui.confirmDialog(refs.root, {
        title: dryRun ? ('提交预演：' + fieldsText) : ('写回云效：' + fieldsText),
        body: bodyText,
        okText: dryRun ? '开始预演' : '确认写入',
        cancelText: '再想想',
        danger: !dryRun
      });
    } catch (e) {
      ok = false;
    }
    if (!ok) return;

    state.submitting = true;
    state.submitProgress = { done: 0, total: list.length };
    renderFilters();
    renderTable();

    let okCount = 0;
    let skipCount = 0;
    let failCount = 0;
    let unverifiedCount = 0;   // 写进去了但云效汇总还没刷新出来的条数
    const cachePatches = {};
    const rebucketed = {};     // 归集日期被改掉的行，写完统一看还在不在当前区间
    // 云效上原本就颠倒的行，怎么排顺序中间态都是颠倒的，不拦（拦了就永远改不回来）
    const pairWasOk = {};
    list.forEach(function (c) {
      pairWasOk[c.row.id] = !(c.row.planStart && c.row.planEnd && c.row.planStart > c.row.planEnd);
    });
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      let res = null;
      try {
        if (c.kind === 'date' && !dryRun && pairWasOk[c.row.id] && invertsSavedPair(c)) {
          // changedList 排好了顺序，走到这里说明同一行先写的那个日期没写成功
          res = { ok: false, error: '同一行另一个计划日期没写成功，这条先不写，免得云效上开始晚于完成' };
        } else if (c.kind === 'date') {
          res = await NS.api.saveDateField(c.row.id, c.fieldId, c.to, { dryRun: dryRun });
        } else {
          res = await NS.api.saveWorkHours(c.row.id, c.which, c.to, {
            dryRun: dryRun,
            fieldId: c.fieldId,                     // 只用于读原值与写后复核
            userId: state.ctx && state.ctx.userId
          });
        }
      } catch (e) {
        res = { ok: false, error: errMsg(e) };
      }
      if (res && res.ok) {
        if (res.skipped) skipCount++;
        else okCount++;
        if (res.unverified) unverifiedCount++;
        delete state.failed[failKey(c.row.id, c.which)];
        // 预演不算真的写进去，改动要留在表里；真实写入才落地并只清掉这个字段的改动
        if (!dryRun && !res.dryRun) {
          c.row[c.which] = c.to;
          setEdit(c.row, c.which, null);
          const patch = cachePatches[c.row.id] || (cachePatches[c.row.id] = { id: c.row.id });
          patch[c.which] = c.to;
          if (c.which === state.dateBasis) {
            c.row.date = c.to;
            rebucketed[c.row.id] = true;
          }
        }
      } else {
        failCount++;
        const fk = failKey(c.row.id, c.which);
        state.failed[fk] = (res && res.error) || '未知错误';
        if (!state.failedDetail) state.failedDetail = {};
        state.failedDetail[fk] = (res && res.attempts) || [];
      }
      state.submitProgress.done = i + 1;
      renderEditBar();
    }

    // 写回成功后同步所有包含这些工作项的本地快照。否则刷新页面会重新读到旧快照，
    // 用户还得再手动刷新一次才能看见刚刚由插件写入的值。
    const patchList = Object.keys(cachePatches).map(function (id) { return cachePatches[id]; });
    if (patchList.length) {
      try {
        await NS.store.patchRangeSnapshots(patchList);
        if (NS.summarybar && typeof NS.summarybar.refresh === 'function') NS.summarybar.refresh();
      } catch (e) {
        try { console.warn('[云效工时统计] 本地快照同步失败'); } catch (ignored) {}
      }
    }

    const moved = dropRowsOutOfRange(rebucketed);
    const movedNote = moved
      ? '；' + moved + ' 条的' + basisLabel(state.dateBasis) + '已不在当前区间，已移出本区间统计'
      : '';

    state.submitting = false;
    state.submitProgress = null;
    renderFilters();
    // 概览 / 日历 / 分组 / 明细全部重绘：日历格子按 r.est 着色，真实写入会就地改掉 r.est；
    // 改了计划日期的行还可能换了日子甚至移出区间。漏一块就会同屏两个数对不上。
    renderAll();

    if (dryRun) {
      // 预演成功和真写成功长得太像，用户很容易以为已经写进去了，
      // 刷新后发现工时没了才回来问。所以：措辞先说「没写」，颜色也不用成功色，
      // 并且直接把「现在真写」这一步接上，不再打发人去设置页。
      await afterDryRun(okCount, skipCount, failCount);
    } else if (failCount) {
      toast('提交完成：成功 ' + okCount + ' 条，失败 ' + failCount + ' 条（失败的行已标红，可修改后重试）' + movedNote, 'error');
    } else if (unverifiedCount) {
      // 关键：这不是失败。云效工时汇总是异步算的，写完立刻读经常还是旧值。
      // 说成失败会诱导用户重试，而每重试一次就会在云效上多加一条工时记录。
      toast('已提交 ' + okCount + ' 条。其中 ' + unverifiedCount +
        ' 条云效还没刷新出新值（这是云效的异步延迟，不是失败）。' +
        '过几秒刷新页面确认即可，工时千万不要重复提交——每提交一次就会多一条工时记录' + movedNote + '。', 'info');
    } else {
      toast('提交完成：成功 ' + okCount + ' 条' + (skipCount ? '，' + skipCount + ' 条值未变化' : '') + movedNote, 'success');
    }
  }

  /**
   * 写回后归集日期落到当前区间外的行，按口径已经不属于这个区间了，从本区间统计里拿掉
   * （本地快照由 store.patchRangeSnapshots 同步处理）。还挂着别的改动或失败的行先留着，
   * 不能让用户没提交成功的那部分跟着一起消失。
   */
  function dropRowsOutOfRange(ids) {
    if (!Object.keys(ids).length) return 0;
    const before = state.rows.length;
    state.rows = state.rows.filter(function (r) {
      if (!ids[r.id]) return true;
      if (r.date && r.date >= state.start && r.date <= state.end) return true;
      return isDirty(r) || EDITABLE.some(function (x) { return state.failed[failKey(r.id, x.which)]; });
    });
    const moved = before - state.rows.length;
    if (!moved) return 0;
    // 和 load() 一样：筛选条件下一条都不剩了就把筛选撤掉，别留一张莫名其妙的空表
    const left = taskScopeRows();
    if (state.dayFilter && left.every(function (r) { return r.date !== state.dayFilter; })) state.dayFilter = null;
    return moved;
  }

  /**
   * 预演跑完之后的收尾：明确告诉用户「云效上什么都没变」，并给一个直接真写的出口。
   */
  async function afterDryRun(okCount, skipCount, failCount) {
    const parts = ['预演完成，**云效上的数据没有任何变化**。'];
    parts.push('可写入 ' + okCount + ' 条');
    if (skipCount) parts.push('无变化 ' + skipCount + ' 条');
    if (failCount) parts.push('失败 ' + failCount + ' 条');

    if (failCount || !okCount) {
      toast(parts.join(' · ') + (failCount ? '（失败的行已标红）' : ''), 'error');
      return;
    }

    // 身份是离线缓存时写入被强制禁用，这时候给「现在真写」按钮是骗人的
    if (isStaleCtx()) {
      toast('预演完成，未写入云效：当前身份是离线缓存，先点「刷新」确认组织后才能写回。', 'error');
      return;
    }

    let ok = false;
    try {
      ok = await NS.ui.confirmDialog(refs.root, {
        title: '预演通过 —— 但还没有写入云效',
        body: '刚才只是预演，云效上的数据一点都没改。\n\n' +
          '有 ' + okCount + ' 条可以写入。现在真正写回云效吗？\n' +
          '（写回后本次改动不可撤销；也可以到设置页把「写入模式」长期改成「允许写回云效」）',
        okText: '真正写回云效',
        cancelText: '先不写',
        danger: true
      });
    } catch (e) {
      ok = false;
    }
    if (!ok) {
      toast('未写入云效。改动还留在表里，随时可以再提交。', 'info');
      return;
    }

    try {
      await NS.store.setPrefs({ dryRun: false });
      state.prefs = Object.assign({}, state.prefs, { dryRun: false });
    } catch (e) {
      toast('切换写入模式失败：' + errMsg(e), 'error');
      return;
    }
    // 改动还在 state.edits 里（预演不清空），这一次 isDryRun() 会返回 false，走真实写入
    await submitEdits();
  }

  /* ---------------------------------------------------------------- 底部工具条 */

  function exportRows() {
    if (!state.hasSnapshot) return [];
    return state.view === 'tasks' ? visibleRows() : taskScopeRows();
  }

  function copyMarkdown() {
    const rows = exportRows();
    if (!rows.length) { toast('没有可复制的数据', 'info'); return; }
    let md = '';
    try {
      md = NS.stats.toMarkdown(rows, {
        groupKey: state.groupTab,
        start: state.start,
        end: state.end,
        // 日报跟着统计口径走：只用预计的团队，日报里摆一列全 0 的实际工时纯属噪音
        basis: hoursBasis(),
        estLabel: fieldLabel('est'),
        actLabel: fieldLabel('act'),
        title: '云效工时统计 ' + state.start + ' ~ ' + state.end
      });
    } catch (e) {
      toast('生成 Markdown 失败：' + errMsg(e), 'error');
      return;
    }
    U.copyText(md).then(function (okc) {
      if (okc) toast('已复制 ' + rows.length + ' 条任务的 Markdown', 'success');
      else toast('复制失败，请手动选择内容复制', 'error');
    });
  }

  function exportCsv() {
    const rows = exportRows();
    if (!rows.length) { toast('没有可导出的数据', 'info'); return; }
    try {
      const csv = NS.stats.toCsv(rows);
      U.downloadText('云效工时_' + state.start + '_' + state.end + '.csv', csv, 'text/csv;charset=utf-8');
      toast('已导出 ' + rows.length + ' 条', 'success');
    } catch (e) {
      toast('导出失败：' + errMsg(e), 'error');
    }
  }

  /**
   * content script 里 chrome.runtime.openOptionsPage 不一定存在（该 API 只在扩展页面暴露），
   * 所以按「直接调用 → 让 background 代开 → 兜底新窗口」三级降级。
   */
  function openOptions() {
    try {
      if (chrome && chrome.runtime && typeof chrome.runtime.openOptionsPage === 'function') {
        chrome.runtime.openOptionsPage();
        return;
      }
    } catch (e) { /* 继续降级 */ }
    try {
      const p = chrome.runtime.sendMessage({ type: 'YXWT_OPEN_OPTIONS' });
      if (p && typeof p.catch === 'function') p.catch(function () {});
      return;
    } catch (e) { /* 继续降级 */ }
    try {
      window.open(chrome.runtime.getURL('options.html'), '_blank', 'noopener');
    } catch (e) {
      toast('打不开设置页，请到扩展管理里手动打开', 'error');
    }
  }

  /* ---------------------------------------------------------------- 从当前视图导入同事 */

  async function importColleagues() {
    // store 的通讯录按 orgId 分桶，orgId 为空时写不进去，别给用户一个假的成功提示
    if (!state.ctx || !state.ctx.orgId) { toast('还没识别到当前组织，先点刷新', 'error'); return; }
    if (state.importing) return;
    // 这一步要翻最多 3 页 × 200 条，实测十几秒。不给加载态用户会以为按钮没反应、反复猛点。
    state.importing = true;
    setImportBtnBusy(true);
    try {
      const result = await NS.memberSource.importCurrentView(state.ctx);
      if (!result.totalCount) {
        toast('这一页没扫到负责人', 'info');
        return;
      }
      state.contacts = (await NS.store.getContacts(state.ctx.orgId)) || {};
      state.contactsSig = contactsSig(state.contacts);
      invalidateMemberPicker();
      renderFilters();
      if (!result.colleagueCount) {
        toast('当前视图里只有你自己的工作项，没导入到同事。换成项目工作项列表页或含他人任务的视图再试。', 'info');
        return;
      }
      toast('已导入 ' + result.colleagueCount + ' 位同事到通讯录' +
        (result.truncated ? '（视图仅扫描前 600 条工作项）' : ''), 'success');
    } catch (e) {
      toast('导入失败：' + errMsg(e), 'error');
    } finally {
      state.importing = false;
      setImportBtnBusy(false);
    }
  }

  function setImportBtnBusy(busy) {
    const b = refs.importBtn;
    if (!b) return;
    b.disabled = !!busy;
    b.textContent = busy ? '正在扫描当前视图…' : '从当前视图导入同事';
  }

  NS.panel = {
    toggle: toggle,
    open: open,
    openDefault: openDefault,
    close: close,
    isOpen: isOpen
  };
})();


  /* ================= src/team-panel.js ================= */
/**
 * YXWT.teamPanel —— 独立的小组工时统计模块。
 * 只查询用户自定义小组中的成员；没有小组时不发工时统计请求。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const U = NS.util;
  const HOST_ID = 'yxwt-team-host';
  const QUERY_CONCURRENCY = 6;
  const CSS = [
    '.tmt-mask.yx-hide{display:none !important;}',
    '.tmt-panel{max-width:1320px;height:min(920px,calc(100dvh - 56px));border-radius:18px;}',
    '.tmt-logo{width:36px;height:36px;display:grid;place-items:center;border-radius:10px;',
    '  background:var(--yx-accent);color:var(--yx-on-accent);font-weight:700;}',
    '.tmt-heading{min-width:0;}.tmt-heading .yx-title{font-size:17px;}',
    '.tmt-org{display:block;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    '  color:var(--yx-text-dim);font-size:12px;}',
    '.tmt-filter{display:flex;flex-direction:column;gap:8px;padding:12px 18px;',
    '  background:var(--yx-surface);border-bottom:1px solid var(--yx-border);}',
    '.tmt-filter .yx-row{gap:7px;}',
    '.tmt-filter .yx-seg{flex-wrap:wrap;}',
    '.tmt-filter .yx-seg button{height:30px;}',
    '.tmt-date{width:132px;}',
    '.tmt-filterrow{justify-content:space-between;align-items:flex-start;}',
    '.tmt-advanced{border:1px solid var(--yx-border);border-radius:8px;padding:8px 10px;}',
    '.tmt-advanced summary,.tmt-transfer summary{cursor:pointer;color:var(--yx-text-dim);}',
    '.tmt-advanced form,.tmt-transfer .yx-row{margin-top:8px;}',
    '.tmt-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start;}',
    '.tmt-layout.is-bonus{display:block;}.tmt-layout.is-bonus .tmt-side{display:none;}',
    '.tmt-panel .yx-head,.tmt-reporthead{flex-wrap:wrap;}',
    '.tmt-reporthead .yx-seg button{height:30px;font-size:14px;font-weight:600;}',
    '@media(max-width:540px){.tmt-heading{flex:1 1 calc(100% - 72px);}}',
    '.tmt-side,.tmt-report{min-width:0;}',
    '.tmt-side{display:flex;flex-direction:column;gap:10px;}',
    '.tmt-sidehead,.tmt-reporthead{display:flex;align-items:center;gap:8px;justify-content:space-between;}',
    '.tmt-sidehead h2,.tmt-reporthead h2{font-size:14px;margin:0;}',
    '.tmt-reporthead h2{font-size:16px;white-space:nowrap;}',
    '.tmt-transfer{margin-top:6px;padding-top:9px;border-top:1px solid var(--yx-border);}',
    '.tmt-groupitem{display:flex;align-items:center;gap:6px;padding:8px 0;',
    '  border-bottom:1px solid var(--yx-border);}',
    '.tmt-groupitem:last-child{border-bottom:0;}',
    '.tmt-groupname{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tmt-sidehint{font-size:11px;color:var(--yx-text-dim);line-height:1.5;}',
    '.tmt-editor{display:flex;flex-direction:column;gap:9px;border-color:var(--yx-accent);}',
    '.tmt-editor h3{margin:0;font-size:13px;}',
    '.tmt-editor .yx-input{width:100%;}',
    '.tmt-people{max-height:230px;overflow:auto;border:1px solid var(--yx-border);',
    '  border-radius:8px;padding:3px 7px;}',
    '.tmt-person{display:flex;align-items:center;gap:7px;min-height:30px;padding:3px;',
    '  border-bottom:1px solid var(--yx-border);}',
    '.tmt-person:last-child{border-bottom:0;}',
    '.tmt-person label{min-width:0;display:flex;align-items:center;gap:7px;cursor:pointer;}',
    '.tmt-person span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tmt-manual{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
    '.tmt-manual button{grid-column:1/-1;}',
    '.tmt-score{display:flex;flex-direction:column;gap:11px;}',
    '.tmt-scorecard{background:var(--yx-surface);border:1px solid var(--yx-border);',
    '  border-radius:12px;overflow:hidden;}',
    '.tmt-scoretop{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;',
    '  gap:12px;align-items:center;width:100%;padding:14px 16px;border:0;',
    '  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}',
    '.tmt-scoretop:hover{background:var(--yx-surface-2);}',
    '.tmt-scoretop:focus-visible{outline:2px solid var(--yx-accent);outline-offset:-2px;}',
    '.tmt-scoretitle{display:block;}',
    '.tmt-reportactions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;}',
    '.tmt-expand{color:var(--yx-accent);font-size:12px;white-space:nowrap;}',
    '.tmt-rank{width:32px;height:32px;display:grid;place-items:center;border-radius:9px;',
    '  color:var(--yx-accent);background:var(--yx-accent-soft);font-weight:700;}',
    '.tmt-rank.is-incomplete{color:var(--yx-warn);background:var(--yx-surface-2);}',
    '.tmt-scoretitle{font-weight:650;font-size:14px;}',
    '.tmt-metrics{display:flex;gap:15px;justify-content:flex-end;font-size:12px;}',
    '.tmt-metrics>span{display:grid;min-width:50px;}',
    '.tmt-metrics strong{font-size:20px;color:var(--yx-text);font-variant-numeric:tabular-nums;}',
    '.tmt-metrics .is-main strong{color:var(--yx-accent);}',
    '.tmt-members{border-top:1px solid var(--yx-border);padding:3px 14px 8px;}',
    '.tmt-member{display:grid;grid-template-columns:minmax(0,1fr) 90px 90px 62px;',
    '  gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--yx-border);font-size:12px;}',
    '.tmt-member:last-child{border-bottom:0;}',
    '.tmt-member > :not(:first-child){text-align:right;font-variant-numeric:tabular-nums;}',
		'.tmt-memberlink{justify-self:start;max-width:100%;white-space:normal;text-align:left;color:var(--yx-accent);}',
		'.tmt-taskdetails{overflow:auto;padding:10px;background:var(--yx-surface-2);}',
		'.tmt-taskdetails[hidden]{display:none;}',
		'.tmt-tasktable{width:100%;border-collapse:collapse;font-size:12px;}',
		'.tmt-tasktable th,.tmt-tasktable td{padding:8px;text-align:left;border-bottom:1px solid var(--yx-border);}',
		'.tmt-tasktable td:first-child{min-width:180px;overflow-wrap:anywhere;}',
		'.tmt-tasktable :is(th,td):nth-child(3){white-space:nowrap;font-variant-numeric:tabular-nums;}',
		'.tmt-tasktable a{color:var(--yx-accent);}',
    '.tmt-member.is-head{color:var(--yx-text-dim);font-size:11px;}',
    '.tmt-member.is-failed{color:var(--yx-warn);}',
    '.tmt-note{font-size:12px;color:var(--yx-text-dim);line-height:1.55;overflow-wrap:anywhere;}',
    '.tmt-alert{padding:9px 11px;border-radius:8px;background:var(--yx-surface-2);',
    '  color:var(--yx-warn);font-size:12px;}',
    '.tmt-empty{padding:44px 20px;text-align:center;display:flex;flex-direction:column;',
    '  align-items:center;gap:10px;color:var(--yx-text-dim);}',
    '.tmt-empty strong{font-size:16px;color:var(--yx-text);}',
    '.tmt-footmsg{font-size:12px;color:var(--yx-text-dim);}',
    '@media(max-width:820px){.tmt-layout{grid-template-columns:1fr;}.tmt-scoretop{grid-template-columns:36px minmax(0,1fr) auto;}',
    '  .tmt-metrics{grid-column:2;justify-content:flex-start;}.tmt-expand{grid-column:3;grid-row:1/3;}',
    '  .tmt-member{grid-template-columns:minmax(0,1fr) 48px 48px 35px;}}',
    '@media(max-width:600px){.tmt-panel{height:100dvh;max-height:100dvh;}.tmt-filter{padding:10px 12px;}',
    '  .tmt-reportactions .yx-sub{width:100%;text-align:right;}.tmt-reporthead{margin-bottom:6px;}',
    '  .tmt-panel .yx-head,.tmt-panel .yx-body{padding-inline:12px;}.tmt-org{max-width:none;}}'
  ].join('\n');

  const state = {
    mounted: false,
    open: false,
    loading: false,
    paused: false,
    importing: false,
    ctx: null,
    prefs: {},
    groups: [],
    expandedGroupIds: Object.create(null),
    expandedMembers: new Set(),
    contacts: {},
    rangeKey: '',
    start: '',
    end: '',
    dateBasis: 'planEnd',
    dateDraft: null,
    filtersOpen: false,
    basis: 'est',
    rankMode: 'total',
    showBonus: false,
    bonus: null,
    savedCents: null,
    scope: null,
    snapshot: null,
    error: '',
    rangeError: '',
    progress: null,
    editingId: null,
    editName: '',
    editIds: [],
    saving: false,
    memberSearch: '',
    initSeq: 0,
    reqSeq: 0,
    loadController: null,
    scrollLock: null
  };
  const refs = {};

  function el(tag, cls, value) {
    return NS.ui.h(tag, { class: cls || '', text: value == null ? '' : String(value) });
  }

  function add(parent) {
    for (let i = 1; i < arguments.length; i++) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  function button(label, click, cls) {
    const b = el('button', 'yx-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.onclick = click;
    return b;
  }

  function input(type, value, placeholder, cls) {
    const node = el('input', 'yx-input' + (cls ? ' ' + cls : ''));
    node.type = type;
    node.value = value || '';
    if (placeholder) node.placeholder = placeholder;
    return node;
  }

  function note(message, cls) {
    return el('div', cls || 'tmt-note', message);
  }

  function toast(message, type) {
    NS.ui.toast(refs.root, message, type || 'info');
  }

  function errorText(error) {
    const value = error && error.message ? String(error.message) : String(error || '未知错误');
    return value === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : value;
  }

  function hours(value) {
    return value == null ? '—' : Number(value) + 'h';
  }

  function lockScroll() {
    const html = document.documentElement;
    const body = document.body;
    state.scrollLock = { html: html ? html.style.overflow : '', body: body ? body.style.overflow : '' };
    if (html) html.style.overflow = 'hidden';
    if (body) body.style.overflow = 'hidden';
  }

  function unlockScroll() {
    if (!state.scrollLock) return;
    if (document.documentElement) document.documentElement.style.overflow = state.scrollLock.html;
    if (document.body) document.body.style.overflow = state.scrollLock.body;
    state.scrollLock = null;
  }

  function ensureMounted() {
    if (state.mounted) return;
    const mounted = NS.ui.mount(HOST_ID, { modal: true });
    refs.root = mounted.root;
    refs.host = mounted.host;
    const style = document.createElement('style');
    style.textContent = CSS;
    refs.root.appendChild(style);
    const mask = el('div', 'yx-mask tmt-mask yx-hide');
    mask.onclick = function (event) { if (event.target === mask) close(); };
    const panel = el('div', 'yx-panel tmt-panel');
    refs.dialog = panel;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', HOST_ID + '-title');
    const head = el('div', 'yx-head');
    const title = el('h1', 'yx-title', '小组工时统计');
    title.id = HOST_ID + '-title';
    title.tabIndex = -1;
    refs.title = title;
    refs.org = el('span', 'tmt-org', '正在识别组织…');
    refs.display = button('大屏模式', null);
    refs.display.disabled = true;
    add(head,
      add(el('span', 'tmt-logo'), NS.ui.icon('users', 20)),
      add(el('div', 'tmt-heading'), title, refs.org),
      el('span', 'yx-grow'),
      refs.display,
      button('个人统计', openPersonal, 'is-ghost'),
      button('关闭', close, 'is-ghost')
    );
    refs.filters = el('div', 'tmt-filter');
    refs.body = el('div', 'yx-body');
    const foot = el('div', 'yx-foot');
    refs.foot = el('span', 'tmt-footmsg', '自定义小组只保存在本机当前浏览器。');
    refs.foot.setAttribute('role', 'status');
    add(foot, refs.foot);
    add(panel, head, refs.filters, refs.body, foot);
    add(mask, panel);
    refs.root.appendChild(mask);
    refs.mask = mask;
    refs.keydown = function (event) {
      if (!state.open || (event.key !== 'Escape' && event.key !== 'Esc')) return;
      if (refs.closeDisplay || refs.root.querySelector('.yx-dlgmask')) return;
      event.stopPropagation();
      close();
    };
    document.addEventListener('keydown', refs.keydown, true);
    NS.store.onChange(function (config) {
      NS.ui.setTheme(refs.host, config.prefs.theme);
      if (!state.open || !state.ctx) return;
      const orgId = state.ctx.orgId;
      const previous = state.prefs;
      state.prefs = config.prefs;
      if (!NS.stats.taskScopeChanged(previous, state.prefs, orgId)) return;
      // 保留右侧编辑中的小组与成员搜索，只按当前快照重算排名。
      renderFilters();
      renderReport();
    }, function (snapshots) {
      if (!state.open || state.loading || state.paused || !state.scope || !state.snapshot) return;
      const latest = NS.rangeData.selectSnapshot(snapshots, state.scope, currentQuery());
      if (!latest || latest.savedAt <= state.snapshot.savedAt) return;
      state.snapshot = latest;
      state.error = '';
      renderReport();
      renderFoot();
    });
    state.mounted = true;
  }

  function close() {
    if (!state.open) return;
    resetReport();
    state.open = false;
    cancelLoad();
    state.initSeq++;
    state.loading = false;
    state.progress = null;
    state.saving = false;
    state.importing = false;
    refs.mask.classList.add('yx-hide');
    unlockScroll();
    if (refs.restoreFocus) refs.restoreFocus();
  }

  function showOrgChanged() {
    resetReport();
    cancelLoad();
    state.initSeq++;
    state.loading = false;
    state.saving = false;
    state.importing = false;
    state.ctx = null;
    state.groups = [];
    state.contacts = {};
    state.scope = null;
    state.snapshot = null;
    state.editingId = null;
    state.error = '云效账号或组织已切换，请重新打开小组统计。';
    refs.org.textContent = '账号或组织已切换';
    render();
  }

  function cancelLoad() {
    state.paused = false;
    if (state.loadController) {
      state.loadController.abort();
      state.loadController = null;
    }
    return ++state.reqSeq;
  }

  async function ensureCurrentOrg(orgId, token) {
    const current = await NS.detect.context(true);
    if (!state.open || token !== state.initSeq) return false;
    if (current && current.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
    if (String((current && current.orgId) || '') === String(orgId || '') &&
        current.userId === state.ctx.userId) return true;
    showOrgChanged();
    return false;
  }

  function openPersonal() {
    close();
    NS.panel.open();
  }

  function selectedIds() {
    const seen = Object.create(null);
    const ids = [];
    state.groups.forEach(function (group) {
      (group.memberIds || []).forEach(function (id) {
        const key = String(id || '');
        if (!key || seen[key]) return;
        seen[key] = true;
        ids.push(key);
      });
    });
    return ids.sort();
  }

  function selectedKey() {
    return JSON.stringify(selectedIds());
  }

  function rememberFilters(patch) {
    NS.store.setPanelState(state.ctx, 'team', patch).catch(error => {
      toast('本次选择已生效，保存筛选失败：' + errorText(error), 'error');
    });
  }

  function applyRangePreset(preset) {
    if (!state.ctx) return;
    if (!state.rangeError && state.rangeKey === preset.key &&
        state.start === preset.start && state.end === preset.end) return;
    state.rangeKey = preset.key;
    state.start = preset.start;
    state.end = preset.end;
    state.dateDraft = null;
    state.rangeError = '';
    state.filtersOpen = false;
    rememberFilters({ range: preset, defaultRange: state.prefs.defaultRange });
    if (!selectedIds().length) renderFilters();
    load(true);
  }

  function onCustomDate(start, end) {
    if (!start || !end || start > end) {
      state.rangeError = !start || !end ? '请选择完整的开始和结束日期。' : '开始日期不能晚于结束日期。';
      renderFilters();
      return;
    }
    applyRangePreset({ key: 'custom', start, end });
  }

  function renderFilters() {
    if (!refs.filters) return;
    const active = refs.root.activeElement;
    const focusKey = active && active.dataset.focusKey;
    const box = clear(refs.filters);
    const row = el('div', 'yx-row tmt-filterrow');
    const period = { key: state.rangeKey, start: state.start, end: state.end,
      onChange: applyRangePreset, disabled: !state.ctx };
    const presets = NS.period.picker(period);
    const refresh = button(state.loading ? '暂停查询' : state.paused ? '继续查询' : '刷新', function () {
      if (!state.loading) return load(false, null, state.paused);
      state.loadController.abort('pause');
      refresh.textContent = '正在暂停…';
      refresh.disabled = true;
    }, state.paused ? 'is-primary' : '');
    refresh.dataset.focusKey = 'refresh';
    refresh.disabled = !state.groups.length || !selectedIds().length || !state.start || !state.end;
    const sort = el('select', 'yx-select');
    sort.dataset.focusKey = 'rank';
    [['est', '预计工时'], ['act', '实际工时']].forEach(function ([key, label]) {
      const item = el('option', '', label);
      item.value = key;
      add(sort, item);
    });
    sort.value = state.basis;
    sort.disabled = !state.ctx;
    sort.onchange = function () {
      state.basis = sort.value;
      rememberFilters({ basis: state.basis });
      renderReport();
    };
    const rankMode = el('div', 'yx-seg');
    rankMode.setAttribute('role', 'group');
    rankMode.setAttribute('aria-label', '小组排名方式');
    for (const [key, label] of [['total', '总工时'], ['average', '人均工时']]) {
      const selected = state.rankMode === key;
      const control = button(label, function () {
        if (state.rankMode === key) return;
        state.rankMode = key;
        renderFilters();
        renderReport();
        NS.store.setPrefs({ teamRankMode: key }).catch(function (error) {
          toast('本次切换已生效，保存排名方式失败：' + errorText(error), 'error');
        });
      });
      control.className = selected ? 'is-on' : '';
      control.dataset.focusKey = 'rank-' + key;
      control.setAttribute('aria-pressed', String(selected));
      add(rankMode, control);
    }
    const status = NS.ui.taskScopeButton({
      root: refs.root,
      prefs: state.prefs,
      orgId: state.ctx && state.ctx.orgId,
      rows: () => state.snapshot ? state.snapshot.rows : [],
      disabled: !state.ctx
    });
    add(row, presets, add(el('div', 'yx-row'), status,
      add(el('label', 'yx-row'), el('span', 'yx-label', '排名口径'), sort),
      state.showBonus ? el('span', 'yx-sub', '奖金按人均工时排名') : rankMode, refresh));
    add(box, row);

    const advanced = el('details', 'tmt-advanced');
    advanced.open = state.filtersOpen;
    advanced.ontoggle = function () {
      if (advanced.isConnected) state.filtersOpen = advanced.open;
    };
    const title = el('summary', '', '日期与口径');
    title.dataset.focusKey = 'advanced';
    const form = el('form', 'yx-row');
    add(form, NS.period.more(period));
    const draft = state.dateDraft || (state.dateDraft = { start: state.start, end: state.end });
    for (const [key, label] of [['start', '开始日期'], ['end', '结束日期']]) {
      const control = input('date', draft[key], '', 'tmt-date');
      control.dataset.focusKey = key;
      control.oninput = function () { draft[key] = control.value; };
      if (state.rangeError) control.setAttribute('aria-invalid', 'true');
      add(form, add(el('label', 'yx-row'), el('span', 'yx-label', label), control));
    }
    const apply = button('应用日期');
    apply.type = 'submit';
    apply.dataset.focusKey = 'dates';
    form.onsubmit = function (event) {
      event.preventDefault();
      onCustomDate(draft.start, draft.end);
    };
    const dateBasis = el('select', 'yx-select');
    dateBasis.dataset.focusKey = 'basis';
    for (const [key, label] of [['planEnd', '计划完成时间'], ['finishTime', '实际完成时间'], ['planStart', '计划开始时间']]) {
      const item = el('option', '', label);
      item.value = key;
      add(dateBasis, item);
    }
    dateBasis.value = state.dateBasis;
    dateBasis.disabled = !state.ctx;
    dateBasis.onchange = function () {
      state.dateBasis = dateBasis.value;
      rememberFilters({ dateBasis: state.dateBasis });
      load(true);
    };
    add(form, apply, add(el('label', 'yx-row'), el('span', 'yx-label', '归集口径'), dateBasis));
    if (state.rangeError) add(form, note(state.rangeError, 'tmt-alert'));
    add(box, add(advanced, title, form));
    if (focusKey) {
      const control = box.querySelector('[data-focus-key="' + focusKey + '"]') ||
        (focusKey === 'dates' && title);
      if (control && !control.disabled) control.focus({ preventScroll: true });
    }
  }

  function render() {
    renderFilters();
    const body = clear(refs.body);
    const layout = refs.layout = el('div', 'tmt-layout');
    refs.side = el('div', 'tmt-side');
    refs.report = el('div', 'tmt-report');
    add(layout, refs.report, refs.side);
    add(body, layout);
    renderSide();
    renderReport();
    renderFoot();
  }

  function renderSide() {
    const side = clear(refs.side);
    const list = el('div', 'yx-card');
    const head = el('div', 'tmt-sidehead');
    const create = button('新建小组', function () { startEdit(null); }, 'is-primary is-sm');
    create.disabled = !state.ctx;
    add(head, el('h2', '', '管理小组'), create);
    add(list, head);
		const transfer = el('div', 'yx-row')
		const exportButton = button('导出小组配置', exportGroups, 'is-sm')
		const importButton = button('导入小组配置', () => file.click(), 'is-sm')
		const file = input('file')
		file.accept = '.json,application/json'
		file.hidden = true
		file.setAttribute('aria-label', '选择小组配置文件')
		const orgId = state.ctx && state.ctx.orgId
		const token = state.initSeq
		file.onchange = () => importGroups(file.files && file.files[0], orgId, token)
		exportButton.disabled = !orgId || !state.groups.length || state.saving
		importButton.disabled = !orgId || state.saving
		add(transfer, exportButton, importButton, file)
    const config = el('details', 'tmt-transfer');
    add(config, el('summary', '', '导入或导出配置'), transfer);
    state.groups.forEach(function (group) {
      const item = el('div', 'tmt-groupitem');
      const name = el('span', 'tmt-groupname', group.name);
      name.title = group.name;
      add(item,
        name,
        el('span', 'yx-grow'),
        el('span', 'yx-sub', group.memberIds.length + ' 人'),
        button('编辑', function () { startEdit(group); }, 'is-sm'),
        button('删除', function () { deleteGroup(group); }, 'is-ghost is-sm')
      );
      add(list, item);
    });
    add(list, config);
    add(side, list);
    if (state.editingId !== null) renderEditor();
    add(side, note('成员可加入多个组；每组独立统计，组间有重叠时不要把各组总工时相加。', 'tmt-sidehint'));
  }

	async function exportGroups() {
		const token = state.initSeq
		const orgId = state.ctx && state.ctx.orgId
		try {
			if (!await ensureCurrentOrg(orgId, token)) return
			const config = await NS.store.exportGroupConfig(orgId)
			if (!state.open || token !== state.initSeq) return
			U.downloadText('云效小组配置_' + orgId + '.json', JSON.stringify(config, null, 2), 'application/json;charset=utf-8')
			toast('已导出小组及成员 ID、姓名', 'success')
		} catch (error) {
			if (state.open && token === state.initSeq) toast('导出失败：' + errorText(error), 'error')
		}
	}

	async function importGroups(file, orgId, token) {
		if (!file || state.saving || !state.open || token !== state.initSeq) return
		state.saving = true
		renderSide()
		try {
			if (file.size > 2 * 1024 * 1024) throw new Error('配置文件不能超过 2 MB')
			const data = NS.store.validateGroupConfig(orgId, JSON.parse((await file.text()).replace(/^\uFEFF/, '')))
			if (!await ensureCurrentOrg(orgId, token)) return
			const confirmed = await NS.ui.confirmDialog(refs.root, {
				title: '导入小组配置',
				body: '导入 ' + data.groups.length + ' 个小组、' + data.members.length +
					' 位成员（ID 和姓名）。同 ID 小组更新，其他小组保留；成员同步写入设置页通讯录。',
				okText: '导入'
			})
			if (!confirmed || !await ensureCurrentOrg(orgId, token)) return
			const result = await NS.store.importGroupConfig(orgId, data)
			if (!state.open || token !== state.initSeq) return
			state.groups = result.groups
			state.contacts = result.contacts
			state.editingId = null
			state.editIds = []
			state.scope = null
			state.snapshot = null
			state.error = ''
			render()
			load(true)
			toast('小组已导入，成员 ID 和姓名已写入通讯录', 'success')
		} catch (error) {
			if (state.open && token === state.initSeq) toast('导入失败：' + errorText(error), 'error')
		} finally {
			if (state.open && token === state.initSeq) {
				state.saving = false
				renderSide()
			}
		}
	}

  function startEdit(group) {
    if (state.saving) return;
    state.editingId = group ? group.id : '';
    state.editName = group ? group.name : '';
    state.editIds = group ? group.memberIds.slice() : [];
    state.memberSearch = '';
    renderSide();
    if (refs.editNameInput) refs.editNameInput.focus();
  }

  function cancelEdit() {
    if (state.saving) return;
    state.editingId = null;
    state.editIds = [];
    renderSide();
  }

  function renderEditor() {
    const editor = el('div', 'yx-card tmt-editor');
    add(editor, el('h3', '', state.editingId ? '编辑小组' : '新建小组'));
    const name = input('text', state.editName, '小组名称，如研发一组');
    name.maxLength = 60;
    name.setAttribute('aria-label', '小组名称');
    name.oninput = function () { state.editName = name.value; };
    refs.editNameInput = name;
    add(editor, name);

    const search = input('search', state.memberSearch, '搜索姓名或成员 ID');
    search.setAttribute('aria-label', '搜索小组成员');
    add(editor, search);
    const list = el('div', 'tmt-people');
    const candidates = Object.create(null);
    Object.keys(state.contacts || {}).forEach(function (id) {
      candidates[id] = (state.contacts[id] && state.contacts[id].name) || id;
    });
    if (state.ctx && state.ctx.userId) candidates[String(state.ctx.userId)] = (state.ctx.name || '我') + '（我）';
    state.editIds.forEach(function (id) { if (!candidates[id]) candidates[id] = id; });
    const entries = [];
    Object.keys(candidates).sort(function (a, b) {
      return candidates[a].localeCompare(candidates[b], 'zh-Hans-CN');
    }).forEach(function (id) {
      const row = el('div', 'tmt-person');
      const label = el('label', '');
      const checkbox = el('input', '');
      checkbox.type = 'checkbox';
      checkbox.setAttribute('aria-label', '选择' + candidates[id]);
      checkbox.checked = state.editIds.indexOf(id) >= 0;
      checkbox.onchange = function () {
        const index = state.editIds.indexOf(id);
        if (checkbox.checked && index < 0) state.editIds.push(id);
        if (!checkbox.checked && index >= 0) state.editIds.splice(index, 1);
        if (refs.editCount) refs.editCount.textContent = '已选 ' + state.editIds.length + ' 人';
      };
      add(label, checkbox, el('span', '', candidates[id]));
      label.title = id;
      add(row, label);
      add(list, row);
      entries.push({ node: row, text: (candidates[id] + ' ' + id).toLowerCase() });
    });
    if (!entries.length) add(list, note('通讯录为空。可从当前视图导入同事，或手动填写成员 ID。'));
    const noMatch = note('没有匹配的成员');
    noMatch.classList.add('yx-hide');
    add(list, noMatch);
    search.oninput = function () {
      state.memberSearch = search.value;
      const key = search.value.trim().toLowerCase();
      let shown = 0;
      entries.forEach(function (entry) {
        const visible = !key || entry.text.includes(key);
        entry.node.classList.toggle('yx-hide', !visible);
        if (visible) shown++;
      });
      noMatch.classList.toggle('yx-hide', !key || shown > 0);
      list.scrollTop = 0;
    };
    search.oninput();
    add(editor, list);
    refs.editCount = note('已选 ' + state.editIds.length + ' 人');
    add(editor, refs.editCount);
    const importBtn = button(state.importing ? '正在扫描视图…' : '从当前视图导入同事', importMembers, 'is-sm');
    importBtn.disabled = state.importing;
    importBtn.title = '扫描当前项目或视图最多 600 条工作项的负责人，不包含没有任务的成员';
    add(editor, importBtn);

    const manual = el('div', 'tmt-manual');
    const manualId = input('text', '', '成员 ID');
    const manualName = input('text', '', '姓名（可选）');
    manualId.maxLength = 128;
    manualName.maxLength = 80;
    add(manual, manualId, manualName, button('按成员 ID 添加', async function () {
      const token = state.initSeq;
      const orgId = state.ctx && state.ctx.orgId;
      const id = manualId.value.trim();
      if (!id || id.length > 128 || /\s|[\u0000-\u001f\u007f]/.test(id) ||
        id === '__proto__' || id === 'constructor' || id === 'prototype') {
        toast('请输入有效的成员 ID（不含空格或控制字符）。', 'error');
        return;
      }
      const displayName = manualName.value.trim() || id;
      try {
        if (!await ensureCurrentOrg(orgId, token)) return;
        await NS.store.addContacts(orgId, { identifier: id, displayName: displayName });
        const contacts = await NS.store.getContacts(orgId);
        if (!state.open || token !== state.initSeq) return;
        state.contacts = contacts;
        if (state.editIds.indexOf(id) < 0) state.editIds.push(id);
        renderSide();
      } catch (error) {
        if (state.open && token === state.initSeq) toast('添加成员失败：' + errorText(error), 'error');
      }
    }, 'is-sm'));
    add(editor, manual);
    const actions = el('div', 'yx-row');
    const save = button(state.saving ? '正在保存…' : '保存小组', saveGroup, 'is-primary');
    save.disabled = state.saving;
    add(actions, save, button('取消', cancelEdit, 'is-ghost'));
    add(editor, actions);
    add(refs.side, editor);
  }

  async function importMembers() {
    if (state.importing || !state.ctx) return;
    const token = state.initSeq;
    const ctx = state.ctx;
    state.importing = true;
    renderSide();
    try {
      if (!await ensureCurrentOrg(ctx.orgId, token)) return;
      const result = await NS.memberSource.importCurrentView(ctx);
      const contacts = await NS.store.getContacts(ctx.orgId);
      if (!state.open || token !== state.initSeq) return;
      state.contacts = contacts;
      renderSide();
      if (!result.totalCount) toast('当前视图没有扫到负责人', 'info');
      else if (!result.colleagueCount) toast('当前视图只有自己的工作项，请切换项目列表或其他视图。', 'info');
      else toast('导入 ' + result.colleagueCount + ' 位同事' +
        (result.truncated ? '；只扫描了前 600 条工作项' : ''), 'success');
    } catch (error) {
      if (state.open && token === state.initSeq) toast('导入失败：' + errorText(error), 'error');
    } finally {
      if (state.open && token === state.initSeq) {
        state.importing = false;
        renderSide();
      }
    }
  }

  async function saveGroup() {
    if (state.saving) return;
    const token = state.initSeq;
    const orgId = state.ctx && state.ctx.orgId;
    const name = state.editName.trim().replace(/\s+/g, ' ');
    if (!name) { toast('请填写小组名称。', 'error'); return; }
    if (!state.editIds.length) { toast('请至少选择一位成员。', 'error'); return; }
    if (state.groups.some(function (group) {
      return group.name === name && group.id !== state.editingId;
    })) { toast('已有同名小组，请换一个名称。', 'error'); return; }
    const before = selectedKey();
    const next = state.groups.map(function (group) {
      return group.id === state.editingId
        ? { id: group.id, name: name, memberIds: state.editIds.slice() }
        : group;
    });
    if (!state.editingId) {
      const id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      next.push({ id: id, name: name, memberIds: state.editIds.slice() });
    }
    state.saving = true;
    renderSide();
    try {
      if (!await ensureCurrentOrg(orgId, token)) return;
      const groups = await NS.store.setGroups(orgId, next);
      if (!state.open || token !== state.initSeq) return;
      state.groups = groups;
      state.editingId = null;
      state.editIds = [];
      if (selectedKey() !== before) {
        state.scope = null;
        state.snapshot = null;
        state.error = '';
        render();
        load(true);
      } else {
        render();
      }
      toast('小组已保存', 'success');
    } catch (error) {
      if (state.open && token === state.initSeq) toast('保存小组失败：' + errorText(error), 'error');
    } finally {
      if (state.open && token === state.initSeq) {
        state.saving = false;
        renderSide();
      }
    }
  }

  async function deleteGroup(group) {
    if (state.saving) return;
    const token = state.initSeq;
    const orgId = state.ctx && state.ctx.orgId;
    const confirmed = await NS.ui.confirmDialog(refs.root, {
      title: '删除小组',
      body: '确定删除「' + group.name + '」吗？只会删除本地小组配置。',
      okText: '删除',
      danger: true
    });
    if (!confirmed || !state.open || token !== state.initSeq) return;
    const before = selectedKey();
    try {
      if (!await ensureCurrentOrg(orgId, token)) return;
      const groups = await NS.store.setGroups(orgId, state.groups.filter(function (item) {
        return item.id !== group.id;
      }));
      if (!state.open || token !== state.initSeq) return;
      state.groups = groups;
      if (state.editingId === group.id) state.editingId = null;
      const membersChanged = selectedKey() !== before;
      if (membersChanged) {
        cancelLoad();
        state.loading = false;
        state.progress = null;
        state.scope = null;
        state.snapshot = null;
        state.error = '';
      }
      render();
      if (state.groups.length && selectedIds().length && membersChanged) load(true);
    } catch (error) {
      if (state.open && token === state.initSeq) toast('删除失败：' + errorText(error), 'error');
    }
  }

  function renderFoot() {
    if (!refs.foot) return;
    const snapshotTime = state.snapshot ? new Date(state.snapshot.savedAt).toLocaleString() : '';
    if (state.loading || state.paused) {
      const progress = state.progress;
      const detail = progress ? progress.done + '/' + progress.total +
        ' 位成员，已取 ' + progress.loaded + ' 条工作项' : '小组成员工时';
      const label = state.loading ? '正在查询' : state.error ? '查询中断' : '查询已暂停';
      refs.foot.textContent = label + ' · ' + detail +
        (snapshotTime ? ' 当前快照 ' + snapshotTime : '');
    } else if (state.rangeError) {
      refs.foot.textContent = '日期范围无效，未查询工时。';
    } else if (state.snapshot) {
      refs.foot.textContent = '本地快照：' + snapshotTime +
        ' · 小组配置仅保存在本机当前浏览器';
    } else {
      refs.foot.textContent = '小组配置仅保存在本机当前浏览器；没有自定义小组时不查询工时。';
    }
  }

  function resetReport() {
    if (refs.closeDisplay) refs.closeDisplay();
    refs.display.onclick = null;
    if (state.showBonus) clear(refs.report);
    state.showBonus = false;
    state.bonus = null;
    state.savedCents = null;
  }

  function switchReport(bonus) {
    if (state.showBonus === bonus) return;
    state.showBonus = bonus;
    refs.body.scrollTop = 0;
    renderFilters();
    renderReport();
    refs.activeTab.focus({ preventScroll: true });
  }

  function renderReport() {
    if (!refs.report) return;
    refs.display.disabled = true;
    refs.display.onclick = null;
    if (!state.groups.length || !selectedIds().length) state.showBonus = false;
    refs.layout.classList.toggle('is-bonus', state.showBonus);
    const report = clear(refs.report);
    const header = el('div', 'tmt-reporthead');
    const actions = el('div', 'tmt-reportactions');
    add(actions, el('span', 'yx-sub', state.start && state.end
      ? state.start + ' 至 ' + state.end : ''));
    const tabs = el('div', 'yx-seg');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '小组统计视图');
    for (const [bonus, label] of [[false, '小组排名'], [true, '奖金试算']]) {
      const tab = button(label, () => switchReport(bonus));
      const selected = state.showBonus === bonus;
      tab.className = selected ? 'is-on' : '';
      tab.setAttribute('aria-pressed', String(selected));
      tab.disabled = bonus && (!state.ctx || !selectedIds().length);
      if (selected) refs.activeTab = tab;
      add(tabs, tab);
    }
    add(header, tabs, actions);
    add(report, header);
    if (!state.ctx && state.error) {
      const failure = el('div', 'yx-card tmt-empty');
      add(failure, el('strong', '', '无法读取当前组织'), note(state.error),
        button('重试', function () { close(); open(); }, 'is-primary'));
      add(report, failure);
      return;
    }
    if (!state.ctx) {
      add(report, el('div', 'yx-card tmt-empty', '正在识别当前组织…'));
      return;
    }
    if (!state.groups.length) {
      const empty = el('div', 'yx-card tmt-empty');
      add(empty,
        el('strong', '', '还没有自定义小组'),
        note('新建小组并选入成员后，才会查询这些人的工时并生成排名。'),
        button('新建第一个小组', function () { startEdit(null); }, 'is-primary')
      );
      add(report, empty);
      return;
    }
    if (!selectedIds().length) {
      add(report, el('div', 'yx-card tmt-empty', '请先给小组添加成员。'));
      return;
    }
    if (state.loading && !state.snapshot) {
      const loading = el('div', 'yx-card tmt-empty');
      add(loading, el('strong', '', '正在查询小组工时…'));
      add(report, loading);
      return;
    }
    if (state.paused) {
      const description = state.error || '查询已暂停';
      const previous = state.snapshot && !state.snapshot.memberErrors.length ? '，显示上次完整结果' : '';
      add(report, note(description + previous + '。点击“继续查询”可从已保存的进度恢复。', 'tmt-alert'));
      if (!state.snapshot) return;
    } else if (state.error) {
      const failure = el('div', 'yx-card tmt-empty');
      const message = state.snapshot ? '刷新失败，显示上次结果' : '统计未完成';
      add(failure, el('strong', '', message), note(state.error), button('重新查询', function () {
        load(false);
      }, 'is-primary'));
      add(report, failure);
      if (!state.snapshot) return;
    }
    if (!state.snapshot || !state.scope) {
      add(report, el('div', 'yx-card tmt-empty', '等待加载工时数据…'));
      return;
    }
    const selectedField = state.basis === 'act' ? 'actual' : 'estimated';
    const fieldMissing = !state.scope.fieldMap || !state.scope.fieldMap[selectedField] ||
      !state.scope.fieldMap[selectedField].id;
    const taskScope = NS.stats.taskScopeFor(state.prefs, state.ctx.orgId);
    const rows = NS.stats.filterByTaskScope(state.snapshot.rows, taskScope);
    const summary = NS.teamStats.aggregate(state.groups, state.scope.members, rows, {
      basis: state.basis,
      rankMode: state.rankMode,
      memberErrors: state.snapshot.memberErrors,
      truncated: state.snapshot.truncated || fieldMissing
    });
    const dateLabel = { planEnd: '计划完成时间', finishTime: '实际完成时间', planStart: '计划开始时间' }[state.dateBasis];
    refs.display.disabled = !rows.length;
    refs.display.onclick = function () {
      // 退出投屏时回到工时排名，避免暴露试算金额。保留本次试算方案。
      if (state.showBonus) switchReport(false);
      refs.closeDisplay = NS.display.open({
        root: refs.root, title: '小组工时统计', orgName: state.ctx.orgName,
        start: state.start, end: state.end, dateLabel,
        statusLabel: NS.stats.taskScopeLabel(taskScope), savedAt: state.snapshot.savedAt,
        rows, summary, basis: state.basis, rankMode: state.rankMode, fieldMap: state.scope.fieldMap,
        incomplete: !!(summary.incompleteCount || state.error || state.paused),
        onClose() { refs.closeDisplay = null; }
      });
    };
    const average = state.showBonus || state.rankMode === 'average';
    const statusNote = Array.isArray(taskScope)
      ? '只统计状态为“' + NS.stats.taskScopeLabel(taskScope) + '”的任务。'
      : taskScope === 'completed' ? '只统计有实际完成时间的任务。' : '统计全部任务。';
    add(report, note('按任务的' + dateLabel +
      '归集整条任务的预计和实际工时。' + statusNote +
      (average ? '人均工时按组内去重后的总人数计算，含零工时成员。' : '')));
    if (state.dateBasis === 'finishTime') add(report, note('实际完成口径先按计划完成时间扩展前后各 ' +
      NS.rangeData.FINISH_PAD_DAYS + ' 天查询，再按完成时间过滤；区间外任务可能遗漏。', 'tmt-alert'));
    if (state.scope.fieldWarn) add(report, note(state.scope.fieldWarn, 'tmt-alert'));
    if (fieldMissing) add(report, note('排名使用的工时字段未识别，暂不提供正式排名。', 'tmt-alert'));
    if (summary.incompleteCount) {
      add(report, note(summary.incompleteCount + ' 个小组数据不完整（成员加载失败、未查询、字段缺失或结果截断），暂不参与正式排名。', 'tmt-alert'));
    }
    if (!state.showBonus && taskScope !== 'all' && !summary.groups.some(group => group.count > 0)) {
      const empty = el('div', 'yx-card tmt-empty');
      add(empty, el('strong', '', '当前区间没有符合所选状态的小组任务'),
        note('在上方“任务状态”中选择“全部任务”，或换个日期范围。'));
      add(report, empty);
      return;
    }
    if (state.showBonus) {
      if (!state.bonus) {
        const ctx = state.ctx;
        state.bonus = NS.bonusPanel.create({
          savedCents: state.savedCents,
          // 使用打开面板时已校验的账号，无需为一次本地保存再请求云效。
          saveCents: bonusCents => NS.store.setPanelState(ctx, 'team', { bonusCents })
        });
      }
      const byId = new Map(summary.groups.map(group => [group.id, group]));
      state.bonus.render(report, {
        groups: state.groups.map(group => byId.get(group.id)),
        roster: state.groups, basis: state.basis, query: currentQuery(), taskScope
      });
      return;
    }
    const list = el('div', 'tmt-score');
    const scoreCards = [];
    function setExpanded(view, expanded) {
      view.people.hidden = !expanded;
      view.toggle.setAttribute('aria-expanded', String(expanded));
      view.hint.textContent = expanded ? '收起成员 ▲' : '展开成员 ▼';
      if (expanded) state.expandedGroupIds[view.id] = true;
      else delete state.expandedGroupIds[view.id];
    }
    add(actions,
      button('全部展开', function () {
        scoreCards.forEach(function (view) { setExpanded(view, true); });
      }),
      button('全部收起', function () {
        scoreCards.forEach(function (view) { setExpanded(view, false); });
      })
    );
    summary.groups.forEach(function (group, index) {
      const card = el('div', 'tmt-scorecard');
      const top = el('button', 'tmt-scoretop');
      top.type = 'button';
      const rank = el('span', 'tmt-rank' + (group.complete ? '' : ' is-incomplete'),
        group.complete ? String(group.rank) : '—');
      const name = el('span', '');
      add(name, el('span', 'tmt-scoretitle', group.name),
        el('span', 'yx-sub', group.members.length + ' 人 · ' + group.count + ' 条任务' +
          (average && group.complete ? ' · 合计 ' + group[state.basis] + 'h' : '') +
          (group.complete ? '' : ' · 数据不完整')));
      const metrics = el('span', 'tmt-metrics');
      add(metrics,
        metric(average ? '人均预计' : '预计', average ? group.avgEst : group.est, state.basis === 'est'),
        metric(average ? '人均实际' : '实际', average ? group.avgAct : group.act, state.basis === 'act')
      );
      const hint = el('span', 'tmt-expand');
      add(top, rank, name, metrics, hint);
      add(card, top);
      const people = el('div', 'tmt-members');
      people.id = HOST_ID + '-members-' + index;
      top.setAttribute('aria-controls', people.id);
      const view = { id: group.id, toggle: top, hint: hint, people: people };
      setExpanded(view, !!state.expandedGroupIds[group.id]);
      top.onclick = function () { setExpanded(view, people.hidden); };
      scoreCards.push(view);
      const columns = el('div', 'tmt-member is-head');
      add(columns,
        el('span', '', '成员'),
        el('span', '', '预计工时'),
        el('span', '', '实际工时'),
        el('span', '', '任务')
      );
      add(people, columns);
      group.members.forEach(function (member, memberIndex) {
        const row = el('div', 'tmt-member' + (member.complete ? '' : ' is-failed'));
        const details = el('div', 'tmt-taskdetails');
        details.id = people.id + '-detail-' + memberIndex;
        // 成员可能同时属于多个小组，筛选后排名和成员顺序也可能发生变化。
        const memberKey = JSON.stringify([group.id, member.id]);
        const label = button(member.name + (member.error ? '（加载失败）' : ''), function () {
          if (details.hidden) state.expandedMembers.add(memberKey);
          else state.expandedMembers.delete(memberKey);
          syncDetails();
        }, 'is-ghost is-sm tmt-memberlink');
        function syncDetails() {
          details.hidden = !state.expandedMembers.has(memberKey);
          if (!details.hidden && !details.firstChild) renderMemberTasks(details, member, rows);
          label.setAttribute('aria-expanded', String(!details.hidden));
        }
        syncDetails();
        label.setAttribute('aria-controls', details.id);
        label.title = member.error || member.id;
        add(row,
          label,
          el('span', '', member.error ? '—' : hours(member.est)),
          el('span', '', member.error ? '—' : hours(member.act)),
          el('span', '', member.error ? '—' : member.count)
        );
        add(people, row, details);
      });
      add(card, people);
      add(list, card);
    });
    add(report, list);
  }

	function renderMemberTasks(container, member, rows) {
		add(container, note(member.name + ' · ID：' + member.id + ' · ' + state.start + ' 至 ' + state.end))
		if (!member.complete) add(container, note(member.error || '数据不完整，以下仅展示已加载的任务。', 'tmt-alert'))
		const tasks = rows.filter(row => String(row.assigneeId || '') === member.id)
		if (!tasks.length) {
			add(container, note(member.complete ? '当前范围内没有任务。' : '暂无可展示的任务，请重新查询。'))
			return
		}
		add(container, note(tasks.length + ' 条任务 · 预计 ' + hours(member.est) + ' · 实际 ' + hours(member.act)))
		const table = el('table', 'tmt-tasktable')
		const head = el('tr')
		const titles = ['任务', '项目', '计划完成时间', '状态', '预计', '实际']
		titles.forEach(title => add(head, el('th', '', title)))
		add(table, add(el('thead'), head))
		const body = el('tbody')
		tasks.forEach(task => {
			const row = el('tr')
			const title = [task.sn, task.subject || task.id].filter(Boolean).join(' ')
			const link = el('a', '', title)
			if (typeof task.url === 'string' && /^https:\/\/devops\.aliyun\.com\//.test(task.url)) {
				link.href = task.url
				link.target = '_blank'
				link.rel = 'noopener noreferrer'
			}
			add(row, add(el('td'), link), el('td', '', task.project || '—'),
				el('td', '', task.planEnd || '—'), el('td', '', task.status || '—'),
				el('td', '', hours(task.est)), el('td', '', hours(task.act)))
			add(body, row)
		})
		add(table, body)
		add(container, table)
	}

  function metric(label, value, main) {
    const box = el('span', main ? 'is-main' : '');
    add(box, el('span', 'yx-sub', label + ' '), el('strong', '', hours(value)));
    return box;
  }

  function currentQuery() {
    return {
      start: state.start, end: state.end, dateBasis: state.dateBasis,
      excludeCancelled: state.prefs.excludeCancelled !== false
    };
  }

  async function load(preferCache, verifiedContext, resume) {
    const seq = cancelLoad();
    const token = state.initSeq;
    const ids = selectedIds();
    if (!state.groups.length || !ids.length || !state.ctx || !state.ctx.orgId) {
      state.loading = false;
      state.scope = null;
      state.snapshot = null;
      state.error = '';
      renderReport();
      renderFoot();
      return;
    }
    if (!state.start || !state.end || state.start > state.end) return;
    const controller = new AbortController();
    state.loadController = controller;
    state.loading = true;
    state.progress = null;
    state.error = '';
    // 手动刷新的是同一区间，等待期间可继续看上次的结果。
    if (preferCache) {
      state.scope = null;
      state.snapshot = null;
    }
    renderFilters();
    renderReport();
    renderFoot();
    try {
      // 首次打开时已在读取小组配置后重新核验过身份。
      if (verifiedContext !== state.ctx && !await ensureCurrentOrg(state.ctx.orgId, token)) return;
      if (seq !== state.reqSeq) return;
      const selfId = String(state.ctx.userId || '');
      const orgId = String(state.ctx.orgId);
      const scope = await NS.rangeData.resolve(state.prefs, {
        includeSelf: ids.indexOf(selfId) >= 0,
        memberIds: ids.filter(function (id) { return id !== selfId; })
      });
      if (seq !== state.reqSeq || !state.open) return;
      if (scope.ctx && scope.ctx.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      if (String((scope.ctx && scope.ctx.orgId) || '') !== orgId || scope.ctx.userId !== state.ctx.userId) {
        showOrgChanged();
        return;
      }
      const result = await NS.rangeData.loadSnapshot(scope, {
        ...currentQuery(), signal: controller.signal, force: !preferCache, resume,
        concurrency: QUERY_CONCURRENCY,
        onProgress: function (progress) {
          if (seq !== state.reqSeq || !state.open) return;
          state.progress = progress;
          renderFoot();
        }
      });
      if (seq !== state.reqSeq || !state.open) return;
      state.scope = scope;
      state.snapshot = result.snapshot || state.snapshot;
      state.paused = !!result.paused;
      state.progress = result.progress;
      if (result.error) state.error = errorText(result.error);
    } catch (error) {
      if (seq !== state.reqSeq || !state.open) return;
      state.error = errorText(error);
    } finally {
      if (seq === state.reqSeq && state.open) {
        state.loadController = null;
        state.loading = false;
        if (!state.paused) state.progress = null;
        renderFilters();
        renderReport();
        renderFoot();
      }
    }
  }

  async function open() {
    ensureMounted();
    if (state.open) return;
    const initSeq = ++state.initSeq;
    state.open = true;
    refs.mask.classList.remove('yx-hide');
    lockScroll();
    refs.restoreFocus = NS.ui.focusDialog(refs.root, refs.dialog, refs.title);
    state.error = '';
    state.scope = null;
    state.snapshot = null;
    state.ctx = null;
    state.groups = [];
    state.expandedGroupIds = Object.create(null);
    state.expandedMembers.clear();
    state.contacts = {};
    state.editingId = null;
    state.editIds = [];
    state.saving = false;
    state.importing = false;
    refs.org.textContent = '正在识别组织…';
    render();
    try {
      const prefs = await NS.store.getPrefs();
      if (!state.open || initSeq !== state.initSeq) return;
      NS.ui.setTheme(refs.host, prefs.theme);
      const ctx = await NS.detect.context(true);
      if (!state.open || initSeq !== state.initSeq) return;
      if (!ctx || !ctx.orgId) throw new Error('无法识别当前组织');
      if (ctx.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      const [groups, contacts, saved] = await Promise.all([
        NS.store.getGroups(ctx.orgId), NS.store.getContacts(ctx.orgId), NS.store.getPanelState(ctx, 'team')
      ]);
      const current = await NS.detect.context(true);
      if (!state.open || initSeq !== state.initSeq) return;
      if (current && current.stale) throw new Error('当前组织身份暂不可验证，请稍后重试。');
      if (String((current && current.orgId) || '') !== String(ctx.orgId) || current.userId !== ctx.userId) {
        showOrgChanged();
        return;
      }
      state.ctx = current;
      state.prefs = prefs;
      state.rankMode = state.prefs.teamRankMode === 'average' ? 'average' : 'total';
      state.groups = groups;
      state.contacts = contacts;
      refs.org.textContent = current.orgName || current.orgId;
      const preset = (saved.defaultRange === prefs.defaultRange && NS.period.resolve(saved.range)) ||
        NS.rangeData.rangeFromPrefs(prefs);
      state.rangeKey = preset.key;
      state.start = preset.start;
      state.end = preset.end;
      state.dateDraft = null;
      state.rangeError = '';
      state.dateBasis = ['planStart', 'planEnd', 'finishTime'].includes(saved.dateBasis)
        ? saved.dateBasis : prefs.dateBasis;
      state.basis = ['act', 'est'].includes(saved.basis) ? saved.basis : (prefs.hoursBasis === 'actual' ? 'act' : 'est');
      state.savedCents = Number.isSafeInteger(saved.bonusCents) && saved.bonusCents >= 0 ? saved.bonusCents : null;
      state.editingId = null;
      render();
      if (state.groups.length && selectedIds().length) load(true, current);
    } catch (error) {
      if (!state.open || initSeq !== state.initSeq) return;
      state.error = errorText(error);
      state.ctx = null;
      state.groups = [];
      render();
      toast(state.error, 'error');
    }
  }

  NS.teamPanel = { open: open, close: close, isOpen: function () { return state.open; } };
})();


  /* ================= src/summarybar.js ================= */
/**
 * YXWT.summarybar —— 云效工作项列表页底部常驻统计条。
 * 依赖（均在本文件之前加载）：util / summaryItems / store / api / detect / stats /
 * workcalendar / rangeData / ui / panel。
 * 原则：任何一步失败都静默降级，只把「统计失败，点击重试」写到条上，绝不弹窗打断云效。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});

  const HOST_ID = 'yxwt-summarybar';
  const PAGE_PAD = '48px';        // 给 <html> 垫的底部留白，避免盖住云效分页器
  const POLL_MS = 500;            // 云效是 SPA，切视图不一定触发 hashchange，靠轮询兜底
  const DEBOUNCE_MS = 800;
  const PAGE_SIZE = 200;
  const MAX_PAGES = 10;           // 2000 条安全阀，超出在条上标注「+」
  const BIG_LIST = 800;           // 超过这么多条就不自动统计，先问一句

  const PERSONAL_RE = /^\/projex\/workitem(?:\/|$)/;
  const PROJECT_RE = /^\/projex\/project\/([^/?#]+)\/(task|req|bug|workitem)(?:\/|$)/;
  const VIEW_RE = /[#&?]viewIdentifier=([^&#/?]+)/;

  // 路径段 -> 云效 category，让统计范围和用户当前看的 tab 对齐
  const CATEGORY_BY_SEG = { task: 'Task', req: 'Req', bug: 'Bug', workitem: '' };

  const FALLBACK_PREFS = {
    showSummaryBar: true,
    dailyTargetHours: 8,
    dateBasis: 'planEnd',
    defaultRange: 'thisWeek',
    summaryBarItems: [],
    includeSelf: true,
    taskScope: 'all',
    workDiffBasis: 'max',
    excludeCancelled: true,
    warnMissingEst: true,
    hoursBasis: 'estimated',
    theme: 'auto'
  };

  const DARK_TOKENS = [
    '--yxwt-fg:#e5f0ec;',
    '--yxwt-bar-bg:rgba(24,38,35,.96);',
    '--yxwt-border:rgba(255,255,255,.16);',
    '--yxwt-shadow:0 6px 20px rgba(0,0,0,.35);',
    '--yxwt-drag-shadow:0 10px 28px rgba(0,0,0,.45);',
    '--yxwt-muted:#a5bfb5;',
    '--yxwt-dim:#a5bfb5;',
    '--yxwt-accent:#6be0c1;',
    '--yxwt-accent-ink:#0b211b;',
    '--yxwt-accent-soft:rgba(107,224,193,.14);',
    '--yxwt-good:#3ddc97;',
    '--yxwt-warn:#f5a524;',
    '--yxwt-bad:#ff8275;',
    '--yxwt-danger:#ff8275;'
  ].join('');

  const CSS = [
    // 满宽条会盖住云效表格的横向滚动条、挡住点击，改成可拖拽的紧凑浮标：
    // 宽度按内容走，默认停在右下角，位置记在本地。
    '.yxwt-sb{',
    '  position:fixed;z-index:2147483000;',
    '  box-sizing:border-box;height:38px;padding:0 6px 0 8px;',
    '  display:inline-flex;align-items:center;gap:9px;width:max-content;max-width:calc(100vw - 24px);',
    '  border-radius:12px;cursor:grab;user-select:none;',
    '  font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;',
    '  font-size:12px;line-height:1;letter-spacing:.01em;',
    '  color:var(--yxwt-fg,#182c28);',
    '  background:var(--yxwt-bar-bg,rgba(255,255,255,.94));',
    '  -webkit-backdrop-filter:saturate(180%) blur(14px);',
    '  backdrop-filter:saturate(180%) blur(14px);',
    '  border:1px solid var(--yxwt-border,rgba(17,24,39,.12));',
    '  box-shadow:var(--yxwt-shadow,0 6px 20px rgba(17,24,39,.14));',
    '}',
    '.yxwt-sb.is-dragging{cursor:grabbing;box-shadow:var(--yxwt-drag-shadow,0 10px 28px rgba(17,24,39,.22));}',
    // 折叠态：只留一个小圆点，完全不挡页面
    '.yxwt-sb.is-mini{padding:0 4px 0 8px;gap:6px;}',
    '.yxwt-sb.is-mini .yxwt-sb__msg,.yxwt-sb.is-mini .yxwt-sb__btn{display:none;}',
    '.yxwt-sb.is-mini .yxwt-sb__name{display:none;}',
    '.yxwt-sb__brand{appearance:none;border:0;font:inherit;cursor:grab;touch-action:none;}',
    '.yxwt-sb.is-dragging .yxwt-sb__brand{cursor:grabbing;}',
    '.yxwt-sb__brand{',
    '  flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;',
    '  padding:3px 8px;border-radius:999px;font-size:12px;font-weight:600;',
    '  color:var(--yxwt-accent,#086f61);',
    '  background:var(--yxwt-accent-soft,rgba(8,111,97,.11));',
    '}',
    '.yxwt-sb__dot{width:6px;height:6px;border-radius:50%;background:currentColor;}',
    // 窄屏只在指标区横向滚动，操作按钮始终可用。
    '.yxwt-sb__msg{',
    '  flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:12px;',
    '  overflow-x:auto;overscroll-behavior-inline:contain;scrollbar-width:thin;white-space:nowrap;',
    '}',
    '.yxwt-sb__item{display:inline-flex;align-items:baseline;gap:5px;',
    '  flex:0 0 auto;min-width:max-content;overflow:visible;}',
    '.yxwt-sb__k{color:var(--yxwt-muted,#6b7280);font-size:12px;white-space:nowrap;}',
    '.yxwt-sb__v{font-weight:600;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;',
    '  white-space:nowrap;}',
    '.yxwt-sb__v.is-good{color:var(--yxwt-good,#12855b);}',
    '.yxwt-sb__v.is-warn{color:var(--yxwt-warn,#c2670a);}',
    '.yxwt-sb__v.is-bad{color:var(--yxwt-bad,#d93a2b);}',
    '.yxwt-sb__v.is-dim{color:var(--yxwt-dim,#8a94a6);font-weight:400;}',
    '.yxwt-sb__text{color:var(--yxwt-muted,#6b7280);white-space:nowrap;}',
    '.yxwt-sb__text.is-error{color:var(--yxwt-danger,#c62f2f);}',
    '.yxwt-sb__btn{',
    '  flex:0 0 auto;appearance:none;border:0;cursor:pointer;',
    '  height:28px;padding:0 10px;border-radius:7px;',
    '  font-family:inherit;font-size:12px;font-weight:600;',
    '  color:var(--yxwt-accent-ink,#fff);background:var(--yxwt-accent,#086f61);',
    '  transition:filter .15s ease,transform .15s ease;',
    '}',
    '.yxwt-sb__btn:hover{filter:brightness(1.08);}',
    '.yxwt-sb__btn:active{transform:translateY(1px);}',
    // 重试必须是真 button：挂在 div 上键盘和读屏都够不着
    '.yxwt-sb__retry{',
    '  appearance:none;border:0;background:transparent;cursor:pointer;padding:0;',
    '  font:inherit;color:var(--yxwt-danger,#c62f2f);text-decoration:underline;',
    '}',
    '.yxwt-sb__icon{',
    '  flex:0 0 auto;appearance:none;border:0;cursor:pointer;background:transparent;',
    '  width:26px;height:26px;border-radius:6px;line-height:1;font-size:12px;font-family:inherit;',
    '  color:var(--yxwt-muted,#6b7280);',
    '}',
    '.yxwt-sb__icon:hover{background:var(--yxwt-accent-soft,rgba(8,111,97,.11));}',
    '.yxwt-sb__btn:focus-visible,.yxwt-sb__icon:focus-visible,.yxwt-sb__retry:focus-visible{',
    '  outline:2px solid var(--yxwt-accent,#086f61);outline-offset:2px;',
    '}',
    '@media (max-width:720px){',
    '  .yxwt-sb{gap:8px;padding:0 6px;}',
    '  .yxwt-sb__name{display:none;}',
    '  .yxwt-sb__msg{gap:10px;}',
    '}',
    '@media (prefers-color-scheme:dark){',
    '  :host(:not([data-theme="light"])) .yxwt-sb{' + DARK_TOKENS + '}',
    '}',
    ':host([data-theme="dark"]) .yxwt-sb{' + DARK_TOKENS + '}'
  ].join('\n');

  const HIDE_KEY = 'yxwt_sb_hidden';   // 本次会话内隐藏（sessionStorage，关标签页即失效）

  function isHiddenThisSession() {
    try {
      return sessionStorage.getItem(HIDE_KEY) === '1';
    } catch (e) {
      return false;   // 隐私模式下 sessionStorage 会抛，当作没隐藏
    }
  }

  function setHiddenThisSession(v) {
    try {
      if (v) sessionStorage.setItem(HIDE_KEY, '1');
      else sessionStorage.removeItem(HIDE_KEY);
    } catch (e) {
      // 存不下就只能这次点了没记住，不影响主流程
    }
  }

  const state = {
    started: false,
    enabled: false,
    mounted: false,
    host: null,
    root: null,
    els: null,
    prefs: null,
    seq: 0,          // 递增序号：只认最后一次请求的结果，过期响应直接丢弃
    abort: null,
    timer: null,
    lastHref: '',
    lastKey: '',
    groupedView: false,
    forceKey: Object.create(null),   // 用户对某个列表点过「仍要统计」
    forceRefresh: false,
    selection: null,
    errored: false
  };

  function warn() {
    try {
      console.warn('[YXWT] 合计条异常');
    } catch (ignored) {
      // 控制台不可用时也不能抛
    }
  }

  function util() {
    return NS.util || null;
  }

  function fmtHours(n) {
    const u = util();
    if (u && typeof u.fmtHours === 'function') return u.fmtHours(n);
    const v = Number(n) || 0;
    return String(Math.round(v * 10) / 10);
  }

  function str(v) {
    return typeof v === 'string' ? v : (v === null || v === undefined ? '' : String(v));
  }

  function el(tag, cls, text) {
    const ui = NS.ui;
    if (ui && typeof ui.h === 'function') {
      return ui.h(tag, { class: cls || '', text: text === undefined ? '' : text });
    }
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ---------------- 路由 ---------------- */

  function readViewId() {
    const hash = str(location.hash);
    let m = VIEW_RE.exec(hash);
    if (m) return decodeURIComponent(m[1]);
    m = VIEW_RE.exec(str(location.search));
    return m ? decodeURIComponent(m[1]) : '';
  }

  /** 当前页面是否是要注入的列表页；不是返回 null */
  function parseLocation() {
    const path = str(location.pathname);
    const viewId = readViewId();
    if (PERSONAL_RE.test(path)) {
      return { kind: 'user', projectId: '', category: '', viewId: viewId };
    }
    const m = PROJECT_RE.exec(path);
    if (m) {
      return {
        kind: 'project',
        projectId: m[1],
        category: CATEGORY_BY_SEG[m[2]] || '',
        viewId: viewId
      };
    }
    return null;
  }

  /** 只有这个 key 变了才值得重新拉数据（抽屉、选中项之类的 hash 变化不算） */
  function routeKey(ctx) {
    if (!ctx) return '';
    return ctx.kind + '|' + ctx.projectId + '|' + ctx.category + '|' + ctx.viewId;
  }

  /* ---------------- 视图 filter -> conditionGroups ---------------- */

  // 视图 filter -> conditionGroups 统一走 api.viewFilterToGroups（这段错了不报错、只会静默返回 0 条）
  function filterToConditionGroups(filter) {
    const groups = NS.api.viewFilterToGroups(filter);
    // 调用方靠 null 判断「没有可用条件」，保持原有语义
    return groups && groups.length && groups[0].length ? groups : null;
  }

  /* ---------------- 分组标签（页面上那排「已完成 2467 / 待处理 25」）---------------- */

  /**
   * 找出用户当前选中的分组标签。
   *
   * 不认云效的 class 名（`next-tabs-tab active` 这种随时会变），只认两样东西：
   *   1. 标准 ARIA：[role=tab] + aria-selected="true"
   *   2. 标签文字要能和后端返回的分组名对上
   * 页面上不止一处 tabs（工作项详情抽屉里也有「动态&评论/子项/工时」），
   * 所以先按「有几个标签名能对上后端分组」挑出正确的那一组 tabs。
   *
   * @param groups api.listGroups() 的结果 [{identifier, name, count}]
   * @return {identifier, name, count} | null（没分组 / 认不出来都返回 null）
   */
  function detectActiveGroup(groups) {
    if (!groups || !groups.length) return null;
    let tabs = [];
    try {
      tabs = [].slice.call(document.querySelectorAll('[role="tab"]'));
    } catch (e) {
      return null;
    }
    if (!tabs.length) return null;

    const byName = Object.create(null);
    groups.forEach(function (g) { byName[g.name] = g; });

    // 标签文字形如「已完成2467」：名字紧跟条数，把尾部数字剥掉
    const nameOf = function (tab) {
      const raw = String(tab.textContent || '').replace(/\s+/g, '').trim();
      if (byName[raw]) return raw;                       // 没带条数的情况
      const m = /^(.*?)(\d[\d,]*)$/.exec(raw);
      const stripped = m ? m[1] : raw;
      return byName[stripped] ? stripped : '';
    };

    // 按父节点分组，挑「命中后端分组名最多」的那一组 tabs
    const buckets = [];
    tabs.forEach(function (t) {
      const parent = t.parentElement || null;
      let b = null;
      for (let i = 0; i < buckets.length; i++) {
        if (buckets[i].parent === parent) { b = buckets[i]; break; }
      }
      if (!b) { b = { parent: parent, tabs: [], hits: 0 }; buckets.push(b); }
      b.tabs.push(t);
      if (nameOf(t)) b.hits++;
    });
    buckets.sort(function (a, b) { return b.hits - a.hits; });
    const best = buckets[0];
    // 至少两个标签能对上才敢认，否则可能是页面上别处的 tabs
    if (!best || best.hits < 2) return null;

    let active = null;
    for (let i = 0; i < best.tabs.length; i++) {
      if (best.tabs[i].getAttribute('aria-selected') === 'true') { active = best.tabs[i]; break; }
    }
    if (!active) {
      // aria 缺失时的兜底：class 里带 active/selected/current
      for (let i = 0; i < best.tabs.length; i++) {
        if (/(^|[\s_-])(active|selected|current)([\s_-]|$)/i.test(String(best.tabs[i].className || ''))) {
          active = best.tabs[i];
          break;
        }
      }
    }
    if (!active) return null;

    const name = nameOf(active);
    if (!name) return null;
    const g = byName[name];

    // 交叉校验：标签上写的条数应该和后端给的对得上。对不上说明我们认错了标签，宁可不筛。
    const m = /(\d[\d,]*)$/.exec(String(active.textContent || '').replace(/\s+/g, ''));
    if (m && g.count) {
      const shown = Number(String(m[1]).replace(/,/g, ''));
      if (isFinite(shown) && shown !== g.count) return null;
    }
    return g;
  }

  /** 把选中的分组转成列表接口要的 groupCondition（实证形状见 docs/API-VERIFY.md） */
  function groupConditionOf(groupField, picked) {
    if (!groupField || !groupField.identifier || !picked) return null;
    return {
      fieldIdentifier: String(groupField.identifier),
      className: String(groupField.className || groupField.identifier),
      format: 'list',
      value: [String(picked.identifier)],
      operator: 'EQUALS'
    };
  }

  /* ---------------- 查询构造 ---------------- */

  async function buildQuery(ctx) {
    if (ctx.kind === 'project') {
      const q = {
        spaceType: 'Project',
        spaceIdentifier: ctx.projectId,
        category: ctx.category,
        conditionGroups: [[]],
        scopeText: '当前项目'
      };
      // 项目页同样要跟着当前视图的筛选走（SPEC 8），否则页面列表 30 条、合计条却统计全项目 800 条。
      // 注意：spaceType/spaceIdentifier 保持项目本身，不用 view 里的覆盖——项目视图的
      // spaceIdentifier 可能是 'system' 之类的非法值，拿去查会恒返回 0 条。
      if (!ctx.viewId) return q;
      let view = null;
      try {
        view = await NS.api.getView(ctx.viewId);
      } catch (e) {
        view = null;   // 视图取不到就退回「整个项目」，不让整条统计挂掉
      }
      if (!view) return q;
      const pgroups = filterToConditionGroups(view.filter);
      if (pgroups) q.conditionGroups = pgroups;
      if (view.name) q.scopeText = String(view.name);
      return q;
    }

    const me = await NS.detect.context();
    const query = {
      spaceType: 'User',
      spaceIdentifier: str(me && me.userId),
      scope: 'personal',
      category: '',
      conditionGroups: [[]],
      scopeText: '我的工作项'
    };
    if (!query.spaceIdentifier) throw new Error('未取到当前用户');
    if (!ctx.viewId) return query;

    let view = null;
    try {
      view = await NS.api.getView(ctx.viewId);
    } catch (e) {
      view = null;   // 视图取不到就退回「个人空间全部」，不让整条统计挂掉
    }
    if (!view) return query;

    // 内置视图的 spaceIdentifier 是字面量 'system'，直接拿去查会恒返回 0 条，
    // 统一交给 api.normalizeViewSpace 收敛（panel 的「导入同事」走的是同一个函数）
    const space = NS.api.normalizeViewSpace(view, query.spaceIdentifier);
    query.spaceType = space.spaceType;
    if (space.spaceIdentifier) query.spaceIdentifier = space.spaceIdentifier;
    if (space.scope === undefined) delete query.scope;
    else query.scope = space.scope;
    const groups = filterToConditionGroups(view.filter);
    if (groups) query.conditionGroups = groups;
    if (view.name) query.scopeText = String(view.name);
    // 视图开了分组时，页面上那排「已完成 2467 / 待处理 25」的标签是**额外的**筛选，
    // 不在 view.filter 里（云效是靠单独的 groupCondition 参数发的）。
    // 在支持它之前，必须说清楚浮标算的是整个视图，否则用户看到
    // 页面「共 25 条」而浮标「共 3307 条」，只会以为插件坏了。
    try {
      const gb = view.groupBy ? JSON.parse(view.groupBy) : null;
      if (gb && gb.fieldIdentifier) {
        query.groupField = {
          identifier: String(gb.fieldIdentifier),
          className: String(gb.className || gb.fieldIdentifier)
        };
      }
    } catch (e) { /* 解析不了就当没分组 */ }
    return query;
  }

  /* ---------------- 挂载 / 卸载 ---------------- */

  function applyTheme() {
    if (!state.host) return;
    NS.ui.setTheme(state.host, state.prefs && state.prefs.theme);
  }

  /**
   * 找出页面上真正在滚的容器。
   * 云效是 app shell 布局，滚动经常发生在内部 div 上而不是 <html>——
   * 那种情况下只给 <html> 加 padding-bottom 完全不产生位移，合计条会直接压住分页器。
   */
  function scrollContainers() {
    const out = [];
    const de = document.documentElement;
    if (de) out.push(de);
    if (!document.body || typeof window.getComputedStyle !== 'function') return out;

    const vh = window.innerHeight || 0;
    let nodes = [];
    try {
      nodes = document.body.querySelectorAll('div,main,section');
    } catch (e) {
      return out;
    }
    // 只看前若干个，避免在超大 DOM 上做全量 getComputedStyle
    const limit = Math.min(nodes.length, 400);
    for (let i = 0; i < limit && out.length < 4; i++) {
      const n = nodes[i];
      if (!n || n.clientHeight <= 0) continue;
      // 容器得撑满大半个视口，且内容确实溢出
      if (vh && n.clientHeight < vh * 0.5) continue;
      if (n.scrollHeight <= n.clientHeight + 8) continue;
      let oy = '';
      try {
        oy = window.getComputedStyle(n).overflowY;
      } catch (e) {
        continue;
      }
      if (oy !== 'auto' && oy !== 'scroll') continue;
      out.push(n);
    }
    return out;
  }

  function padNode(n) {
    if (!n || !n.style || !n.dataset) return;
    if (n.dataset.yxwtPad === '1') return;
    n.dataset.yxwtPadPrev = n.style.paddingBottom || '';
    n.dataset.yxwtPad = '1';
    n.style.paddingBottom = PAGE_PAD;
  }

  function unpadNode(n) {
    if (!n || !n.style || !n.dataset || n.dataset.yxwtPad !== '1') return;
    n.style.paddingBottom = n.dataset.yxwtPadPrev || '';
    delete n.dataset.yxwtPadPrev;
    delete n.dataset.yxwtPad;
  }

  // 浮标是紧凑的、可拖走的，不再需要给页面垫底部留白。
  // 保留 removePagePadding 是为了把**老版本**留在页面上的 padding 清掉，
  // 否则用户从旧版升级上来会看到云效底部凭空多一块空白。
  function addPagePadding() { /* 已改为浮标定位，不再垫页面 */ }

  const POS_KEY = '_sbPos';
  const MARGIN = 12;

  function clampPos(x, y, w, h) {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    return {
      x: Math.max(MARGIN, Math.min(x, vw - w - MARGIN)),
      y: Math.max(MARGIN, Math.min(y, vh - h - MARGIN))
    };
  }

  function applyPos(pos) {
    const bar = state.els && state.els.bar;
    if (!bar) return;
    const w = bar.offsetWidth || 320;
    const h = bar.offsetHeight || 32;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    // 没存过位置就默认停右下角（避开云效自己的右下角悬浮球，往左让一点）
    const raw = pos && isFinite(pos.x) && isFinite(pos.y)
      ? pos
      : { x: vw - w - 72, y: vh - h - MARGIN };
    const p = clampPos(raw.x, raw.y, w, h);
    bar.style.left = p.x + 'px';
    bar.style.top = p.y + 'px';
    bar.style.right = 'auto';
    bar.style.bottom = 'auto';
  }

  const MINI_KEY = '_sbMini';

  function applyMini(on) {
    const bar = state.els && state.els.bar;
    if (!bar) return;
    if (on) bar.classList.add('is-mini');
    else bar.classList.remove('is-mini');
    state.els.brand.setAttribute('aria-expanded', String(!on));
    state.els.brand.setAttribute('aria-label', on ? '展开工时统计条' : '折叠工时统计条');
    keepInView();
  }

  function toggleMini() {
    const bar = state.els && state.els.bar;
    if (!bar) return;
    const next = !bar.classList.contains('is-mini');
    applyMini(next);
    if (NS.store && typeof NS.store.setPrefs === 'function') {
      const patch = {};
      patch[MINI_KEY] = next;
      NS.store.setPrefs(patch).catch(function () { /* 记不住只影响下次 */ });
    }
  }

  function keepInView() {
    const bar = state.els && state.els.bar;
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    if (!r.width) return;
    const msg = state.els.msg;
    msg.tabIndex = msg.scrollWidth > msg.clientWidth ? 0 : -1;
    const p = clampPos(r.left, r.top, r.width, r.height);
    bar.style.left = p.x + 'px';
    bar.style.top = p.y + 'px';
  }

  function savePos(p) {
    if (!NS.store || typeof NS.store.setPrefs !== 'function') return;
    const patch = {};
    patch[POS_KEY] = { x: Math.round(p.x), y: Math.round(p.y) };
    NS.store.setPrefs(patch).catch(function () { /* 记不住只影响下次位置 */ });
  }

  /** 让浮标可以拖走。移动超过 3px 才算拖拽，否则当点击处理，不吞掉按钮 */
  function makeDraggable(bar) {
    let dragging = false;
    let moved = false;
    let captureTarget = null;
    let sx = 0, sy = 0, ox = 0, oy = 0;

    bar.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      // 普通按钮上按下不拖；品牌蓝色区域在展开/折叠两种状态下都同时支持点击和拖动。
      const t = e.target;
      const button = t && t.closest ? t.closest('button') : null;
      const brandButton = button && button.classList.contains('yxwt-sb__brand');
      if (button && !brandButton) return;
      const msg = state.els && state.els.msg;
      if (msg && msg.contains(t) && msg.scrollWidth > msg.clientWidth) return;
      dragging = true;
      moved = false;
      sx = e.clientX; sy = e.clientY;
      const r = bar.getBoundingClientRect();
      ox = r.left; oy = r.top;
      // 品牌按钮要自己持有 pointer capture，否则无移动点击会被重定向到外层 bar。
      captureTarget = brandButton ? button : bar;
      try { captureTarget.setPointerCapture(e.pointerId); } catch (err) { /* 老浏览器忽略 */ }
    });

    bar.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return;
      if (!moved) { moved = true; bar.classList.add('is-dragging'); }
      const p = clampPos(ox + dx, oy + dy, bar.offsetWidth, bar.offsetHeight);
      bar.style.left = p.x + 'px';
      bar.style.top = p.y + 'px';
      e.preventDefault();
    });

    const end = function (e) {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('is-dragging');
      try { if (captureTarget) captureTarget.releasePointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
      captureTarget = null;
      if (!moved) return;
      const r = bar.getBoundingClientRect();
      savePos({ x: r.left, y: r.top });
      // pointerup 后浏览器还会派发 click；标记到当前任务结束，避免拖完品牌区又立即折叠/展开。
      bar.setAttribute('data-yxwt-dragged', '1');
      setTimeout(function () { bar.removeAttribute('data-yxwt-dragged'); }, 0);
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);

    // 窗口变小时别让浮标跑到视口外面去
    window.addEventListener('resize', function () {
      const r = bar.getBoundingClientRect();
      const p = clampPos(r.left, r.top, bar.offsetWidth, bar.offsetHeight);
      bar.style.left = p.x + 'px';
      bar.style.top = p.y + 'px';
    });
  }

  function removePagePadding() {
    const de = document.documentElement;
    unpadNode(de);
    let marked = [];
    try {
      marked = document.querySelectorAll('[data-yxwt-pad="1"]');
    } catch (e) {
      marked = [];
    }
    for (let i = 0; i < marked.length; i++) unpadNode(marked[i]);
  }

  function buildDom(root) {
    const style = document.createElement('style');
    style.textContent = CSS;
    root.appendChild(style);

    const bar = el('div', 'yxwt-sb');
    const brand = el('button', 'yxwt-sb__brand');
    if (brand.setAttribute) {
      brand.setAttribute('type', 'button');
      brand.title = '点一下折叠/展开，按住可拖动（折叠后只剩一个小标记）';
    }
    brand.appendChild(el('span', 'yxwt-sb__dot'));
    brand.appendChild(el('span', 'yxwt-sb__name', '工时统计'));
    brand.addEventListener('click', function (e) {
      if (bar.getAttribute('data-yxwt-dragged') === '1') {
        e.preventDefault();
        return;
      }
      toggleMini();
    });
    const msg = el('div', 'yxwt-sb__msg');
    msg.setAttribute('role', 'region');
    msg.setAttribute('aria-label', '区间工时指标');
    const btn = el('button', 'yxwt-sb__btn', '详细统计');
    if (btn.setAttribute) {
      btn.setAttribute('type', 'button');
      btn.title = '按设置中的默认视图打开统计';
    }

    // 设置入口：合计条上原本没有任何指引，用户想关掉只能自己去扩展管理里翻
    const gear = el('button', 'yxwt-sb__icon', '⚙');
    if (gear.setAttribute) {
      gear.setAttribute('type', 'button');
      gear.setAttribute('title', '打开插件设置');
      gear.setAttribute('aria-label', '打开插件设置');
    }

    // 关闭：只隐藏本次会话，重开标签页还在（永久关闭仍在设置页）
    const closeBtn = el('button', 'yxwt-sb__icon', '✕');
    if (closeBtn.setAttribute) {
      closeBtn.setAttribute('type', 'button');
      closeBtn.setAttribute('title', '本次浏览会话内隐藏（想永久关闭请到插件设置）');
      closeBtn.setAttribute('aria-label', '隐藏合计条');
    }

    bar.appendChild(brand);
    bar.appendChild(msg);
    bar.appendChild(btn);
    bar.appendChild(gear);
    bar.appendChild(closeBtn);
    root.appendChild(bar);

    btn.addEventListener('click', function () {
      openPanel();
    });
    gear.addEventListener('click', function () {
      openOptions();
    });
    closeBtn.addEventListener('click', function () {
      setHiddenThisSession(true);
      unmount();
    });

    return { bar: bar, brand: brand, msg: msg, btn: btn };
  }

  function openOptions() {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime &&
          typeof chrome.runtime.openOptionsPage === 'function') {
        chrome.runtime.openOptionsPage();
        return;
      }
    } catch (e) { /* 继续降级 */ }
    try {
      const p = chrome.runtime.sendMessage({ type: 'YXWT_OPEN_OPTIONS' });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (e) {
      warn();
    }
  }

  function ensureMounted() {
    if (state.mounted) return true;
    if (isHiddenThisSession()) return false;
    if (!document.body) return false;
    const ui = NS.ui;
    if (!ui || typeof ui.mount !== 'function') return false;

    let mounted = null;
    try {
      mounted = ui.mount(HOST_ID);
    } catch (e) {
      warn();
      return false;
    }
    if (!mounted || !mounted.root) return false;

    state.host = mounted.host || null;
    state.root = mounted.root;
    state.els = buildDom(mounted.root);
    state.mounted = true;
    applyTheme();
    // 老版本可能给页面垫过底部留白，升级上来要清掉，否则云效底部凭空多一块空白
    removePagePadding();
    applyMini(!!(state.prefs && state.prefs[MINI_KEY]));
    applyPos(state.prefs && state.prefs[POS_KEY]);
    makeDraggable(state.els.bar);
    window.addEventListener('resize', keepInView);
    return true;
  }

  function unmount() {
    state.seq++;   // 让在途请求的结果失效
    abortInFlight();
    state.selection = null;
    if (!state.mounted) return;
    window.removeEventListener('resize', keepInView);
    try {
      if (NS.ui && typeof NS.ui.unmount === 'function') NS.ui.unmount(HOST_ID);
    } catch (e) {
      warn();
    }
    removePagePadding();
    state.mounted = false;
    state.host = null;
    state.root = null;
    state.els = null;
    state.errored = false;
    state.lastKey = '';
  }

  function openPanel() {
    const panel = NS.panel;
    if (!panel || typeof panel.openDefault !== 'function') {
      console.warn('[YXWT] 面板模块未就绪');
      return;
    }
    try {
      const r = panel.openDefault();
      if (r && typeof r.catch === 'function') r.catch(warn);
    } catch (e) {
      warn();
    }
  }

  /* ---------------- 渲染 ---------------- */

  function setText(text, isError) {
    if (!state.els) return;
    const msg = state.els.msg;
    clearNode(msg);
    msg.removeAttribute('title');
    if (isError) {
      // 重试做成真 <button>：原来是给 div 挂 click，键盘和读屏用户既感知不到也点不了
      const b = el('button', 'yxwt-sb__retry', text);
      if (b.setAttribute) b.setAttribute('type', 'button');
      b.addEventListener('click', function () { refreshNow(true); });
      msg.appendChild(b);
    } else {
      msg.appendChild(el('span', 'yxwt-sb__text', text));
    }
    state.errored = !!isError;
    keepInView();
  }

  function setMetrics(items, title) {
    if (!state.els) return;
    const msg = state.els.msg;
    clearNode(msg);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const wrap = el('span', 'yxwt-sb__item');
      wrap.appendChild(el('span', 'yxwt-sb__k', it.k));
      wrap.appendChild(el('span', 'yxwt-sb__v' + (it.tone ? ' is-' + it.tone : ''), it.v));
      msg.appendChild(wrap);
    }
    // title 继续保留完整摘要，便于悬浮查看统计范围和快照时间。
    const full = items.map(function (it) {
      return (it.k ? it.k + ' ' : '') + it.v;
    }).join(' · ');
    if (msg.setAttribute) msg.setAttribute('title', full + (title ? '\n' + title : ''));
    state.errored = false;
    // 内容变了宽度就变了，重新夹一次，别让浮标被撑出视口
    keepInView();
  }

  function renderLoading(loaded, total) {
    if (total > 0 && loaded > 0 && loaded < total) {
      setText('统计中… ' + loaded + '/' + total, false);
    } else {
      setText('统计中…', false);
    }
  }

  /** 列表太大时不自动统计，给一个可点的入口，别让用户以为插件坏了 */
  function renderTooBig(total, key, scopeText) {
    if (!state.els) return;
    const msg = state.els.msg;
    clearNode(msg);
    const wrap = el('span', 'yxwt-sb__item');
    wrap.appendChild(el('span', 'yxwt-sb__k', '共'));
    wrap.appendChild(el('span', 'yxwt-sb__v', String(total) + ' 条'));
    msg.appendChild(wrap);
    const go = el('button', 'yxwt-sb__retry', '条数较多，点此统计');
    if (go.setAttribute) go.setAttribute('type', 'button');
    go.addEventListener('click', function () {
      state.forceKey[key] = true;
      refreshNow();
    });
    msg.appendChild(go);
    if (msg.setAttribute) {
      msg.setAttribute('title', '统计范围：' + (scopeText || '当前列表') +
        '\n共 ' + total + ' 条，超过 ' + BIG_LIST + ' 条不自动统计（要翻很多页，慢且占用云效资源）。' +
        '点一下就会统计，或者先用云效的筛选把范围缩小。');
    }
    state.errored = false;
    keepInView();
  }

  function renderError(e) {
    const raw = e && e.message ? String(e.message) : String(e || '');
    let tip = '统计失败，点击重试';
    if (raw === 'YXWT_NOT_LOGGED_IN') tip = '未登录云效，登录后点击重试';
    setText(tip, true);
    if (state.els && state.els.msg && state.els.msg.setAttribute && raw) {
      state.els.msg.setAttribute('title', raw);
    }
  }

  function customMetrics(sum, truncated, range, missing, rows, memberCount) {
    const prefs = state.prefs || FALLBACK_PREFS;
    const diff = Number(sum.diff) || 0;
    const overdue = NS.stats.overdue(rows, Date.now()) || { rate: 0 };
    const work = NS.workcalendar.summarize(range.start, range.end,
      prefs.dailyTargetHours, memberCount);
    const workDiff = NS.stats.workHoursTotal(rows, prefs.workDiffBasis) - work.hours;
    const avg = prefs.hoursBasis === 'both'
      ? fmtHours(sum.avgPerDay) + ' / ' + fmtHours(sum.avgPerDayAct)
      : fmtHours(prefs.hoursBasis === 'actual' ? sum.avgPerDayAct : sum.avgPerDay);
    const values = {
      range: { v: range.label },
      count: { v: String(Number(sum.count) || 0) + (truncated ? '+' : '') + ' 条' },
      estimated: { v: fmtHours(sum.est) + ' h' },
      actual: { v: fmtHours(sum.act) + ' h' },
      diff: {
        v: (diff > 0 ? '+' : '') + fmtHours(diff) + ' h',
        tone: diff > 0 ? 'warn' : (diff < 0 ? 'good' : '')
      },
      avgPerDay: { v: avg + ' h' },
      overdueRate: { v: fmtHours(overdue.rate) + ' %', tone: overdue.rate > 20 ? 'bad' : '' },
      missingEst: { v: String(Number(missing) || 0) + ' 条', tone: missing > 0 ? 'bad' : 'good' },
      workdayTotal: { v: fmtHours(work.hours) + ' h', tone: work.unsupportedYears.length ? 'warn' : '' },
      workdayDiff: {
        v: (workDiff > 0 ? '+' : '') + fmtHours(workDiff) + ' h',
        tone: workDiff > 0 ? 'bad' : (workDiff < 0 ? 'good' : '')
      }
    };

    if (range.key === 'thisWeek' || range.key === 'thisMonth') {
      const today = util().toYMD(new Date());
      const throughEnd = today < range.end ? today : range.end;
      const through = NS.workcalendar.summarize(range.start, throughEnd,
        prefs.dailyTargetHours, memberCount);
      const throughDiff = NS.stats.workHoursTotal(rows, prefs.workDiffBasis) - through.hours;
      values.throughToday = {
        v: fmtHours(through.hours) + ' h', tone: through.unsupportedYears.length ? 'warn' : ''
      };
      values.throughTodayDiff = {
        v: (throughDiff > 0 ? '+' : '') + fmtHours(throughDiff) + ' h',
        tone: throughDiff > 0 ? 'bad' : (throughDiff < 0 ? 'good' : '')
      };
    }

    const config = NS.summaryItems;
    const selected = config.normalize(prefs.summaryBarItems, range.key, prefs.hoursBasis);
    const byKey = Object.create(null);
    config.available(range.key, prefs.hoursBasis).forEach(function (item) { byKey[item.key] = item; });
    return selected.map(function (key) {
      const def = byKey[key];
      const value = values[key];
      return def && value ? { k: def.shortLabel, v: value.v, tone: value.tone || '' } : null;
    }).filter(Boolean);
  }

  function renderResult(sum, hasFieldMap, truncated, range, taskScope, savedAt, missing, memberErrors, rows, memberCount) {
    const prefs = state.prefs || FALLBACK_PREFS;
    const selected = NS.summaryItems.normalize(prefs.summaryBarItems, range.key, prefs.hoursBasis);
    let items = null;
    if (selected.length) {
      items = customMetrics(sum, truncated, range, missing, rows, memberCount);
    } else {
      // 空配置严格保持旧版显示，避免升级后已有用户的悬浮条突然变化。
      items = [{ k: '范围', v: range.label }, {
        k: '共',
        v: String(Number(sum.count) || 0) + (truncated ? '+' : '') + ' 条'
      }];
      if (hasFieldMap) {
        // 只用预计的团队不该在浮标上看到实际和偏差；偏差是两者相减，只有都用时才有意义
        const hb = (state.prefs && state.prefs.hoursBasis) || 'estimated';
        const showEst = hb === 'estimated' || hb === 'both';
        const showAct = hb === 'actual' || hb === 'both';
        const diff = Number(sum.diff) || 0;
        if (showEst) items.push({ k: '预计', v: fmtHours(sum.est) + ' h' });
        if (showAct) items.push({ k: '实际', v: fmtHours(sum.act) + ' h' });
        if (hb === 'both') {
          items.push({
            k: '偏差',
            v: (diff > 0 ? '+' : '') + fmtHours(diff) + ' h',
            tone: diff > 0 ? 'warn' : (diff < 0 ? 'good' : '')
          });
        }
        // 漏填的工时会把上面的合计压低，不点出来根本发现不了
        if (missing > 0) {
          const mk = state.prefs && state.prefs.hoursBasis === 'actual' ? '未填实际'
            : (state.prefs && state.prefs.hoursBasis === 'both' ? '未填工时' : '未填预计');
          items.push({ k: mk, v: String(missing) + ' 条', tone: 'bad' });
        }
      } else {
        items.push({ k: '', v: '未识别到工时字段' });
      }
    }
    let title = '统计范围：' + range.label + '（' + range.start + ' ~ ' + range.end + '）';
    if (taskScope !== 'all') {
      const label = NS.stats.taskScopeLabel(taskScope);
      // 范围始终是第一项。收起统计面板后仍能看出合计已经过筛选。
      const short = Array.isArray(taskScope) && label.length > 8 ? taskScope.length + ' 个状态' : label;
      items[0].v += ' · ' + short;
      title += '\n任务状态范围：' + label;
    }
    if (savedAt) title += '\n本地快照：' + new Date(savedAt).toLocaleString();
    if (missing > 0) {
      const what = state.prefs && state.prefs.hoursBasis === 'actual' ? '「实际工时」'
        : (state.prefs && state.prefs.hoursBasis === 'both' ? '工时（预计或实际缺一个就算）' : '「预计工时」');
      title += '\n⚠ ' + missing + ' 条没填' + what + '，合计可能偏低。可在个人统计的「任务明细」查看。';
    }
    if (memberErrors && memberErrors.length) title += '\n⚠ ' + memberErrors.length + ' 位成员加载失败，本次统计不含其数据。';
    if (truncated) title += '\n数据达到分页上限，统计可能不完整。';
    if (!hasFieldMap) title += '；请到设置页手动指定预计/实际工时字段';
    setMetrics(items, title);
  }

  /* ---------------- 拉数 ---------------- */

  function abortInFlight() {
    if (state.abort) {
      try {
        state.abort.abort();
      } catch (e) {
        // AbortController 不可用时忽略
      }
      state.abort = null;
    }
  }

  function isAbort(e) {
    return !!e && (e.name === 'AbortError' || String(e.message || '').indexOf('abort') >= 0);
  }

  function currentSelection() {
    const selection = state.selection;
    if (!state.mounted || state.abort || !selection || selection.route !== routeKey(parseLocation())) return null;
    return selection;
  }

  function showSnapshot(selection) {
    const prefs = state.prefs || FALLBACK_PREFS;
    const { scope, range, snapshot } = selection;
    const taskScope = NS.stats.taskScopeFor(prefs, scope.ctx.orgId);
    const rows = NS.stats.filterByTaskScope(snapshot.rows || [], taskScope);
    const sum = NS.stats.summarize(rows);
    const fieldMap = scope.fieldMap;
    const hasFieldMap = !!(fieldMap && (fieldMap.estimated || fieldMap.actual));
    // 预计工时字段没识别出来时整表 est 都是 0，这时候提示「全都没填」是误报
    // 未填提醒跟着「统计口径」走：用实际工时统计的团队，「未填预计」对他们是噪音
    const basisPref = prefs.hoursBasis === 'actual' || prefs.hoursBasis === 'both'
      ? prefs.hoursBasis : 'estimated';
    const hasEstField = !!(fieldMap && fieldMap.estimated && fieldMap.estimated.id);
    const hasActField = !!(fieldMap && fieldMap.actual && fieldMap.actual.id);
    const fieldReady = basisPref === 'actual' ? hasActField
      : (basisPref === 'both' ? (hasEstField && hasActField) : hasEstField);
    const canWarnMissing = fieldReady && prefs.warnMissingEst !== false;
    const missBasis = basisPref === 'actual' ? 'act' : (basisPref === 'both' ? 'both' : 'est');
    const missing = canWarnMissing ? NS.stats.missingHours(rows, missBasis).count : 0;
    renderResult(sum, hasFieldMap, !!snapshot.truncated, range, taskScope, snapshot.savedAt, missing,
      snapshot.memberErrors, rows, scope.members.length);
  }

  async function doRefresh() {
    const ctx = parseLocation();
    if (!ctx || !state.enabled || isHiddenThisSession()) {
      unmount();
      return;
    }
    if (!ensureMounted()) return;

    const route = routeKey(ctx);
    state.lastKey = route;
    addPagePadding();   // SPA 换页后滚动容器可能换了，重算一次避让
    const seq = ++state.seq;
    abortInFlight();
    const controller = new AbortController();
    state.abort = controller;

    state.selection = null;
    renderLoading(0, 0);

    try {
      const prefs = state.prefs || FALLBACK_PREFS;
      const range = NS.rangeData.rangeFromPrefs(prefs);
      const scope = await NS.rangeData.resolve(prefs);
      if (seq !== state.seq || route !== state.lastKey) return;
      const query = {
        start: range.start,
        end: range.end,
        dateBasis: prefs.dateBasis,
        excludeCancelled: prefs.excludeCancelled !== false
      };
      const force = state.forceRefresh;
      state.forceRefresh = false;
      const result = await NS.rangeData.loadSnapshot(scope, {
        ...query, signal: controller.signal, force, resume: force,
        onProgress: function (p) {
          if (seq === state.seq) setText('统计中… ' + p.done + '/' + p.total + ' 人', false);
        }
      });
      if (seq !== state.seq || route !== state.lastKey) return;
      if (!result.snapshot) {
        setText(result.error ? '查询中断，点击重试' : '已暂停，点击继续查询', true);
        return;
      }
      state.selection = { route, range, scope, query, snapshot: result.snapshot };
      showSnapshot(state.selection);
    } catch (e) {
      if (seq !== state.seq || isAbort(e)) return;
      warn();
      renderError(e);
    } finally {
      if (state.abort === controller) state.abort = null;
    }
  }

  let scheduled = null;

  function scheduleRefresh() {
    if (!scheduled) {
      const u = util();
      scheduled = u && typeof u.debounce === 'function'
        ? u.debounce(runRefresh, DEBOUNCE_MS)
        : runRefresh;
    }
    scheduled();
  }

  function runRefresh() {
    doRefresh().catch(warn);
  }

  function refreshNow(force) {
    if (force === true) state.forceRefresh = true;
    state.lastKey = '';
    runRefresh();
  }

  /* ---------------- 路由监听 ---------------- */

  function onLocationMaybeChanged() {
    const href = location.href;
    if (href === state.lastHref) return;
    state.lastHref = href;

    const ctx = parseLocation();
    if (!ctx) {
      unmount();
      return;
    }
    const key = routeKey(ctx);
    if (state.mounted && key === state.lastKey) return;   // 只是抽屉/选中项变化，不重拉
    state.lastKey = key;
    scheduleRefresh();
  }

  function startWatch() {
    if (state.timer) return;
    window.addEventListener('hashchange', onLocationMaybeChanged, false);
    window.addEventListener('popstate', onLocationMaybeChanged, false);
    state.timer = setInterval(onLocationMaybeChanged, POLL_MS);
  }

  function stopWatch() {
    if (!state.timer) return;
    window.removeEventListener('hashchange', onLocationMaybeChanged, false);
    window.removeEventListener('popstate', onLocationMaybeChanged, false);
    clearInterval(state.timer);
    state.timer = null;
  }

  function apply() {
    const prefs = state.prefs || FALLBACK_PREFS;
    state.enabled = prefs.showSummaryBar !== false;
    if (!state.enabled) {
      stopWatch();
      unmount();
      return;
    }
    startWatch();
    state.lastHref = location.href;
    if (!parseLocation()) {
      unmount();
      return;
    }
    applyTheme();
    scheduleRefresh();
  }

  function sameNonScopePrefs(a, b) {
    if (!a || !b) return false;
    return a.showSummaryBar === b.showSummaryBar &&
      a.dateBasis === b.dateBasis &&
      a.defaultRange === b.defaultRange &&
      JSON.stringify(a.summaryBarItems || []) === JSON.stringify(b.summaryBarItems || []) &&
      a.includeSelf === b.includeSelf &&
      a.workDiffBasis === b.workDiffBasis &&
      a.excludeCancelled === b.excludeCancelled &&
      a.warnMissingEst === b.warnMissingEst &&
      a.hoursBasis === b.hoursBasis &&
      a.theme === b.theme;
  }

  async function init() {
    if (state.started) return;
    state.started = true;

    let cfg = null;
    try {
      cfg = await NS.store.get();
    } catch (e) {
      warn();
    }
    state.prefs = (cfg && cfg.prefs) || FALLBACK_PREFS;

    try {
      NS.store.onChange(function (next) {
        const prefs = (next && next.prefs) || FALLBACK_PREFS;
        const previous = state.prefs;
        state.prefs = prefs;
        if (sameNonScopePrefs(prefs, previous)) {
          // 状态仅影响本地统计。查询途中由返回时的最新偏好过滤，不取消或重发请求。
          const selection = currentSelection();
          if (!selection) return;
          const orgId = selection.scope.ctx.orgId;
          if (NS.stats.taskScopeChanged(previous, prefs, orgId)) showSnapshot(selection);
          return;
        }
        applyTheme();
        if (prefs.showSummaryBar === false || !state.enabled) {
          apply();          // 开关变化：整体启停
        } else {
          refreshNow();     // 口径/主题变化：重算一次
        }
      }, function (snapshots) {
        const selection = currentSelection();
        if (!selection) return;
        const latest = NS.rangeData.selectSnapshot(snapshots, selection.scope, selection.query);
        if (latest && latest.savedAt > selection.snapshot.savedAt) {
          selection.snapshot = latest;
          showSnapshot(selection);
        }
      });
    } catch (e) {
      warn();
    }

    apply();
  }

  NS.summarybar = {
    // 仅供测试：分组标签检测依赖页面 DOM，是最容易悄悄失效的一段
    _detectActiveGroup: detectActiveGroup,
    _groupConditionOf: groupConditionOf,
    init: init,
    refresh: refreshNow,
    unmount: unmount,
    isMounted: function () {
      return state.mounted;
    }
  };
})();


  /* ================= src/userscript-boot.js ================= */
/**
 * userscript-boot.js —— 油猴版专属入口，只被 tools/build-userscript.py 打进 .user.js。
 *
 * 补上扩展版里由 background.js + options.html 提供的两件事：
 *   1. 工具栏图标点击 -> 油猴的脚本菜单命令
 *   2. 独立设置页    -> 页面内一个全屏 iframe
 *
 * 设置页为什么用 iframe 而不是 Shadow DOM：options.html 的样式大量用了 :root / html / body
 * 这类根级选择器，塞进 Shadow DOM 得逐条改写 CSS，改错一处就是错位。srcdoc 的 iframe 与
 * 父页面同源，document 是真的、CSS 一个字都不用动，还顺带把云效页面的样式完全隔离在外。
 */
(function () {
  'use strict';

  const NS = (window.YXWT = window.YXWT || {});
  const HOST_ID = 'yxwt-options-host';
  let restoreFocus = null;

  function warn() {
    try {
      console.warn('[YXWT] 油猴启动或面板操作异常');
    } catch (ignored) {
      // 控制台不可用时静默
    }
  }

  function closeOptions() {
    const host = document.getElementById(HOST_ID);
    if (host && host.parentNode) host.parentNode.removeChild(host);
    document.removeEventListener('keydown', onEsc, true);
    if (restoreFocus) {
      restoreFocus();
      restoreFocus = null;
    }
  }

  function onEsc(e) {
    if (!e.defaultPrevented && (e.key === 'Escape' || e.key === 'Esc')) {
      e.preventDefault();
      e.stopPropagation();
      closeOptions();
    }
  }

  function openOptions() {
    if (document.getElementById(HOST_ID)) return;      // 已经开着就不再叠一层

    const host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:2147483200',
      'background:rgba(10,15,25,.46)', 'display:flex',
      'align-items:center', 'justify-content:center', 'padding:24px'
    ].join(';');
    host.addEventListener('click', function (e) {
      if (e.target === host) closeOptions();
    });

    const box = document.createElement('div');
    box.style.cssText = [
      'position:relative', 'width:min(96vw,1080px)', 'height:min(92vh,900px)',
      'border-radius:16px', 'overflow:hidden',
      'box-shadow:0 24px 70px rgba(8,14,26,.42)'
    ].join(';');

    const frame = document.createElement('iframe');
    frame.title = '云效工时统计 · 设置';
    frame.style.cssText = 'width:100%;height:100%;border:0;display:block;color-scheme:light dark;';
    // srcdoc 才能保持同源：src=blob: 在部分浏览器里会被当成不同源，拿不到 contentDocument
    frame.srcdoc = NS.__optionsHtml || '<p>设置页未打包进来</p>';

    frame.addEventListener('load', function () {
      try {
        const win = frame.contentWindow;
        const doc = frame.contentDocument;
        if (!win || !doc) throw new Error('设置页 iframe 取不到文档');

        // 把父页面的运行时递进去：iframe 里没有油猴的 GM_*，全靠这两个引用
        win.YXWT = NS;
        win.chrome = NS.__chromeShim;

        // 设置页里点「打开云效」之类的链接要开新标签，别把设置页自己顶掉
        Array.prototype.forEach.call(doc.querySelectorAll('a[href]'), function (a) {
          const href = a.getAttribute('href');
          if (href.startsWith('#')) {
            a.addEventListener('click', function (event) {
              const target = doc.getElementById(href.slice(1));
              if (!target) return;
              event.preventDefault();
              target.tabIndex = -1;
              target.focus({ preventScroll: true });
              target.scrollIntoView({ block: 'start' });
            });
            return;
          }
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        });

        // 关闭按钮跟 iframe 内的设置页共用同一套主题。
        const close = doc.createElement('button');
        close.type = 'button';
        close.className = 'btn';
        close.textContent = '✕';
        close.title = '关闭设置（Esc）';
        close.setAttribute('aria-label', '关闭设置');
        close.style.cssText = [
          'position:fixed', 'top:10px', 'right:12px', 'z-index:2',
          'width:30px', 'height:30px', 'padding:0', 'font-size:15px', 'line-height:1'
        ].join(';');
        close.addEventListener('click', closeOptions);
        doc.body.insertBefore(close, doc.body.firstChild);
        doc.addEventListener('keydown', onEsc);
        restoreFocus = NS.ui.focusDialog(doc, doc.body, close);

        if (typeof NS.__optionsApp === 'function') NS.__optionsApp(win, doc);
      } catch (e) {
        warn();
      }
    });

    box.appendChild(frame);
    host.appendChild(box);
    (document.body || document.documentElement).appendChild(host);
    document.addEventListener('keydown', onEsc, true);
  }

  NS.__openOptions = openOptions;

  // 扩展版点工具栏图标 = 开面板。油猴没有图标，挂到脚本菜单上（油猴图标 -> 脚本名下面）
  try {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('打开统计面板（Alt+H）', function () {
        try {
          if (NS.panel && typeof NS.panel.toggle === 'function') {
            const r = NS.panel.toggle();
            if (r && typeof r.catch === 'function') r.catch(warn);
          }
        } catch (e) {
          warn();
        }
      });
      GM_registerMenuCommand('设置', openOptions);
    }
  } catch (e) {
    warn();
  }
})();


  /* ================= src/content.js ================= */
/**
 * content.js —— 入口：消息通道、快捷键、合计条与本月缓存同步。
 * 顶层 try/catch 兜底：本插件任何异常都只写 console.warn，绝不影响云效自身。
 */
(function () {
  'use strict';

  const HOST = 'devops.aliyun.com';
  const TOGGLE_MSG = 'YXWT_TOGGLE_PANEL';
  const REDETECT_MSG = 'YXWT_REDETECT_FIELDS';

  function warn() {
    try {
      console.warn('[YXWT] 页面脚本异常');
    } catch (ignored) {
      // 控制台不可用时静默
    }
  }

  function ns() {
    return window.YXWT || null;
  }

  function togglePanel() {
    const NS = ns();
    if (!NS || !NS.panel || typeof NS.panel.toggle !== 'function') {
      throw new Error('面板模块未就绪');
    }
    return NS.panel.toggle();
  }

  /** 焦点在输入类控件里时不抢快捷键；面板自己的输入框在 shadow DOM 里，要用 composedPath 取真实目标 */
  function isEditableTarget(e) {
    let node = e.target;
    if (typeof e.composedPath === 'function') {
      const path = e.composedPath();
      if (path && path.length) node = path[0];
    }
    if (!node || node.nodeType !== 1) return false;
    const tag = String(node.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') return true;
    if (node.isContentEditable) return true;
    const role = node.getAttribute ? node.getAttribute('role') : '';
    return role === 'textbox' || role === 'searchbox' || role === 'combobox';
  }

  function onKeydown(e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    // macOS 上 Alt+H 的 e.key 是 '˙'，所以以 e.code 为准
    const isH = e.code === 'KeyH' || e.key === 'h' || e.key === 'H' || e.key === '˙';
    if (!isH || isEditableTarget(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    try {
      const result = togglePanel();
      if (result && typeof result.catch === 'function') result.catch(warn);
    } catch (err) {
      warn();
    }
  }

  /** 设置页是 chrome-extension:// 源，调不了云效接口，重新探测只能转到这里执行 */
  function redetectFields(sendResponse) {
    const NS = ns();
    if (!NS || !NS.detect || typeof NS.detect.fieldMap !== 'function') {
      sendResponse({ ok: false, error: '探测模块未就绪，请刷新云效页面后重试' });
      return;
    }
    try {
      if (typeof NS.detect.clearCache === 'function') NS.detect.clearCache();
    } catch (e) {
      warn();
    }
    Promise.resolve()
      .then(function () { return NS.detect.fieldMap(true); })
      .then(function (map) {
        if (map) sendResponse({ ok: true, map: map });
        else sendResponse({ ok: false, error: '没探测到工时字段：云效里至少要有一个工作项' });
      }, function (e) {
        warn();
        const m = (e && e.message) || String(e);
        sendResponse({ ok: false, error: m === 'YXWT_NOT_LOGGED_IN' ? '未登录云效或登录已过期' : m });
      });
  }

  function onMessage(msg, sender, sendResponse) {
    if (!msg) return undefined;                              // 不是我们的消息，不占用响应通道
    if (msg.type === 'YXWT_SYNC_MONTH' && sender && sender.id === chrome.runtime.id) {
      sendResponse({ ok: startSync() });
      return false;
    }
    if (msg.type === REDETECT_MSG) {
      redetectFields(sendResponse);
      return true;                                           // 异步回响应，必须占住通道
    }
    if (msg.type !== TOGGLE_MSG) return undefined;
    function fail(error) {
      warn();
      sendResponse({ ok: false, error: (error && error.message) || String(error) });
    }
    try {
      const result = togglePanel();
      if (result && typeof result.then === 'function') {
        result.then(function () { sendResponse({ ok: true }); }, fail);
        return true;
      }
      sendResponse({ ok: true });
    } catch (error) {
      fail(error);
    }
    return false;
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        try {
          fn();
        } catch (e) {
          warn();
        }
      }, { once: true });
      return;
    }
    fn();
  }

  function initSummarybar() {
    const NS = ns();
    if (!NS || !NS.summarybar || typeof NS.summarybar.init !== 'function') {
      console.warn('[YXWT] 合计条模块未就绪');
      return;
    }
    const r = NS.summarybar.init();
    if (r && typeof r.catch === 'function') r.catch(warn);
  }

  function startSync() {
    const NS = ns();
    if (!NS || !NS.rangeData || typeof NS.rangeData.syncCurrentMonth !== 'function') return false;
    Promise.resolve().then(function () { return NS.rangeData.syncCurrentMonth(); }).catch(warn);
    return true;
  }

  function initSync() {
    const NS = ns();
    if (!NS || !NS.rangeData || typeof NS.rangeData.syncCurrentMonth !== 'function') return;
    // 首屏优先查询用户选择的区间。扩展由后台定时唤醒，油猴随页面存活。
    setTimeout(startSync, 3000);
    if (NS.__chromeShim) setInterval(startSync, NS.rangeData.SYNC_MINUTES * 60 * 1000);
  }

  try {
    if (location.hostname !== HOST) return;

    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener(onMessage);
    }

    document.addEventListener('keydown', onKeydown, true);

    whenReady(initSummarybar);
    whenReady(initSync);
  } catch (e) {
    warn();
  }
})();


})(new Proxy({}, {
  get: function (_t, key) {
    const shim = window.YXWT && window.YXWT.__chromeShim;
    return shim ? shim[key] : undefined;
  },
  has: function (_t, key) {
    const shim = window.YXWT && window.YXWT.__chromeShim;
    return !!shim && key in shim;
  }
}));
