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
