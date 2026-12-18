// Shared local usage views. Values and model labels are inserted as text.
module.exports = function createUsageDashboard({root,language,setMarkup,hostLabel='Antigravity',guideDismissed=false,onDismissGuide,onLanguage,onRefresh,onPoll}) {
  const dialog=document.createElement('dialog');dialog.id='usage-dashboard';dialog.setAttribute('aria-modal','true');
  dialog.style.cssText='width:min(1040px,calc(100vw - 40px));max-width:none;height:fit-content;max-height:min(820px,calc(100dvh - 64px));box-sizing:border-box;overflow:hidden;visibility:visible;pointer-events:auto;padding:0;border:1px solid var(--pulse-border);border-radius:18px;background:var(--pulse-background);color:var(--pulse-foreground);box-shadow:0 24px 100px #0006';
  const shell=document.createElement('div'),view=shell.attachShadow({mode:'open'});shell.style.height='100%';dialog.append(shell);root.append(dialog);
  const backdrop=document.createElement('style');backdrop.textContent='#usage-dashboard::backdrop{background:#0006;backdrop-filter:blur(3px)}';root.append(backdrop);
  const css=document.createElement('style');css.textContent=`
    :host{display:block;color:var(--pulse-foreground);font:13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft YaHei',sans-serif;font-variant-numeric:tabular-nums}
    *{box-sizing:border-box}button,select,input{font:inherit;color:inherit}button{cursor:pointer}button,select{border:1px solid var(--pulse-border);background:transparent;border-radius:7px}button{transition:background 140ms ease,transform 120ms cubic-bezier(.23,1,.32,1)}button:active{transform:scale(.97)}button:focus-visible,select:focus-visible{outline:2px solid var(--pulse-accent);outline-offset:3px}button[disabled]{opacity:.35;cursor:default}
    .page{padding:18px 22px 14px;max-height:min(820px,calc(100dvh - 64px));overflow-y:auto;overflow-x:hidden;background:var(--pulse-background);display:flex;flex-direction:column;scrollbar-gutter:stable}.page>*{flex:none}
    .top{display:flex;justify-content:space-between;gap:16px;align-items:center}.heading{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;min-width:0}h1{font-size:19px;letter-spacing:-.5px;line-height:1.2;margin:0;font-weight:600}.sub{font-size:12px;color:var(--pulse-muted)}.actions{display:flex;gap:8px;align-items:center}.actions button{display:grid;place-items:center;flex:0 0 32px;width:32px;height:32px;padding:0;line-height:1;border-radius:8px;color:var(--pulse-muted)}.actions button:hover{background:var(--pulse-hover);color:var(--pulse-foreground)}.actions svg{display:block;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.live-dot{display:inline-block;width:5px;height:5px;background:var(--pulse-success);border-radius:50%;margin-right:6px}
    .scope-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0 12px;padding-bottom:10px;border-bottom:1px solid var(--pulse-separator);flex-wrap:wrap}
    .seg{display:inline-flex;padding:3px;background:var(--pulse-hover);border-radius:8px;gap:2px}.seg button{border:0;padding:4px 13px;border-radius:6px;font-size:12px;color:var(--pulse-muted);background:transparent}.seg button[aria-selected=true],.seg button[aria-pressed=true]{background:var(--pulse-control);color:var(--pulse-foreground);font-weight:550;box-shadow:0 1px 3px #0002}
    .chart-controls{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;white-space:nowrap}
    .range{display:flex;align-items:center;gap:8px;flex-shrink:0;white-space:nowrap}.range button{display:grid;place-items:center;width:24px;height:24px;padding:0;font-size:13px;line-height:1;border-radius:6px;border:1px solid var(--pulse-border);background:transparent;color:var(--pulse-muted)}.range button:hover{background:var(--pulse-hover);color:var(--pulse-foreground)}.range strong{font-size:12px;font-weight:550;letter-spacing:-.2px}
    .date-jump-wrap{position:relative;display:inline-flex;align-items:center;flex:none}
    .date-jump{display:grid;place-items:center;width:26px;height:24px;padding:0;border-radius:6px;border:1px solid var(--pulse-border);background:transparent;color:var(--pulse-muted)}.date-jump:hover{background:var(--pulse-hover);color:var(--pulse-foreground)}.date-jump svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
    .date-jump-input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}
    .totals{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--pulse-border);border-radius:10px;padding:8px 0;margin-bottom:10px}.metric{padding:0 15px}.metric+.metric{border-left:1px solid var(--pulse-separator)}.metric label{color:var(--pulse-muted);font-size:11px}.value{font-size:22px;letter-spacing:-.6px;margin:2px 0 0;font-weight:550}.unit{font-size:11px;color:var(--pulse-muted);margin-left:5px;font-weight:400;letter-spacing:0}.metric-sub{font-size:11px;color:var(--pulse-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cumulative-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 12px;margin-bottom:12px;border:1px solid var(--pulse-border);border-radius:8px;background:color-mix(in srgb,var(--pulse-hover) 55%,transparent);font-size:11px;color:var(--pulse-muted)}.cumulative-bar[hidden]{display:none}.cumulative-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cumulative-text strong{color:var(--pulse-foreground);font-weight:550}
    .cumulative-open{border:0;padding:2px 6px;border-radius:5px;background:transparent;color:var(--pulse-accent);font-size:11px;font-weight:550;white-space:nowrap}.cumulative-open:hover{background:color-mix(in srgb,var(--pulse-accent) 12%,transparent)}
    section[hidden]{display:none}.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 8px;flex-wrap:wrap}.section-title-wrap{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}h2{font-size:13px;font-weight:600;letter-spacing:-.2px;margin:0}.muted{font-size:11px;color:var(--pulse-muted)}
    .filter-strip{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}.filter-strip[hidden]{display:none}
    .comp-filters,.legend{display:flex;flex-wrap:wrap;gap:5px 14px;align-items:center}
    .comp-filters button,.legend button{display:inline-flex;align-items:center;gap:6px;padding:2px 0;border-radius:3px;font-size:11px;border:0;background:transparent;color:var(--pulse-muted);cursor:pointer}
    .comp-filters button:hover,.comp-filters button[aria-pressed=true],.legend button:hover,.legend button[aria-pressed=true]{color:var(--pulse-foreground)}
    .comp-filters button[aria-pressed=false],.legend button[aria-pressed=false]{opacity:.4;text-decoration:line-through}
    .comp-filters .comp-swatch{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none;background:var(--comp-color)}
    .legend .dot{width:7px;height:7px;border-radius:50%;display:inline-block;flex:none;background:var(--model-color)}
    .excluded-val{text-decoration:line-through;opacity:.38}
    .chart-wrap{overflow-x:auto;border-bottom:1px solid var(--pulse-separator);padding:6px 0 8px;margin-bottom:10px}.chart-wrap[hidden]{display:none}
    .chart{height:160px;display:flex;gap:12px;width:100%}.axis{width:40px;flex:none;position:relative;font-size:10px;color:var(--pulse-muted)}.axis span{position:absolute;right:0;transform:translateY(50%)}.plot{position:relative;flex:1;display:flex;align-items:stretch;gap:6px;padding:0 2px}.grid-line{position:absolute;left:0;right:0;border-top:1px solid var(--pulse-separator);pointer-events:none;opacity:.45}.grid-line:first-child{opacity:.85}
    .bar-column{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;border:0;border-radius:4px;background:transparent;padding:0;margin-bottom:19px}.bar-column:hover{background:transparent}.bar-column:active{transform:none}.bar-column.focused-bar:after{content:'';position:absolute;bottom:0;left:18%;right:18%;height:3px;background:var(--pulse-accent);border-radius:2px}
    .stack{display:flex;flex-direction:column-reverse;width:68%;max-width:44px;margin-inline:auto;gap:0;pointer-events:none;border-radius:4px 4px 0 0;overflow:hidden}
    .chart[data-scope="day"] .stack{width:64%;max-width:26px}.chart[data-scope="month"] .stack{width:62%;max-width:56px}
    .bar-segment{display:block;flex:none;width:100%;min-height:0;border-radius:0;pointer-events:auto;background:var(--model-color);transition:opacity 140ms ease}.plot[data-highlight] .bar-segment:not([data-highlight=true]){opacity:.24}
    .x-label{position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(-50%);font-size:10px;color:var(--pulse-muted);white-space:nowrap}
    .empty-bar{height:1px;width:100%;background:var(--pulse-track);border-radius:2px;opacity:.35}.chart-empty{position:absolute;left:0;right:0;top:40%;text-align:center;color:var(--pulse-muted);font-size:12px;pointer-events:none}
    .month-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}.month-grid[hidden]{display:none}
    .month-card{display:flex;flex-direction:column;gap:5px;padding:8px 10px;border:1px solid var(--pulse-border);border-radius:9px;background:var(--pulse-control);text-align:left;transition:border-color 140ms ease,background 140ms ease}
    .month-card:hover:not(.is-empty){background:var(--pulse-hover);border-color:color-mix(in srgb,var(--pulse-accent) 45%,var(--pulse-border))}
    .month-card.is-empty{opacity:.42;background:transparent;cursor:default}.month-card.is-empty:active{transform:none}
    .month-card.focused-month{border-color:var(--pulse-accent);background:color-mix(in srgb,var(--pulse-accent) 10%,var(--pulse-control))}
    .month-card-top{display:flex;align-items:baseline;justify-content:space-between;gap:6px}.month-card-name{font-size:11px;font-weight:600;color:var(--pulse-foreground)}.month-card-tag{font-size:9px;color:var(--pulse-accent);margin-left:4px;font-weight:500}.month-card-val{font-size:12px;font-weight:600;color:var(--pulse-foreground)}
    .month-bar-track{height:5px;width:100%;border-radius:3px;background:var(--pulse-track);overflow:hidden;display:flex}.month-bar-fill{height:100%;display:flex;border-radius:3px;overflow:hidden}.month-bar-seg{height:100%;background:var(--model-color)}
    .month-card-sub{font-size:10px;color:var(--pulse-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .drilldown-banner{display:flex;justify-content:space-between;align-items:center;padding:6px 12px;background:color-mix(in srgb,var(--pulse-accent) 8%,transparent);border:1px solid color-mix(in srgb,var(--pulse-accent) 25%,transparent);border-radius:8px;margin-bottom:8px;font-size:11px}.drilldown-banner button{border:0;color:var(--pulse-accent);background:transparent;cursor:pointer;padding:2px 6px;font-size:11px}.drilldown-banner button:hover{text-decoration:underline}.drilldown-banner[hidden]{display:none}
    .table-wrap{overflow-x:auto}.table{width:100%;border-collapse:collapse;text-align:right;font-size:11px;white-space:nowrap}.table th{font-weight:400;color:var(--pulse-muted);padding:5px 8px;border-bottom:1px solid var(--pulse-separator)}.table td{padding:6px 8px;border-bottom:1px solid var(--pulse-separator)}.table th:first-child,.table td:first-child{text-align:left;padding-left:0}.table th:last-child,.table td:last-child{padding-right:0}.table tr:last-child td{border-bottom:0}
    .table th.sortable{cursor:pointer;user-select:none;transition:color 120ms ease}.table th.sortable:hover{color:var(--pulse-foreground)}.sort-arrow{display:inline-block;margin-left:4px;font-size:9px;opacity:.75}
    .model-cell{display:inline-flex;align-items:center;gap:6px;min-width:0}.table .dot{width:7px;height:7px;border-radius:50%;display:inline-block;flex:none;background:var(--model-color)}
    .tier-toggle{display:inline-grid;place-items:center;width:16px;height:16px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--pulse-muted);font-size:10px;line-height:1}.tier-toggle:hover{background:var(--pulse-hover);color:var(--pulse-foreground)}
    .tier-spacer{display:inline-block;width:16px;height:16px;flex:none}
    .tier-badge{font-size:10px;padding:1px 5px;border-radius:4px;background:var(--pulse-hover);color:var(--pulse-muted);font-weight:500}.row-share{font-size:10px;color:var(--pulse-muted);margin-left:2px}
    .tier-subrow td{background:color-mix(in srgb,var(--pulse-hover) 35%,transparent);color:var(--pulse-muted);font-size:10.5px;padding-top:4px;padding-bottom:4px}.tier-sub-label{padding-left:22px;display:inline-flex;align-items:center;gap:6px}
    .history-fold-row td{color:var(--pulse-muted);background:color-mix(in srgb,var(--pulse-hover) 40%,transparent);padding:6px 8px}.history-fold-btn{border:1px solid var(--pulse-border);border-radius:5px;padding:2px 8px;font-size:10px;color:var(--pulse-foreground);background:var(--pulse-control)}.history-fold-btn:hover{background:var(--pulse-hover)}
    .comp-tri{color:var(--pulse-muted);font-size:10.5px}.comp-tri strong{color:var(--pulse-foreground);font-weight:500}
    .table-empty{text-align:center!important;color:var(--pulse-muted);padding:14px 0!important}
    .legend-badge{font-size:10px;color:var(--pulse-muted);margin-left:5px;font-variant-numeric:tabular-nums;opacity:.85}
    .legend button.dimmed-model{opacity:.35}.legend button.dimmed-model .legend-badge{color:var(--pulse-subtle)}
    .legend-dismiss{display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;margin-left:4px;border-radius:50%;font-size:11px;line-height:1;color:var(--pulse-muted);opacity:0;transition:opacity 120ms ease,background 120ms ease}.legend button:hover .legend-dismiss{opacity:.7}.legend-dismiss:hover{opacity:1!important;background:var(--pulse-hover);color:var(--pulse-foreground)}
    .legend-trace-btn,.legend-restore-btn{font-size:10px;padding:2px 8px;border-radius:5px;border:1px dashed var(--pulse-border);background:var(--pulse-hover);color:var(--pulse-muted);cursor:pointer;transition:all 140ms ease;align-self:center}.legend-trace-btn:hover,.legend-restore-btn:hover{color:var(--pulse-foreground);border-color:var(--pulse-accent);background:var(--pulse-control)}.legend button.trace-expanded{border-style:dashed}
    .usage-waiting{display:grid;place-items:center;min-height:240px;color:var(--pulse-muted);font-size:12px}.usage-waiting[hidden]{display:none}
    .footer{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:auto;padding-top:8px;font-size:11px;color:var(--pulse-muted)}.note{color:var(--pulse-muted);margin-top:8px;font-size:10px}.alert{color:var(--pulse-warning);margin-top:8px;font-size:11px}
    .tip{position:fixed;z-index:20;max-width:300px;padding:10px 12px;border:1px solid var(--pulse-border);border-radius:9px;background:var(--pulse-menu);box-shadow:0 8px 30px var(--pulse-shadow);color:var(--pulse-foreground);font-size:11px;pointer-events:none}.tip[hidden]{display:none}.tip .tip-title{font-size:10px;color:var(--pulse-muted);margin-bottom:4px}.tip strong{font-size:15px;font-weight:550}.tip-model{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:4px;padding:2px 0}.tip-model .dot{width:7px;height:7px;border-radius:50%;display:inline-block;background:var(--model-color);margin-right:6px}.tip-model.dimmed{opacity:.5}.tip-model.active{font-weight:600}.model-share{font-size:10px;color:var(--pulse-muted);margin-left:8px}.tip-sub{font-size:10px;color:var(--pulse-muted);margin-top:4px}
    @media(max-width:650px){.page{padding:16px 14px}.totals{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 0}.metric:nth-child(3){border-left:0}.value{font-size:20px}.scope-bar{gap:8px}.chart-controls{width:100%;justify-content:space-between}.month-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cumulative-bar{flex-wrap:wrap;gap:6px}.footer{align-items:flex-start;flex-direction:column;gap:4px}.chart{gap:8px}}
    @media(prefers-reduced-motion:reduce){button{transition:none}button:active{transform:none}}
  `;view.append(css);
  const page=document.createElement('div');page.className='page';
  setMarkup(page,`<header class="top"><div class="heading"><h1 id="title"></h1><span class="sub"><span class="live-dot"></span><span id="subtitle"></span></span></div><div class="actions"><button id="refresh" type="button" aria-label="Refresh"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 7a5 5 0 1 0-1.3 4.4M13 3v4H9"/></svg></button><button id="close" type="button" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div></header><div class="scope-bar"><div class="seg" id="scope-controls" role="tablist"><button type="button" role="tab" data-scope="day"></button><button type="button" role="tab" data-scope="week"></button><button type="button" role="tab" data-scope="month"></button><button type="button" role="tab" data-scope="all"></button></div><div class="chart-controls"><div class="range"><button id="previous" type="button" aria-label="Previous">‹</button><strong id="range-label"></strong><button id="next" type="button" aria-label="Next">›</button></div><div class="date-jump-wrap"><button type="button" id="date-jump" class="date-jump" aria-label="Pick date"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="10" rx="1.5"/><path d="M5.5 2v3M10.5 2v3M2.5 6.5h11"/></svg></button></div></div></div><div class="totals" id="totals"></div><div class="cumulative-bar" id="cumulative-bar" hidden><span class="cumulative-text" id="cumulative-text"></span><button type="button" class="cumulative-open" id="cumulative-open"></button></div><section id="usage-waiting" class="usage-waiting" role="status" hidden></section><section id="usage-main"><div class="section-head"><div class="section-title-wrap"><h2 id="section-title"></h2><div class="muted" id="section-summary"></div></div></div><div class="filter-strip" id="filter-strip"><div class="comp-filters" id="comp-filters"></div><div class="legend" id="legend"></div></div><div class="chart-wrap" id="chart-wrap"><div class="chart" id="main-chart"><div class="axis" id="axis"></div><div class="plot" id="plot"></div></div></div><div class="month-grid" id="month-grid" hidden></div><div class="drilldown-banner" id="drilldown-banner" hidden><span id="drilldown-banner-text"></span><button type="button" id="clear-drilldown"></button></div><div class="table-wrap"><table class="table"><thead><tr id="table-head"></tr></thead><tbody id="table-body"></tbody></table></div></section><div class="alert" id="alert" hidden></div><div class="note" id="note" hidden></div><footer class="footer"><span id="coverage"></span><span id="timezone"></span></footer><div class="tip" id="tip" role="status" hidden></div>`);
  const dateJumpInput=document.createElement('input');dateJumpInput.type='date';dateJumpInput.id='date-jump-input';dateJumpInput.className='date-jump-input';dateJumpInput.tabIndex=-1;dateJumpInput.setAttribute('aria-hidden','true');
  page.querySelector('.date-jump-wrap').append(dateJumpInput);
  view.append(page);
  const intro=document.createElement('section');intro.id='usage-intro';intro.className='usage-intro';intro.hidden=true;intro.setAttribute('aria-labelledby','usage-intro-title');
  setMarkup(intro,'<div class="intro-heading"><span class="intro-mark" aria-hidden="true"><svg viewBox="0 0 16 16"><ellipse cx="8" cy="4" rx="5" ry="2"/><path d="M3 4v8c0 2 10 2 10 0V4M3 8c0 2 10 2 10 0"/></svg></span><h2 id="usage-intro-title"></h2></div><div class="intro-copy"><p id="usage-intro-history"></p><p id="usage-intro-scope"></p><p id="usage-intro-storage"></p></div><div class="intro-bottom"><span id="usage-intro-error" role="status"></span><button id="usage-intro-done" type="button"></button></div>');
  page.querySelector('.top').after(intro);
  const updateBanner=document.createElement('section');updateBanner.id='update-banner';updateBanner.className='update-banner';updateBanner.hidden=true;updateBanner.setAttribute('aria-labelledby','update-banner-title');
  setMarkup(updateBanner,'<div class="update-banner-head"><div class="update-banner-title"><span class="update-banner-icon" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 1v14M1 8l7-7 7 7"/></svg></span><h2 id="update-banner-title"></h2></div><span class="update-banner-current" id="update-banner-current"></span></div><div class="update-banner-notes" id="update-banner-notes"></div><div class="update-banner-actions"><span class="update-banner-msg" id="update-banner-msg" role="status"></span><button id="update-banner-ignore" type="button" class="update-btn update-btn-ghost"></button><button id="update-banner-apply" type="button" class="update-btn update-btn-primary"></button></div>');
  intro.after(updateBanner);
  css.textContent+=`
    .usage-intro{margin:14px 0 0;padding:15px 18px 12px;border:1px solid var(--pulse-border);border-radius:12px;background:var(--pulse-control)}.usage-intro[hidden]{display:none}
    .intro-heading{display:flex;align-items:center;gap:9px;margin-bottom:8px}.intro-heading h2{font-size:13px;font-weight:550;margin:0}.intro-mark{display:flex;color:var(--pulse-accent)}.intro-mark svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
    .intro-copy{display:grid;gap:4px;color:var(--pulse-muted);font-size:11px;line-height:1.6}.intro-copy p{margin:0}.intro-bottom{display:flex;justify-content:flex-end;align-items:center;gap:14px;margin-top:10px}.intro-bottom span{margin-right:auto;color:var(--pulse-warning);font-size:11px}
    #usage-intro-done{padding:6px 13px;min-height:30px;border:1px solid var(--pulse-border);border-radius:7px;background:var(--pulse-hover);color:var(--pulse-foreground);font:inherit;font-size:11px;cursor:pointer;transition:background-color 140ms ease,transform 120ms ease}#usage-intro-done:hover{background:var(--pulse-selected)}#usage-intro-done:active{transform:scale(.98)}#usage-intro-done:disabled{opacity:.55;cursor:wait}
    @media(max-width:520px){.usage-intro{padding:14px}.intro-bottom{align-items:flex-start}.intro-bottom span{line-height:1.5}}
    .update-banner{margin:14px 0 0;padding:14px 16px 12px;border:1px solid color-mix(in srgb, var(--pulse-accent) 30%, var(--pulse-border));border-radius:12px;background:color-mix(in srgb, var(--pulse-accent) 7%, var(--pulse-control));display:flex;flex-direction:column;gap:8px}.update-banner[hidden]{display:none}
    .update-banner-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.update-banner-title{display:flex;align-items:center;gap:8px}.update-banner-title h2{font-size:13px;font-weight:600;margin:0;color:var(--pulse-foreground)}.update-banner-icon{display:flex;color:var(--pulse-accent)}.update-banner-icon svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
    .update-banner-current{font-size:11px;color:var(--pulse-muted)}
    .update-banner-notes{max-height:110px;overflow-y:auto;font-size:11px;line-height:1.55;color:var(--pulse-muted);background:var(--pulse-background);border:1px solid var(--pulse-border);border-radius:8px;padding:8px 10px;white-space:pre-wrap;word-break:break-word}
    .update-banner-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px}
    .update-banner-msg{margin-right:auto;font-size:11px}.update-banner-msg.success{color:var(--pulse-success);font-weight:500}.update-banner-msg.error{color:var(--pulse-warning)}
    .update-btn{padding:5px 13px;min-height:28px;border-radius:7px;font:inherit;font-size:11px;cursor:pointer;transition:background-color 140ms ease,transform 120ms ease}.update-btn:active{transform:scale(.98)}
    .update-btn-primary{border:1px solid var(--pulse-accent);background:var(--pulse-accent);color:#fff;font-weight:550}.update-btn-primary:hover{filter:brightness(1.1)}.update-btn-primary:disabled{opacity:.55;cursor:wait}
    .update-btn-ghost{border:1px solid var(--pulse-border);background:transparent;color:var(--pulse-muted)}.update-btn-ghost:hover{background:var(--pulse-hover);color:var(--pulse-foreground)}
  `;
  const $=id=>view.getElementById(id),text=(id,value)=>{const el=$(id);if(el&&el.textContent!==value)el.textContent=value;};
  const hourKey=(time,zone='Asia/Shanghai')=>{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'}).formatToParts(time);return parseInt(parts.find(p=>p.type==='hour').value,10);};
  let value=null,scope='day',focusedBucket=null,allYear=null,disabledModels=new Set(),disabledComponents=new Set(),sortKey='total',sortOrder='desc',lastKey='',busy=false,opener=null;
  let showDormantTrace=false,showAllHistoryModels=false,expandedModels=new Set(),userDismissedModels=new Set();
  const scopeAnchors={day:null,week:null,month:null};
  const getAnchor=s=>{const a=scopeAnchors[s]||value?.today||new Date().toISOString().slice(0,10);return value?.today&&a>value.today?value.today:a;};
  let disposed=false,refreshMotion=null,refreshDelay=null,finishRefresh=null,accountKey=null,tipTarget=null,tipModel=null;
  const zh=()=>String(language?.language||'').startsWith('zh'),w=(cn,en)=>zh()?cn:en;
  const CHART_HEIGHT=160,PLOT_HEIGHT=CHART_HEIGHT-19;
  let guideSaving=false,guideError=false,guideSignature=null;
  const replayGuide=window.__agPulseUsageGuidePreview===true;
  function renderGuide(){
    const signature=language.language+'|'+themeSignature();
    if(replayGuide&&signature!==guideSignature){guideDismissed=false;guideError=false;}
    guideSignature=signature;intro.hidden=guideDismissed;
    text('usage-intro-title',w('先了解你的用量统计','About your token usage'));
    text('usage-intro-history',w('自动汇总本机可读取的本地历史对话，各账号统一记录 Token 计费与计量；已删除或缺失的历史可能无法补齐。','Available local conversations on this device are imported automatically, unifying Token usage and billing across accounts. Deleted or missing history may leave gaps.'));
    text('usage-intro-scope',w('统计仅代表本机已记录的 Token 用量，不是账户账单；天、周、月均按 UTC+8 划分。','Totals cover usage recorded on this device, not account billing. Days, weeks and months use UTC+8.'));
    text('usage-intro-storage',w('只在本地保存时间、模型和用量，不保存对话正文。删除对话不会扣除已记录的用量。','Only times, models and usage counters are saved locally, never conversation text. Deleting a chat does not subtract usage already recorded.'));
    text('usage-intro-done',guideSaving?w('保存中…','Saving…'):w('知道了','Got it'));
    text('usage-intro-error',guideError?w('未能保存，请再试一次。','Could not save. Please try again.'):'' );
    $('usage-intro-done').disabled=guideSaving;$('usage-intro-done').setAttribute('aria-busy',String(guideSaving));
  }
  function dismissGuide(){
    if(disposed)return;const focused=view.activeElement===$('usage-intro-done');guideDismissed=true;renderGuide();
    if(focused&&dialog.open)view.querySelector('[data-scope="day"]')?.focus({preventScroll:true});
  }
  $('usage-intro-done').addEventListener('click',async()=>{
    if(guideSaving||disposed)return;guideSaving=true;guideError=false;renderGuide();
    try{await onDismissGuide();dismissGuide();}catch{if(!disposed)guideError=true;}
    finally{guideSaving=false;if(!disposed)renderGuide();}
  });
  let updateApplying=false,updateDone=false;
  function renderUpdateBanner(){
    const u=value?.update;
    if(!u||!u.hasUpdate||updateDone){
      updateBanner.hidden=true;
      return;
    }
    updateBanner.hidden=false;
    text('update-banner-title',w(`🎉 发现新版本 v${u.latestVersion}`,`🎉 Update Available: v${u.latestVersion}`));
    text('update-banner-current',w(`当前版本: v${u.currentVersion}`,`Current: v${u.currentVersion}`));
    text('update-banner-notes',u.notes||w('暂无更新说明','No release notes provided'));
    text('update-banner-apply',updateApplying?w('正在更新…','Updating…'):w('立即更新','Update now'));
    text('update-banner-ignore',w('暂不更新','Not now'));
    $('update-banner-apply').disabled=updateApplying;
    $('update-banner-ignore').disabled=updateApplying;
  }
  $('update-banner-apply').addEventListener('click',async()=>{
    if(updateApplying||disposed)return;
    updateApplying=true;
    text('update-banner-msg',w('正在下载并覆盖更新…','Downloading and applying update…'));
    $('update-banner-msg').className='update-banner-msg';
    renderUpdateBanner();
    try{
      const res=await window.agPulseHost.applyUpdate();
      if(res?.error)throw new Error(res.error);
      updateDone=true;
      text('update-banner-msg',w(`🎉 已成功更新至 v${res?.version||value?.update?.latestVersion}！重启应用后生效。`,`🎉 Updated to v${res?.version||value?.update?.latestVersion}! Restart app to take effect.`));
      $('update-banner-msg').className='update-banner-msg success';
      $('update-banner-apply').hidden=true;
      $('update-banner-ignore').hidden=true;
      setTimeout(()=>{if(!disposed&&updateBanner)updateBanner.hidden=true;},5000);
    }catch(e){
      $('update-banner-msg').className='update-banner-msg error';
      text('update-banner-msg',w('更新失败：'+(e.message||'请稍后重试'),'Update failed: '+(e.message||'Please try again')));
    }finally{
      updateApplying=false;
      if(!disposed&&!updateDone)renderUpdateBanner();
    }
  });
  $('update-banner-ignore').addEventListener('click',async()=>{
    const ver=value?.update?.latestVersion;
    updateBanner.hidden=true;
    if(ver&&window.agPulseHost?.ignoreUpdate){
      try{await window.agPulseHost.ignoreUpdate(ver);}catch{}
    }
  });
  const full=n=>Number(n||0).toLocaleString(zh()?'zh-CN':'en-US');
  const compact=n=>{n=Number(n||0);const limits=[[1e9,'B'],[1e6,'M'],[1e3,'K']];for(const [base,suffix]of limits)if(n>=base)return (n/base).toFixed(1).replace(/\.0$/,'')+suffix;return full(n);};
  const add=(date,days)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
  const week=date=>{const d=new Date(date+'T00:00:00Z');return add(date,-((d.getUTCDay()+6)%7));};
  const month=(date,shift)=>{const d=new Date(date.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+shift);return d.toISOString().slice(0,10);};
  const modelName=model=>{
    if(!model)return 'Unknown';
    let s=String(model).trim().replace(/-n$/,'');
    if(/[A-Z]/.test(s)&&/\s/.test(s)&&!/-/.test(s))return s;
    s=s.replace(/-(\d+)-(\d+)/g,'-$1.$2');
    const isThinking=/-thinking$/i.test(s);
    if(isThinking)s=s.replace(/-thinking$/i,'');
    s=s.replace(/^gemini-/i,'Gemini ').replace(/^claude-/i,'Claude ').replace(/^gpt-/i,'GPT ').replace(/-/g,' ')
      .replace(/\bflash\b/gi,'Flash').replace(/\bpro\b/gi,'Pro').replace(/\bultra\b/gi,'Ultra')
      .replace(/\bopus\b/gi,'Opus').replace(/\bsonnet\b/gi,'Sonnet').replace(/\bhaiku\b/gi,'Haiku');
    if(isThinking)s+=' (Thinking)';
    return s.trim();
  };
  const normalizeKey=str=>typeof str==='string'?str.toLowerCase().trim().replace(/^https?:\/\/[^\/]+\//,'').replace(/^[~@]/,'').replace(/^(?:google|anthropic|openai)\//,'').replace(/:batch$/,'').replace(/-n$/,'').replace(/(?:\s*\((?:high|medium|low|thinking)\)|-(?:high|medium|low|thinking))+$/i,'').replace(/-(?:preview|latest)$/,'').replace(/\s+/g,'-'):'';
  function parseModelIdentity(rawModel){
    const raw=String(rawModel||'').trim().replace(/-n$/i,'');
    if(!raw)return {baseKey:'unknown',baseName:'Unknown',tier:null};
    const tierMatch=raw.match(/(?:\s*\((high|medium|low|thinking)\)|-(high|medium|low|thinking))$/i);
    const tierRaw=tierMatch?(tierMatch[1]||tierMatch[2]):null;
    const tier=tierRaw?(tierRaw[0].toUpperCase()+tierRaw.slice(1).toLowerCase()):null;
    const baseRaw=tierMatch?raw.slice(0,tierMatch.index).trim():raw;
    const baseKey=(normalizeKey(baseRaw)||baseRaw.toLowerCase()).replace(/-(\d+)-(\d+)/g,'-$1.$2')||'unknown';
    const baseName=modelName(baseRaw);
    return {baseKey,baseName,tier};
  }
  try{const saved=localStorage.getItem('ag_pulse_dismissed_models');if(saved)userDismissedModels=new Set(JSON.parse(saved).map(m=>parseModelIdentity(m).baseKey));}catch{}
  const saveDismissed=()=>{try{localStorage.setItem('ag_pulse_dismissed_models',JSON.stringify([...userDismissedModels]));}catch{}};
  const defaultPricing={'google/gemini-4-argon':{prompt:0.000002,completion:0.00001,cacheRead:0.0000001,cacheWrite:0.0000001875},'google/gemini-3.8-flash':{prompt:0.00000075,completion:0.00000375,cacheRead:0.000000075,cacheWrite:0.0000000416666666666667},'google/gemini-3.8-pro':{prompt:0.00000125,completion:0.000005,cacheRead:0.0000003125,cacheWrite:0.00000125},'anthropic/claude-opus-5.5':{prompt:0.000004,completion:0.00002,cacheRead:0.0000002,cacheWrite:0.000005},'anthropic/claude-opus-4.6':{prompt:0.000005,completion:0.000025,cacheRead:0.0000005,cacheWrite:0.00000625},'anthropic/claude-sonnet-5.5':{prompt:0.000002,completion:0.00001,cacheRead:0.0000001,cacheWrite:0.0000025},'anthropic/claude-sonnet-5':{prompt:0.000003,completion:0.000015,cacheRead:0.0000003,cacheWrite:0.00000375},'anthropic/claude-haiku-5.5':{prompt:0.0000001,completion:0.0000005,cacheRead:0.00000001,cacheWrite:0.000000125},'openai/gpt-4o':{prompt:0.0000025,completion:0.00001,cacheRead:0.00000125,cacheWrite:0}};
  function findPricing(model){
    const catalog=value?.pricing?.models||defaultPricing,raw=String(model).trim().toLowerCase();
    if(catalog[raw])return catalog[raw];
    for(const prefix of ['google/','anthropic/','openai/']){if(catalog[prefix+raw])return catalog[prefix+raw];}
    const norm=normalizeKey(raw);if(!norm)return null;
    for(const [key,p]of Object.entries(catalog)){if(normalizeKey(key)===norm)return p;}
    const dotNorm=norm.replace(/-(\d+)-(\d+)/g,'-$1.$2'),dashNorm=norm.replace(/\./g,'-');
    for(const [key,p]of Object.entries(catalog)){const kNorm=normalizeKey(key);if(kNorm===dotNorm||kNorm===dashNorm)return p;}
    for(const [key,p]of Object.entries(catalog)){const kNorm=normalizeKey(key);if(kNorm.startsWith(norm)||norm.startsWith(kNorm))return p;}
    if(norm.startsWith('gemini-4')){const c=Object.entries(catalog).find(([k])=>normalizeKey(k).startsWith('gemini-4'));if(c)return c[1];}
    if(norm.includes('opus')){const c=Object.entries(catalog).find(([k])=>normalizeKey(k).includes('opus'));if(c)return c[1];}
    if(norm.includes('sonnet')){const c=Object.entries(catalog).find(([k])=>normalizeKey(k).includes('sonnet'));if(c)return c[1];}
    if(norm.includes('flash')){const c=Object.entries(catalog).find(([k])=>normalizeKey(k).includes('flash'));if(c)return c[1];}
    return null;
  }
  function modelActiveTokens(r){
    if(!r)return 0;
    let sum=0;
    if(!disabledComponents.has('uncached'))sum+=Number(r.uncached||0);
    if(!disabledComponents.has('cacheRead'))sum+=Number(r.cacheRead||0);
    if(!disabledComponents.has('output'))sum+=Number(r.output||0);
    return sum;
  }
  function costOf(model,r,respectFilters=true){
    const p=findPricing(model);if(!p)return null;
    const uncached=(!respectFilters||!disabledComponents.has('uncached'))?Number(r.uncached||0):0;
    const read=(!respectFilters||!disabledComponents.has('cacheRead'))?Number(r.cacheRead||0):0;
    const write=(!respectFilters||!disabledComponents.has('uncached'))?Number(r.cacheWrite||0):0;
    const output=(!respectFilters||!disabledComponents.has('output'))?Number(r.output||0):0;
    const usd=(uncached*(p.prompt||0))+(read*(p.cacheRead||0))+(write*(p.cacheWrite||0))+(output*(p.completion||0));
    const rate=Number(value?.pricing?.exchangeRate)||6.705;
    const amount=zh()?usd*rate:usd,symbol=zh()?'¥':'$';
    return {usd,amount,symbol};
  }
  function rangeCost(models,respectFilters=true){
    let usd=0,has=false;
    for(const [model,r]of Object.entries(models||{})){
      if(respectFilters&&(disabledModels.has(model)||userDismissedModels.has(model)))continue;
      const c=costOf(model,r,respectFilters);
      if(c){usd+=c.usd;has=true;}
    }
    const rate=Number(value?.pricing?.exchangeRate)||6.705;
    return has?{usd,amount:zh()?usd*rate:usd,symbol:zh()?'¥':'$'}:null;
  }
  function formatCost(cost){
    if(!cost||Number.isNaN(cost.amount))return '—';
    const {amount,symbol}=cost;
    if(amount===0)return symbol+'0.00';
    if(amount>0&&amount<0.01)return '< '+symbol+'0.01';
    return symbol+amount.toLocaleString(zh()?'zh-CN':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  }
  const themeSignature=()=>{const s=getComputedStyle(root.host||dialog);return [s.getPropertyValue('--pulse-accent'),s.getPropertyValue('--pulse-background'),root.host?.dataset.pulseTheme].join('|');};
  let paletteKey='',modelColors=new Map();
  const colorCanvas=document.createElement('canvas');colorCanvas.width=colorCanvas.height=1;
  const colorContext=colorCanvas.getContext('2d',{willReadFrequently:true});
  const rgb=cssStr=>{colorContext.clearRect(0,0,1,1);colorContext.fillStyle='#000';colorContext.fillStyle=cssStr;colorContext.fillRect(0,0,1,1);return [...colorContext.getImageData(0,0,1,1).data].slice(0,3);};
  const luminance=a=>a.reduce((sum,v,i)=>{v/=255;return sum+(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i];},0);
  const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  const hsl=a=>{const [r,g,b]=a.map(v=>v/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2;return [d?((hi===r?(g-b)/d+(g<b?6:0):hi===g?(b-r)/d+2:(r-g)/d+4)*60):0,d?d/(1-Math.abs(2*l-1)):0,l];};
  const fromHsl=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));};return [f(0),f(8),f(4)];};
  const allBaseModelKeys=()=>{
    const set=new Set();
    for(const raw of value?.models||[])set.add(parseModelIdentity(raw).baseKey);
    for(const day of value?.days||[])for(const raw of Object.keys(day.models||{}))set.add(parseModelIdentity(raw).baseKey);
    return [...set].sort();
  };
  function syncPalette(){
    const models=allBaseModelKeys(),key=themeSignature()+'|'+models.join('|');if(key===paletteKey)return;paletteKey=key;modelColors.clear();
    const style=getComputedStyle(root.host||dialog),base=rgb(style.getPropertyValue('--pulse-accent').trim()||'#85a8ff'),background=rgb(style.getPropertyValue('--pulse-background').trim()||'#1c1d1f'),[h,s]=hsl(base);
    const dark=luminance(background)<.35,offsets=[0,42,-38,84,-76,130,-120,175],tones=dark?[.64,.54,.72,.58,.68]:[.43,.34,.51,.38,.47];
    const end=contrast([255,255,255],background)>contrast([0,0,0],background)?1:0;
    models.forEach((model,i)=>{const hue=(h+offsets[i%offsets.length]+360)%360,saturation=s<.08?.07:Math.max(.32,Math.min(.62,s*.78));let lightness=tones[i%tones.length],c=fromHsl(hue,saturation,lightness);
      for(let step=0;contrast(c,background)<3&&step<100;step++){lightness+=end?.005:-.005;lightness=Math.max(0,Math.min(1,lightness));c=fromHsl(hue,saturation,lightness);}
      modelColors.set(model,'rgb('+c.join(' ')+')');
    });
  }
  const color=baseKey=>modelColors.get(baseKey)||'var(--pulse-accent)';
  function isModelRecent(baseKey){
    if(!value?.today)return false;
    const cutoff=add(value.today,-6);
    for(const day of value?.days||[]){
      if(day.date>=cutoff&&day.date<=value.today){
        for(const [raw,r]of Object.entries(day.models||{})){
          if(parseModelIdentity(raw).baseKey===baseKey&&((r?.total||0)>0||(r?.requests||0)>0))return true;
        }
      }
    }
    return false;
  }
  function isModelDormantTrace(baseKey,rangeTotals,totalTokens){
    if(isModelRecent(baseKey))return false;
    const mTokens=rangeTotals.get(baseKey)||0;
    const share=totalTokens>0?mTokens/totalTokens:0;
    return share<0.001;
  }
  const totals=(from,to,filter=false)=>{
    const models={};
    for(const day of value?.days||[]){
      if(day.date>=from&&day.date<=to){
        for(const [rawModel,r]of Object.entries(day.models||{})){
          const id=parseModelIdentity(rawModel);
          if(filter&&(disabledModels.has(id.baseKey)||userDismissedModels.has(id.baseKey)))continue;
          const entry=models[id.baseKey]||(models[id.baseKey]={total:0,requests:0,uncached:0,cacheRead:0,cacheWrite:0,output:0,baseName:id.baseName,tiers:{}});
          for(const key of ['total','requests','uncached','cacheRead','cacheWrite','output'])entry[key]+=r[key]||0;
          const tierKey=id.tier||'Standard';
          const tEntry=entry.tiers[tierKey]||(entry.tiers[tierKey]={total:0,requests:0,uncached:0,cacheRead:0,cacheWrite:0,output:0});
          for(const key of ['total','requests','uncached','cacheRead','cacheWrite','output'])tEntry[key]+=r[key]||0;
        }
      }
    }
    return {from,to,models,total:Object.values(models).reduce((n,r)=>n+r.total,0),requests:Object.values(models).reduce((n,r)=>n+r.requests,0)};
  };
  const node=(tag,className,content)=>{const n=document.createElement(tag);if(className)n.className=className;if(content!==undefined)n.textContent=content;return n;};
  function highlightModel(baseKey){
    const plot=$('plot');if(!plot)return;
    if(baseKey)plot.dataset.highlight=baseKey;else delete plot.dataset.highlight;
    for(const bar of plot.querySelectorAll('.bar-segment')){if(baseKey&&bar.dataset.model===baseKey)bar.dataset.highlight='true';else delete bar.dataset.highlight;}
  }
  function tooltip(bucket,target,activeModel=null){
    if(!$('tip').hidden&&tipTarget===target&&tipModel===activeModel)return;tipTarget=target;tipModel=activeModel;
    highlightModel(activeModel);
    const tip=$('tip');
    const titleStr=bucket.label||(bucket.from===bucket.to?bucket.from:bucket.from+' – '+bucket.to);
    const activeTotal=Object.entries(bucket.models||{}).reduce((s,[m,r])=>disabledModels.has(m)?s:s+modelActiveTokens(r),0);
    tip.replaceChildren(node('div','tip-title',titleStr),node('strong','',full(activeTotal)+' Token'),node('div','muted',w(`${bucket.requests} 次请求`,`${bucket.requests} requests`)));
    for(const [baseKey,r]of Object.entries(bucket.models||{}).filter(([m,mr])=>!disabledModels.has(m)&&modelActiveTokens(mr)>0).sort((a,b)=>modelActiveTokens(b[1])-modelActiveTokens(a[1]))){
      const row=node('div','tip-model'+(activeModel?(activeModel===baseKey?' active':' dimmed'):'')),label=node('span',''),dot=node('i','dot'),mActive=modelActiveTokens(r),amount=node('span','',compact(mActive));
      dot.style.setProperty('--model-color',color(baseKey));
      label.append(dot,document.createTextNode(r.baseName||modelName(baseKey)));
      amount.append(node('span','model-share',activeTotal?(mActive/activeTotal*100).toFixed(1)+'%':'0%'));
      row.append(label,amount);tip.append(row);
      const tierEntries=Object.entries(r.tiers||{}).filter(([,tr])=>modelActiveTokens(tr)>0).sort((a,b)=>modelActiveTokens(b[1])-modelActiveTokens(a[1]));
      if(activeModel===baseKey&&tierEntries.length>=2){
        const tierSummary=tierEntries.map(([tk,tr])=>`${tk==='Standard'?w('标准','Std'):tk} ${(mActive?Math.round(modelActiveTokens(tr)/mActive*100):0)}%`).join(' · ');
        tip.append(node('div','tip-sub',tierSummary));
      }
    }
    tip.hidden=false;const rect=target.getBoundingClientRect(),bounds=dialog.getBoundingClientRect(),r=tip.getBoundingClientRect();
    tip.style.left=Math.min(bounds.right-r.width-12,Math.max(bounds.left+12,rect.left+rect.width/2-r.width/2))+'px';
    tip.style.top=Math.max(bounds.top+12,rect.top-r.height-10)+'px';
  }
  const bindBucket=(button,bucket)=>{
    button.setAttribute('aria-label',(bucket.label||(bucket.from===bucket.to?bucket.from:bucket.from+' – '+bucket.to))+': '+full(bucket.activeTotal??bucket.total)+' Token');
    button.addEventListener('pointerenter',()=>tooltip(bucket,button));button.addEventListener('pointerleave',()=>{$('tip').hidden=true;tipTarget=null;tipModel=null;highlightModel(null);});button.addEventListener('focus',()=>tooltip(bucket,button));button.addEventListener('blur',()=>{$('tip').hidden=true;tipTarget=null;tipModel=null;highlightModel(null);});
    button.addEventListener('pointermove',event=>{const model=event.target.closest?.('.bar-segment')?.dataset.model||null;tooltip(bucket,button,model);});
  };
  function getAxisScale(m){
    if(m<=1)return {ceiling:4,intervals:4,step:1};
    const p=10**Math.floor(Math.log10(m));
    const norm=m/p;
    let step,intervals;
    if(norm<=1.0){step=0.25*p;intervals=4;}
    else if(norm<=1.5){step=0.5*p;intervals=3;}
    else if(norm<=2.0){step=0.5*p;intervals=4;}
    else if(norm<=2.5){step=0.5*p;intervals=5;}
    else if(norm<=3.0){step=0.75*p;intervals=4;}
    else if(norm<=4.0){step=1.0*p;intervals=4;}
    else if(norm<=5.0){step=1.0*p;intervals=5;}
    else if(norm<=6.0){step=1.5*p;intervals=4;}
    else if(norm<=8.0){step=2.0*p;intervals=4;}
    else{step=2.5*p;intervals=4;}
    const ceiling=Math.round(intervals*step);
    return {ceiling,intervals,step};
  }
  function getMonthWeekBuckets(anchor,filter=true){
    const mStart=month(anchor,0),mEnd=add(month(anchor,1),-1);
    const buckets=[];
    let cur=mStart,idx=1;
    while(cur<=mEnd){
      const sun=add(week(cur),6);
      const bEnd=sun<mEnd?sun:mEnd;
      const t=totals(cur,bEnd,filter);
      const d1=Number(cur.slice(8)),d2=Number(bEnd.slice(8));
      t.label=w(`第${idx}周 (${d1}-${d2})`,`W${idx} (${d1}-${d2})`);
      t.shortLabel=w(`第${idx}周`,`W${idx}`);
      t.dateRange=`${d1}-${d2}`;
      buckets.push(t);
      cur=add(bEnd,1);
      idx++;
    }
    return buckets;
  }
  function getScopeBounds(){
    if(focusedBucket)return {from:focusedBucket.from,to:focusedBucket.to,label:focusedBucket.label};
    if(scope==='day'){
      const d=getAnchor('day');
      return {from:d,to:d,label:d===value.today?w('今日用量','Today'):d};
    }
    if(scope==='week'){
      const ws=week(getAnchor('week'));
      return {from:ws,to:add(ws,6),label:w('本周用量','This week')};
    }
    if(scope==='month'){
      const ms=month(getAnchor('month'),0);
      return {from:ms,to:add(month(ms,1),-1),label:w('本月用量','This month')};
    }
    return {from:'2000-01-01',to:'2099-12-31',label:w('累计用量','All-time')};
  }
  function renderTotals(){
    $('totals').replaceChildren();
    if(!value)return;
    const {from,to,label}=getScopeBounds();
    const scoped=totals(from,to,true);
    const activeModels=Object.entries(scoped.models);
    const activeTotal=activeModels.reduce((n,[,r])=>n+modelActiveTokens(r),0);
    const uncached=disabledComponents.has('uncached')?0:activeModels.reduce((n,[,r])=>n+(r.uncached||0),0);
    const cacheRead=disabledComponents.has('cacheRead')?0:activeModels.reduce((n,[,r])=>n+(r.cacheRead||0),0);
    const output=disabledComponents.has('output')?0:activeModels.reduce((n,[,r])=>n+(r.output||0),0);
    const inputAndCache=uncached+cacheRead;
    const inputExcluded=disabledComponents.has('uncached')&&disabledComponents.has('cacheRead');
    const outputExcluded=disabledComponents.has('output');
    const hitRate=(uncached+cacheRead)>0?(cacheRead/(uncached+cacheRead)*100).toFixed(1):'0.0';
    const outPct=activeTotal>0?(output/activeTotal*100).toFixed(1):'0.0';
    const scopedCost=rangeCost(scoped.models,true);
    const costStr=scopedCost?formatCost(scopedCost):'—';

    let card1Sub=w(`${full(scoped.requests)} 次请求`,`${full(scoped.requests)} requests`);
    if(focusedBucket){
      card1Sub=w(`筛选切片 · ${full(scoped.requests)} 次请求`,`Filtered · ${full(scoped.requests)} requests`);
    }else if(scope==='day'){
      card1Sub=w(`${full(scoped.requests)} 次请求 · ${from}`,`${full(scoped.requests)} requests · ${from}`);
    }else if(scope==='week'){
      const avg=compact(Math.round(activeTotal/7));
      card1Sub=w(`${full(scoped.requests)} 次请求 · 日均 ${avg}`,`${full(scoped.requests)} reqs · ${avg}/day`);
    }else if(scope==='month'){
      const mDays=(value.days||[]).filter(d=>d.date>=from&&d.date<=to&&Object.values(d.models||{}).some(r=>r.total>0)).length;
      card1Sub=w(`${full(scoped.requests)} 次请求 · 活跃 ${mDays} 天`,`${full(scoped.requests)} reqs · ${mDays} active days`);
    }else{
      const activeDays=(value.days||[]).filter(d=>Object.values(d.models||{}).some(r=>r.total>0)).length;
      card1Sub=w(`共 ${full(value.requests)} 次请求 · 活跃 ${activeDays} 天`,`${full(value.requests)} requests · ${activeDays} active days`);
    }

    const cards=[
      {
        label,
        val:compact(activeTotal),
        unit:'Token',
        title:full(activeTotal)+' Token',
        excluded:false,
        sub:card1Sub
      },
      {
        label:w('输入与缓存','Input & cache'),
        val:compact(inputAndCache),
        unit:'Token',
        title:w(`未缓存 ${full(uncached)} · 缓存读取 ${full(cacheRead)}`,`Uncached ${full(uncached)} · Cache read ${full(cacheRead)}`),
        excluded:inputExcluded,
        sub:inputExcluded?w('未计入本次计算','Excluded from total'):w(`缓存命中率 ${hitRate}%`,`Hit rate ${hitRate}%`)
      },
      {
        label:w('输出','Output'),
        val:compact(output),
        unit:'Token',
        title:full(output)+' Token',
        excluded:outputExcluded,
        sub:outputExcluded?w('未计入本次计算','Excluded from total'):w(`占总计 ${outPct}%`,`${outPct}% of total`)
      },
      {
        label:w('预估成本','Est. cost'),
        val:costStr,
        unit:'',
        title:costStr,
        excluded:false,
        sub:w('按当前定价估算','Estimated at current pricing')
      }
    ];

    for(const c of cards){
      const metric=node('div','metric');
      const n=node('div','value');
      if(c.excluded){
        n.append(node('s','excluded-val',c.val));
      }else{
        n.textContent=c.val;
      }
      if(c.unit)n.append(node('span','unit',c.unit));
      metric.append(node('label','',c.label),n,node('div','metric-sub',c.sub));
      metric.title=c.title;
      $('totals').append(metric);
    }
  }
  function renderCumulativeBar(){
    const bar=$('cumulative-bar');
    if(!value||scope==='all'){bar.hidden=true;return;}
    bar.hidden=false;
    const all=totals('2000-01-01','2099-12-31',false);
    const activeDays=(value.days||[]).filter(d=>Object.values(d.models||{}).some(r=>r.total>0)).length;
    const allCost=rangeCost(all.models,false);
    const costStr=allCost?formatCost(allCost):'—';
    const textWrap=$('cumulative-text');
    textWrap.replaceChildren(
      document.createTextNode(w('累计总览：','All-time: ')),
      node('strong','',`${compact(all.total)} Token`),
      document.createTextNode(w(` · ${full(value.requests)} 次请求 · 活跃 ${activeDays} 天 · 预估 ${costStr}`,` · ${full(value.requests)} reqs · ${activeDays} active days · Est. ${costStr}`))
    );
    text('cumulative-open',w('查看累计 →','All-time →'));
  }
  function renderFiltersAndLegend(visibleModels,rangeModelTotals,totalRangeTokens,focusedModelsObj,showCompFilters=true){
    const compFilters=$('comp-filters');
    if(compFilters){
      compFilters.hidden=!showCompFilters;
      compFilters.replaceChildren();
      if(showCompFilters){
        const compItems=[
          ['uncached',w('未缓存输入','Uncached input'),'var(--pulse-accent)'],
          ['cacheRead',w('缓存读取','Cache read'),'#2d8a68'],
          ['output',w('输出','Output'),'#cf7429']
        ];
        const compKeys=compItems.map(([k])=>k);
        for(const [key,label,swatchColor]of compItems){
          const button=node('button',''),swatch=node('i','comp-swatch');
          swatch.style.setProperty('--comp-color',swatchColor);
          button.append(swatch,document.createTextNode(label));
          button.type='button';
          const isActive=!disabledComponents.has(key);
          button.setAttribute('aria-pressed',String(isActive));
          button.title=w('点击单独展示此项，再点一次恢复全部（Option/Alt + 点击单独开关）','Click to isolate this component; click again to show all (Option/Alt + click to toggle)');
          button.addEventListener('click',event=>{
            if(event.altKey||event.metaKey){
              if(disabledComponents.has(key))disabledComponents.delete(key);
              else disabledComponents.add(key);
            }else{
              const isSolo=!disabledComponents.has(key)&&compKeys.every(k=>k===key||disabledComponents.has(k));
              disabledComponents.clear();
              if(!isSolo){for(const other of compKeys)if(other!==key)disabledComponents.add(other);}
            }
            render();
          });
          compFilters.append(button);
        }
      }
    }

    let dormantTraceCount=0,dormantTraceTokens=0,dismissedCount=0;
    const legend=$('legend');
    legend.replaceChildren();
    for(const item of visibleModels){
      const {baseKey,baseName}=item;
      const totalInRange=rangeModelTotals.get(baseKey)||0;
      let displayTokens=totalInRange;
      let isZeroInFocus=false;
      if(focusedModelsObj){
        const fRec=focusedModelsObj[baseKey];
        const fTotal=fRec?(fRec.total||0):0;
        displayTokens=fTotal;
        if(fTotal===0)isZeroInFocus=true;
      }
      if(focusedBucket&&isZeroInFocus)continue;
      if(userDismissedModels.has(baseKey)){dismissedCount++;continue;}
      const isDormant=!focusedBucket&&scope==='all'&&isModelDormantTrace(baseKey,rangeModelTotals,totalRangeTokens);
      if(isDormant&&!showDormantTrace){dormantTraceCount++;dormantTraceTokens+=totalInRange;continue;}

      const button=node('button',''),dot=node('i','dot');dot.style.setProperty('--model-color',color(baseKey));
      if(isDormant)button.classList.add('trace-expanded');
      button.append(dot,document.createTextNode(baseName));
      const badge=node('span','legend-badge',displayTokens>0?compact(displayTokens):(focusedBucket?'0':''));
      button.append(badge);

      const dismissBtn=node('span','legend-dismiss','×');
      dismissBtn.title=w('隐藏此模型 (不再在此看板显示)','Hide this model from view');
      dismissBtn.addEventListener('click',e=>{
        e.stopPropagation();
        userDismissedModels.add(baseKey);
        disabledModels.add(baseKey);
        saveDismissed();
        render();
      });
      button.append(dismissBtn);

      button.type='button';
      button.setAttribute('aria-pressed',String(!disabledModels.has(baseKey)));
      if(isZeroInFocus)button.classList.add('dimmed-model');
      button.title=isZeroInFocus?w('所选切片中无用量','No usage in selected slice'):(
        (isDormant?w('[历史微量] ','[Trace] '):'')+w(`用量: ${full(displayTokens)} Token (Option/Alt + 点击独占，右键或×隐藏)`,`Usage: ${full(displayTokens)} tokens (Option/Alt + click to isolate, right-click or × to hide)`)
      );

      button.addEventListener('contextmenu',e=>{
        e.preventDefault();
        userDismissedModels.add(baseKey);
        disabledModels.add(baseKey);
        saveDismissed();
        render();
      });
      button.addEventListener('click',event=>{
        if(event.altKey||event.metaKey){
          const keys=visibleModels.map(v=>v.baseKey);
          if(disabledModels.size===keys.length-1&&!disabledModels.has(baseKey)){
            disabledModels.clear();
            for(const m of userDismissedModels)disabledModels.add(m);
          }else{
            disabledModels.clear();
            for(const other of keys)if(other!==baseKey)disabledModels.add(other);
          }
        }else{
          if(disabledModels.has(baseKey))disabledModels.delete(baseKey);else disabledModels.add(baseKey);
        }
        render();
      });
      button.addEventListener('pointerenter',()=>highlightModel(disabledModels.has(baseKey)?null:baseKey));
      button.addEventListener('pointerleave',()=>highlightModel(null));
      legend.append(button);
    }

    if(!focusedBucket&&scope==='all'&&dormantTraceCount>0){
      const traceBtn=node('button','legend-trace-btn',w(`+${dormantTraceCount} 历史微量 (${compact(dormantTraceTokens)})`,`+${dormantTraceCount} trace (${compact(dormantTraceTokens)})`));
      traceBtn.type='button';
      traceBtn.addEventListener('click',()=>{showDormantTrace=true;render();});
      legend.append(traceBtn);
    }else if(!focusedBucket&&scope==='all'&&showDormantTrace&&visibleModels.some(m=>!userDismissedModels.has(m.baseKey)&&isModelDormantTrace(m.baseKey,rangeModelTotals,totalRangeTokens))){
      const collapseBtn=node('button','legend-trace-btn',w('收起历史微量','Collapse trace'));
      collapseBtn.type='button';
      collapseBtn.addEventListener('click',()=>{showDormantTrace=false;render();});
      legend.append(collapseBtn);
    }
    if(dismissedCount>0){
      const restoreBtn=node('button','legend-restore-btn',w(`已隐藏 ${dismissedCount} 个模型 (恢复)`,`${dismissedCount} hidden (restore)`));
      restoreBtn.type='button';
      restoreBtn.addEventListener('click',()=>{
        for(const m of visibleModels){userDismissedModels.delete(m.baseKey);disabledModels.delete(m.baseKey);}
        saveDismissed();
        render();
      });
      legend.append(restoreBtn);
    }
  }
  function renderDayChart(anchor){
    $('chart-wrap').hidden=false;$('month-grid').hidden=true;
    $('main-chart').dataset.scope='day';
    const dayData=(value.days||[]).find(d=>d.date===anchor);
    const hoursMap=dayData?.hours||{};
    const activeHours=Object.keys(hoursMap).map(Number).filter(h=>hoursMap[h]?.total>0);
    text('section-title',w('单日时段活跃','Daily Hourly Activity'));
    if(activeHours.length>0){
      const peakH=activeHours.reduce((maxH,h)=>(hoursMap[h]?.total||0)>(hoursMap[maxH]?.total||0)?h:maxH,activeHours[0]);
      const peakTotal=hoursMap[peakH]?.total||0;
      const peakStr=`${String(peakH).padStart(2,'0')}:00 – ${String(peakH+1).padStart(2,'0')}:00 (${compact(peakTotal)} Token)`;
      text('section-summary',w(`峰值时段 ${peakStr} · 活跃 ${activeHours.length} 小时`,`Peak ${peakStr} · ${activeHours.length} active hours`));
    }else{
      text('section-summary',value.hoursFrom&&anchor<value.hoursFrom
        ?w(`小时明细仅保留 ${value.hoursFrom} 之后`,`Hourly detail since ${value.hoursFrom}`)
        :w('该日暂无用量记录','No usage recorded on this day'));
    }

    let startH=9,endH=18;
    if(activeHours.length>0){startH=Math.min(9,...activeHours);endH=Math.max(18,...activeHours);}
    if(anchor===value.today){endH=Math.max(endH,hourKey(Date.now(),value.timeZone));}
    startH=Math.max(0,Math.min(23,startH));endH=Math.max(startH,Math.min(23,endH));

    const hourBuckets=[];
    for(let h=startH;h<=endH;h++){
      const hData=hoursMap[h]||{total:0,requests:0,uncached:0,cacheRead:0,output:0,models:{}};
      const u=disabledComponents.has('uncached')?0:(hData.uncached||0);
      const c=disabledComponents.has('cacheRead')?0:(hData.cacheRead||0);
      const o=disabledComponents.has('output')?0:(hData.output||0);
      hourBuckets.push({hour:h,...hData,activeTotal:u+c+o,u,c,o});
    }
    const maxHour=Math.max(1,...hourBuckets.map(b=>b.activeTotal));
    const {ceiling,intervals,step}=getAxisScale(maxHour);

    $('axis').replaceChildren();$('plot').replaceChildren();
    for(let i=0;i<=intervals;i++){
      const val=Math.round(step*i),label=node('span','',compact(val));
      label.style.bottom=(19+(CHART_HEIGHT-19)*i/intervals)+'px';$('axis').append(label);
      const line=node('i','grid-line');line.style.bottom=(19+(CHART_HEIGHT-19)*i/intervals)+'px';$('plot').append(line);
    }

    for(const [i,b]of hourBuckets.entries()){
      const button=node('button','bar-column');button.type='button';
      const stack=node('div','stack');
      if(b.activeTotal>0){
        for(const [val,col]of [[b.u,'var(--pulse-accent)'],[b.c,'#2d8a68'],[b.o,'#cf7429']]){
          if(val<=0)continue;
          const bar=node('i','bar-segment');
          bar.style.height=Math.max(2,val/ceiling*PLOT_HEIGHT)+'px';
          bar.style.setProperty('--model-color',col);
          stack.append(bar);
        }
      }else{
        stack.append(node('i','empty-bar'));
      }
      button.append(stack);
      if(hourBuckets.length<=14||i%2===0||i===hourBuckets.length-1){
        button.append(node('span','x-label',`${String(b.hour).padStart(2,'0')}:00`));
      }
      button.addEventListener('pointerenter',()=>{
        const tip=$('tip');
        tip.replaceChildren(
          node('div','tip-title',`${String(b.hour).padStart(2,'0')}:00 – ${String(b.hour+1).padStart(2,'0')}:00`),
          node('strong','',full(b.activeTotal)+' Token'),
          node('div','muted',w(`${b.requests} 次请求`,`${b.requests} requests`))
        );
        if(b.total>0){
          tip.append(node('div','tip-sub',w(`未缓存 ${compact(b.u)} · 缓存 ${compact(b.c)} · 输出 ${compact(b.o)}`,`Uncached ${compact(b.u)} · Cache ${compact(b.c)} · Output ${compact(b.o)}`)));
          const mergedHourModels=new Map();
          for(const [rawM,mr]of Object.entries(b.models||{})){
            const id=parseModelIdentity(rawM);
            const prev=mergedHourModels.get(id.baseKey)||{baseName:id.baseName,total:0};
            prev.total+=(mr.total||0);
            mergedHourModels.set(id.baseKey,prev);
          }
          for(const [bk,info]of [...mergedHourModels.entries()].sort((x,y)=>y[1].total-x[1].total)){
            const mRow=node('div','tip-model'),mLbl=node('span',''),mDot=node('i','dot');
            mDot.style.setProperty('--model-color',color(bk));
            mLbl.append(mDot,document.createTextNode(info.baseName));
            mRow.append(mLbl,node('span','',compact(info.total)));
            tip.append(mRow);
          }
        }
        tip.hidden=false;
        const rect=button.getBoundingClientRect(),bounds=dialog.getBoundingClientRect(),r=tip.getBoundingClientRect();
        tip.style.left=Math.min(bounds.right-r.width-12,Math.max(bounds.left+12,rect.left+rect.width/2-r.width/2))+'px';
        tip.style.top=Math.max(bounds.top+12,rect.top-r.height-10)+'px';
      });
      button.addEventListener('pointerleave',()=>{$('tip').hidden=true;});
      $('plot').append(button);
    }
    if(!hourBuckets.some(b=>b.activeTotal>0)){
      $('plot').append(node('div','chart-empty',w('所选日期暂无用量记录','No usage recorded on this day')));
    }
  }
  function renderWeekMonthChart(buckets,visibleModels){
    $('chart-wrap').hidden=false;$('month-grid').hidden=true;
    $('main-chart').dataset.scope=scope;
    text('section-title',scope==='week'?w('本周每日用量','Daily Breakdown (This Week)'):w('本月每周用量','Weekly Breakdown (This Month)'));
    for(const b of buckets){
      b.activeTotal=Object.entries(b.models).reduce((sum,[m,r])=>disabledModels.has(m)?sum:sum+modelActiveTokens(r),0);
    }
    const sumTokens=buckets.reduce((s,b)=>s+(b.activeTotal||0),0);
    const sumReqs=buckets.reduce((s,b)=>s+(b.requests||0),0);
    text('section-summary',w(`${compact(sumTokens)} Token · ${full(sumReqs)} 次请求`,`${compact(sumTokens)} tokens · ${full(sumReqs)} reqs`));
    const max=Math.max(1,...buckets.map(b=>b.activeTotal));
    const {ceiling,intervals,step}=getAxisScale(max);

    $('axis').replaceChildren();$('plot').replaceChildren();
    for(let i=0;i<=intervals;i++){
      const val=Math.round(step*i),label=node('span','',compact(val));
      label.style.bottom=(19+(CHART_HEIGHT-19)*i/intervals)+'px';$('axis').append(label);
      const line=node('i','grid-line');line.style.bottom=(19+(CHART_HEIGHT-19)*i/intervals)+'px';$('plot').append(line);
    }

    const dayNamesZh=['周日','周一','周二','周三','周四','周五','周六'];
    const dayNamesEn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    for(const bucket of buckets){
      const button=node('button','bar-column');button.type='button';
      const stack=node('div','stack');
      const isFocused=focusedBucket&&focusedBucket.from===bucket.from&&focusedBucket.to===bucket.to;
      if(isFocused)button.classList.add('focused-bar');

      const segments=visibleModels.filter(v=>!disabledModels.has(v.baseKey)&&modelActiveTokens(bucket.models[v.baseKey]||{})>0);
      for(const [j,v]of segments.entries()){
        const r=bucket.models[v.baseKey];
        const activeTokens=modelActiveTokens(r);
        const bar=node('i','bar-segment');
        let height=activeTokens/ceiling*PLOT_HEIGHT;
        if(activeTokens>0&&height<2)height=2;
        bar.dataset.model=v.baseKey;bar.setAttribute('aria-hidden','true');
        bar.style.setProperty('--model-color',color(v.baseKey));bar.style.height=height+'px';
        if(j&&height>=3)bar.style.boxShadow='inset 0 -1px 0 color-mix(in srgb,var(--pulse-background) 48%,transparent)';
        stack.append(bar);
      }
      if(!bucket.activeTotal)stack.append(node('i','empty-bar'));
      button.append(stack);

      let xText='';
      if(scope==='week'){
        const d=new Date(bucket.from+'T00:00:00Z');
        const wn=zh()?dayNamesZh[d.getUTCDay()]:dayNamesEn[d.getUTCDay()];
        xText=`${wn} ${bucket.from.slice(5).replace('-','/')}`;
      }else{
        xText=`${bucket.shortLabel} (${bucket.dateRange})`;
      }
      button.append(node('span','x-label',xText));
      bindBucket(button,bucket);
      button.addEventListener('click',()=>{
        if(isFocused){focusedBucket=null;}
        else{
          const lbl=bucket.label||(bucket.from===bucket.to?bucket.from:bucket.from+' – '+bucket.to);
          focusedBucket={from:bucket.from,to:bucket.to,label:lbl,models:bucket.models};
        }
        render();
      });
      $('plot').append(button);
    }
    if(!buckets.some(b=>b.activeTotal)){
      $('plot').append(node('div','chart-empty',w('所选时段暂无用量记录','No usage recorded in this period')));
    }
  }
  function renderMonthGrid(visibleModels){
    $('chart-wrap').hidden=true;
    const grid=$('month-grid');
    grid.hidden=false;
    grid.replaceChildren();
    text('section-title',w(`${allYear} 年月度分布`,`Monthly Breakdown (${allYear})`));
    const yearStart=`${allYear}-01-01`,yearEnd=`${allYear}-12-31`;
    const yearTotals=totals(yearStart,yearEnd,true);
    const yearActive=Object.values(yearTotals.models).reduce((s,r)=>s+modelActiveTokens(r),0);
    const yearCost=rangeCost(yearTotals.models,true);
    text('section-summary',w(`${compact(yearActive)} Token · ${full(yearTotals.requests)} 次请求${yearCost?' · '+formatCost(yearCost):''}`,`${compact(yearActive)} tokens · ${full(yearTotals.requests)} reqs${yearCost?' · '+formatCost(yearCost):''}`));

    const monthsData=[];
    for(let m=0;m<12;m++){
      const mStr=`${allYear}-${String(m+1).padStart(2,'0')}`;
      const mStart=`${mStr}-01`,mEnd=add(month(mStart,1),-1);
      const t=totals(mStart,mEnd,true);
      t.label=mStr;
      t.activeTotal=Object.entries(t.models).reduce((s,[k,r])=>disabledModels.has(k)?s:s+modelActiveTokens(r),0);
      monthsData.push({mIdx:m,mStr,mStart,mEnd,bucket:t});
    }
    const maxMonth=Math.max(1,...monthsData.map(x=>x.bucket.activeTotal));
    const monthNamesEn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const currentMonthStr=value.today?.slice(0,7);

    for(const item of monthsData){
      const {mIdx,mStr,mStart,mEnd,bucket}=item;
      const isEmpty=bucket.activeTotal===0&&bucket.requests===0;
      const isFocused=focusedBucket&&focusedBucket.from===mStart&&focusedBucket.to===mEnd;
      const card=node('button','month-card'+(isEmpty?' is-empty':'')+(isFocused?' focused-month':''));
      card.type='button';

      const top=node('div','month-card-top');
      const nameWrap=node('span','month-card-name',zh()?`${mIdx+1}月`:monthNamesEn[mIdx]);
      if(mStr===currentMonthStr)nameWrap.append(node('span','month-card-tag',w('本月','Current')));
      const valSpan=node('span','month-card-val',isEmpty?'—':compact(bucket.activeTotal));
      top.append(nameWrap,valSpan);

      const track=node('div','month-bar-track');
      if(!isEmpty&&bucket.activeTotal>0){
        const fill=node('div','month-bar-fill');
        fill.style.width=Math.max(4,bucket.activeTotal/maxMonth*100)+'%';
        const segs=visibleModels.filter(v=>!disabledModels.has(v.baseKey)&&modelActiveTokens(bucket.models[v.baseKey]||{})>0);
        for(const v of segs){
          const seg=node('i','month-bar-seg');
          const mTok=modelActiveTokens(bucket.models[v.baseKey]);
          seg.style.width=(mTok/bucket.activeTotal*100)+'%';
          seg.style.setProperty('--model-color',color(v.baseKey));
          fill.append(seg);
        }
        track.append(fill);
      }

      const mCost=isEmpty?null:rangeCost(bucket.models,true);
      const subText=isEmpty?w('暂无记录','No usage'):w(`${full(bucket.requests)}次${mCost?' · '+formatCost(mCost):''}`,`${full(bucket.requests)} reqs${mCost?' · '+formatCost(mCost):''}`);
      card.append(top,track,node('div','month-card-sub',subText));

      if(!isEmpty){
        bindBucket(card,bucket);
        card.addEventListener('click',()=>{
          if(isFocused)focusedBucket=null;
          else focusedBucket={from:mStart,to:mEnd,label:mStr,models:bucket.models};
          render();
        });
      }else{
        card.disabled=true;
      }
      grid.append(card);
    }
  }
  function renderTable(tableSource){
    const columns=[
      {key:'model',label:w('模型','Model')},
      {key:'total',label:w('总 Token','Total tokens')},
      {key:'comp',label:w('未缓存 / 缓存读 / 输出','Uncached / Cache / Output')},
      {key:'requests',label:w('请求','Reqs')},
      {key:'cost',label:w('成本','Cost')}
    ];
    $('table-head').replaceChildren(...columns.map(col=>{
      const th=node('th',col.key==='comp'?'':'sortable');
      th.append(node('span','',col.label));
      if(col.key!=='comp'){
        if(sortKey===col.key)th.append(node('span','sort-arrow',sortOrder==='asc'?'▲':'▼'));
        th.addEventListener('click',()=>{
          if(sortKey===col.key)sortOrder=sortOrder==='asc'?'desc':'asc';
          else{sortKey=col.key;sortOrder=col.key==='model'?'asc':'desc';}
          render();
        });
      }
      return th;
    }));

    $('table-body').replaceChildren();
    const rowsData=[];
    for(const [baseKey,r]of Object.entries(tableSource||{})){
      if(disabledModels.has(baseKey)||userDismissedModels.has(baseKey))continue;
      const activeTokens=modelActiveTokens(r);
      if(focusedBucket&&activeTokens===0)continue;
      const c=costOf(baseKey,r,true);
      rowsData.push({baseKey,baseName:r.baseName||modelName(baseKey),r,activeTokens,costUSD:c?c.usd:0,costObj:c});
    }
    const grandActive=rowsData.reduce((s,item)=>s+item.activeTokens,0);

    rowsData.sort((a,b)=>{
      let cmp=0;
      if(sortKey==='model')cmp=a.baseName.localeCompare(b.baseName);
      else if(sortKey==='total')cmp=a.activeTokens-b.activeTokens;
      else if(sortKey==='requests')cmp=(a.r.requests||0)-(b.r.requests||0);
      else if(sortKey==='cost')cmp=a.costUSD-b.costUSD;
      return sortOrder==='asc'?cmp:-cmp;
    });

    if(!rowsData.length){
      const emptyTr=node('tr',''),emptyTd=node('td','table-empty',w('所选时段暂无模型记录','No model usage in this period'));
      emptyTd.colSpan=5;emptyTr.append(emptyTd);$('table-body').append(emptyTr);
      return;
    }

    let visibleRows=rowsData,foldedRows=[];
    if(scope==='all'&&!focusedBucket&&rowsData.length>5){
      const topKeys=new Set([...rowsData].sort((a,b)=>b.activeTokens-a.activeTokens).slice(0,5).map(x=>x.baseKey));
      const primary=[],archived=[];
      for(const item of rowsData){
        if(topKeys.has(item.baseKey)||isModelRecent(item.baseKey))primary.push(item);
        else archived.push(item);
      }
      if(!showAllHistoryModels&&archived.length>0){
        visibleRows=primary;
        foldedRows=archived;
      }else if(showAllHistoryModels&&archived.length>0){
        foldedRows=archived;
      }
    }

    const makeTriCell=r=>{
      const td=node('td','comp-tri');
      const parts=[
        ['uncached',r.uncached||0],
        ['cacheRead',r.cacheRead||0],
        ['output',r.output||0]
      ];
      parts.forEach(([k,val],idx)=>{
        if(idx>0)td.append(document.createTextNode(' / '));
        if(disabledComponents.has(k)){
          td.append(node('s','excluded-val',compact(val)));
        }else{
          td.append(document.createTextNode(compact(val)));
        }
      });
      td.title=w(`未缓存: ${full(r.uncached||0)} · 缓存读取: ${full(r.cacheRead||0)} · 缓存写入: ${full(r.cacheWrite||0)} · 输出: ${full(r.output||0)}`,
        `Uncached: ${full(r.uncached||0)} · Cache read: ${full(r.cacheRead||0)} · Cache write: ${full(r.cacheWrite||0)} · Output: ${full(r.output||0)}`);
      return td;
    };

    const anyMultiTier=visibleRows.some(item=>Object.entries(item.r.tiers||{}).filter(([,tr])=>modelActiveTokens(tr)>0||(tr.requests||0)>0).length>=2);
    for(const item of visibleRows){
      const {baseKey,baseName,r,activeTokens,costObj}=item;
      const tierEntries=Object.entries(r.tiers||{}).filter(([,tr])=>modelActiveTokens(tr)>0||(tr.requests||0)>0).sort((a,b)=>modelActiveTokens(b[1])-modelActiveTokens(a[1]));
      const hasMultiTiers=tierEntries.length>=2;
      const isExpanded=hasMultiTiers&&expandedModels.has(baseKey);
      const shareStr=grandActive>0?(activeTokens/grandActive*100).toFixed(1)+'%':'0%';

      const row=node('tr','');
      const label=node('td','');
      const wrap=node('div','model-cell');
      if(hasMultiTiers){
        const tBtn=node('button','tier-toggle',isExpanded?'▾':'▸');
        tBtn.type='button';
        tBtn.setAttribute('aria-expanded',String(isExpanded));
        tBtn.addEventListener('click',()=>{
          if(expandedModels.has(baseKey))expandedModels.delete(baseKey);
          else expandedModels.add(baseKey);
          render();
        });
        wrap.append(tBtn);
      }else if(anyMultiTier){
        const spacer=node('span','tier-spacer');
        spacer.setAttribute('aria-hidden','true');
        wrap.append(spacer);
      }
      const dot=node('i','dot');dot.style.setProperty('--model-color',color(baseKey));
      wrap.append(dot,node('span','',baseName));
      if(hasMultiTiers)wrap.append(node('span','tier-badge',w(`${tierEntries.length} 档`,`${tierEntries.length} tiers`)));
      wrap.append(node('span','row-share',shareStr));
      label.append(wrap);

      const tdTotal=node('td','',compact(activeTokens));tdTotal.title=full(activeTokens)+' Token';
      const tdTri=makeTriCell(r);
      const tdReqs=node('td','',full(r.requests||0));
      const tdCost=node('td','',formatCost(costObj));
      row.append(label,tdTotal,tdTri,tdReqs,tdCost);
      $('table-body').append(row);

      if(isExpanded){
        for(const [tierKey,tr]of tierEntries){
          const sub=node('tr','tier-subrow');
          const subTok=modelActiveTokens(tr);
          const subShare=activeTokens>0?Math.round(subTok/activeTokens*100)+'%':'0%';
          const subCost=costOf(baseKey,tr,true);
          const subLabel=node('td','');
          const subWrap=node('span','tier-sub-label');
          subWrap.textContent=`↳ ${tierKey==='Standard'?w('标准','Standard'):tierKey}`;
          subWrap.append(node('span','row-share',subShare));
          subLabel.append(subWrap);
          const subTdTok=node('td','',compact(subTok));subTdTok.title=full(subTok)+' Token';
          sub.append(subLabel,subTdTok,makeTriCell(tr),node('td','',full(tr.requests||0)),node('td','',formatCost(subCost)));
          $('table-body').append(sub);
        }
      }
    }

    if(foldedRows.length>0){
      const foldTok=foldedRows.reduce((s,x)=>s+x.activeTokens,0);
      const foldReqs=foldedRows.reduce((s,x)=>s+(x.r.requests||0),0);
      const foldUsd=foldedRows.reduce((s,x)=>s+x.costUSD,0);
      const rate=Number(value?.pricing?.exchangeRate)||6.705;
      const foldCostStr=foldedRows.some(x=>x.costObj)?formatCost({usd:foldUsd,amount:zh()?foldUsd*rate:foldUsd,symbol:zh()?'¥':'$'}):'—';
      const foldPct=grandActive>0?(foldTok/grandActive*100).toFixed(1)+'%':'0%';

      const foldTr=node('tr','history-fold-row');
      const tdLeft=node('td','');
      tdLeft.colSpan=showAllHistoryModels?4:1;
      if(!showAllHistoryModels){
        tdLeft.textContent=w(`其他历史模型 (${foldedRows.length} 个) · ${foldPct}`,`Other historical models (${foldedRows.length}) · ${foldPct}`);
        const tdTok=node('td','',compact(foldTok));
        const tdBlank=node('td','muted','—');
        const tdReqs=node('td','',full(foldReqs));
        const tdAction=node('td','');
        const btn=node('button','history-fold-btn',w(`展开 (${foldCostStr}) ▾`,`Expand (${foldCostStr}) ▾`));
        btn.type='button';
        btn.addEventListener('click',()=>{showAllHistoryModels=true;render();});
        tdAction.append(btn);
        foldTr.append(tdLeft,tdTok,tdBlank,tdReqs,tdAction);
      }else{
        tdLeft.textContent=w(`已展开 ${foldedRows.length} 个历史模型`,`Showing ${foldedRows.length} historical models`);
        const tdAction=node('td','');
        const btn=node('button','history-fold-btn',w('收起历史 ▴','Collapse ▴'));
        btn.type='button';
        btn.addEventListener('click',()=>{showAllHistoryModels=false;render();});
        tdAction.append(btn);
        foldTr.append(tdLeft,tdAction);
      }
      $('table-body').append(foldTr);
    }
  }
  function renderScopeContent(){
    if(!value)return;
    syncPalette();$('tip').hidden=true;tipTarget=null;tipModel=null;highlightModel(null);

    const anchor=scope==='all'?(allYear?`${allYear}-01-01`:value.today):getAnchor(scope);
    let buckets=[],rangeStart,rangeEnd,rangeLbl='';
    if(scope==='day'){
      rangeStart=anchor;rangeEnd=anchor;
      const d=new Date(anchor+'T00:00:00Z');
      const dn=zh()?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      rangeLbl=anchor===value.today?w(`今天 · ${anchor.slice(5)}`,`Today · ${anchor.slice(5)}`):`${anchor} · ${dn[d.getUTCDay()]}`;
      $('next').disabled=anchor>=value.today;
    }else if(scope==='week'){
      const ws=week(anchor);
      for(let i=0;i<7;i++){const d=add(ws,i);buckets.push(totals(d,d,true));}
      rangeStart=buckets[0].from;rangeEnd=buckets.at(-1).to;
      rangeLbl=rangeStart.slice(5)+' – '+rangeEnd.slice(5);
      $('next').disabled=ws>=week(value.today);
    }else if(scope==='month'){
      buckets=getMonthWeekBuckets(anchor,true);
      rangeStart=buckets[0].from;rangeEnd=buckets.at(-1).to;
      rangeLbl=anchor.slice(0,7);
      $('next').disabled=anchor.slice(0,7)>=value.today.slice(0,7);
    }else{
      const curY=Number((value.today||'2026-01-01').slice(0,4));
      if(!allYear)allYear=curY;
      rangeStart='2000-01-01';rangeEnd='2099-12-31';
      rangeLbl=w(`${allYear} 年`,String(allYear));
      $('next').disabled=allYear>=curY;
    }
    text('range-label',rangeLbl);
    const jumpInput=$('date-jump-input');
    if(jumpInput){
      jumpInput.max=value.today||'';
      if(value.firstDate)jumpInput.min=value.firstDate;
      jumpInput.value=scope==='all'?`${allYear}-01-01`:anchor;
    }

    const rangeModelTotals=new Map();
    const activeSet=new Map();
    for(const day of value.days||[]){
      if(day.date>=rangeStart&&day.date<=rangeEnd){
        for(const [rawM,r]of Object.entries(day.models||{})){
          const id=parseModelIdentity(rawM);
          if((r.total||0)>0||(r.requests||0)>0)activeSet.set(id.baseKey,id.baseName);
          rangeModelTotals.set(id.baseKey,(rangeModelTotals.get(id.baseKey)||0)+(r.total||0));
        }
      }
    }
    const visibleModels=[...activeSet.entries()].map(([baseKey,baseName])=>({baseKey,baseName}))
      .sort((a,b)=>(rangeModelTotals.get(b.baseKey)||0)-(rangeModelTotals.get(a.baseKey)||0));
    const totalRangeTokens=[...rangeModelTotals.values()].reduce((s,v)=>s+v,0);

    const focusedModelsObj=focusedBucket?(focusedBucket.models||totals(focusedBucket.from,focusedBucket.to,false).models):null;
    renderFiltersAndLegend(visibleModels,rangeModelTotals,totalRangeTokens,focusedModelsObj,true);

    if(scope==='day')renderDayChart(anchor);
    else if(scope==='week'||scope==='month')renderWeekMonthChart(buckets,visibleModels);
    else renderMonthGrid(visibleModels);

    const drilldownBanner=$('drilldown-banner');
    if(focusedBucket){
      const fm=focusedBucket.models||totals(focusedBucket.from,focusedBucket.to,true).models;
      const ft=Object.entries(fm).reduce((s,[m,r])=>disabledModels.has(m)?s:s+modelActiveTokens(r),0);
      const c=rangeCost(fm,true);
      text('drilldown-banner-text',w(`筛选：${focusedBucket.label} · ${compact(ft)} Token · 预估成本 ${c?formatCost(c):'—'}`,`Filtered: ${focusedBucket.label} · ${compact(ft)} tokens · Est. cost ${c?formatCost(c):'—'}`));
      text('clear-drilldown',w('清除筛选','Clear filter'));
      drilldownBanner.hidden=false;
    }else{
      drilldownBanner.hidden=true;
    }
    $('clear-drilldown').onclick=()=>{focusedBucket=null;render();};

    const tableSource=focusedBucket?(focusedBucket.models||totals(focusedBucket.from,focusedBucket.to,true).models):totals(rangeStart,rangeEnd,true).models;
    renderTable(tableSource);
  }
  function render(){
    renderGuide();
    renderUpdateBanner();
    if(!value){
      $('tip').hidden=true;$('usage-main').hidden=true;$('cumulative-bar').hidden=true;$('usage-waiting').hidden=false;
      text('usage-waiting',w('正在重新连接统计…','Reconnecting usage…'));text('subtitle',w('正在重新连接本机统计','Reconnecting local usage'));text('coverage','');text('timezone','');$('alert').hidden=true;$('note').hidden=true;
      if(!$('totals').children.length){for(let i=0;i<4;i++){const m=node('div','metric');m.append(node('label','',' '),node('div','value','—'),node('div','metric-sub',' '));$('totals').append(m);}}
      else{for(const metric of $('totals').children){metric.title='';metric.querySelector('.value')?.replaceChildren(node('span','','—'));}}
      return;
    }
    if(value.summaryStale===true&&value.todayTokens===null){
      $('tip').hidden=true;$('usage-main').hidden=true;$('cumulative-bar').hidden=true;$('usage-waiting').hidden=false;
      text('usage-waiting',w('正在重建统计…','Rebuilding usage…'));text('subtitle',w('正在重建本机统计','Rebuilding local usage'));text('coverage','');text('timezone','');$('alert').hidden=true;$('note').hidden=true;
      return;
    }
    $('usage-waiting').hidden=true;$('usage-main').hidden=false;
    syncPalette();
    text('title',w('用量统计','Token usage'));text('subtitle',w(`本机 ${hostLabel} · 统一计量`,`Local ${hostLabel} · unified usage`));
    for(const [id,label]of [['refresh',w('刷新用量','Refresh usage')],['close',w('关闭','Close')],['date-jump',w('跳转到指定日期','Jump to date')]]){
      $(id).setAttribute('aria-label',label);$(id).title=label;
    }
    for(const b of view.querySelectorAll('#scope-controls [data-scope]')){
      const s=b.dataset.scope;
      b.textContent=({day:w('今日','Today'),week:w('本周','Week'),month:w('本月','Month'),all:w('累计','All-time')})[s];
      b.setAttribute('aria-selected',String(s===scope));
      b.setAttribute('aria-pressed',String(s===scope));
    }
    renderTotals();
    renderCumulativeBar();
    renderScopeContent();
    text('coverage',w(`已记录 ${full(value.requests)} 次请求${value.firstDate?' · 始于 '+value.firstDate:''}`,`${full(value.requests)} requests recorded${value.firstDate?' · since '+value.firstDate:''}`));
    text('timezone',value.timeZone+' · '+(value.syncing||value.retryingConversations>0?w('正在同步历史…','Syncing history…'):w('本地统计','Local usage')));
    const alerts=[];
    if(value.unreadableFiles)alerts.push(w(`${value.unreadableFiles} 个账本文件无法读取，可重启插件重试`,`${value.unreadableFiles} ledger files could not be read; restart the plugin to retry`));
    const confirmedMissing=value.confirmedMissingConversations??(value.syncing?0:value.missingConversations);
    if(confirmedMissing>0&&!value.syncing)alerts.push(w(`${confirmedMissing} 个历史对话暂不可读取，会自动重试`,`${confirmedMissing} conversations are temporarily unavailable and will retry`));
    if(value.partialRequests)alerts.push(w(`${value.partialRequests} 条历史记录字段不完整，用量可能不精确`,`${value.partialRequests} historical records were incomplete; usage may be incomplete`));
    if(value.persistenceError)alerts.push(w('用量暂时无法写入本地账本','Usage cannot be written to the local ledger'));
    $('alert').hidden=!alerts.length;text('alert',alerts.join(' · '));
    const reasonLabels={'disk-changed':w('文件写入变动','file changed during read'),'timeout':w('接口超时','request timeout'),'budget':w('超过统计预算','budget exceeded'),'not-readable':w('暂不可读','not yet readable'),'incomplete-data':w('数据分页异常','incomplete data'),'rpc-error':w('本地接口错误','local RPC error'),'ledger-io':w('账本读写异常','ledger I/O error'),'unknown':w('未知原因','unknown error')};
    const reasonEntries=value.failureReasons&&typeof value.failureReasons==='object'?Object.entries(value.failureReasons).filter(([,n])=>n>0):[];
    $('alert').title=alerts.length&&reasonEntries.length?reasonEntries.map(([k,n])=>`${reasonLabels[k]||k}: ${n}`).join(' · '):'';
    const notes=[];
    if(scope==='all'&&value.unknownRequests)notes.push(w(`${value.unknownRequests} 条请求时间未知，共 ${compact(value.unknownTokens)} Token`,`${value.unknownRequests} undated requests · ${compact(value.unknownTokens)} tokens`));
    $('note').hidden=!notes.length;text('note',notes.join(' · '));
  }
  for(const b of view.querySelectorAll('#scope-controls [data-scope]'))b.addEventListener('click',()=>{
    const nextScope=b.dataset.scope;
    focusedBucket=null;
    showAllHistoryModels=false;
    if(scope!==nextScope){
      scope=nextScope;
      if(scope==='all')allYear=Number((value?.today||'2026-01-01').slice(0,4));
      else if(!scopeAnchors[scope])scopeAnchors[scope]=value?.today||null;
    }
    render();
  });
  $('cumulative-open').addEventListener('click',()=>{
    focusedBucket=null;showAllHistoryModels=false;scope='all';
    allYear=Number((value?.today||'2026-01-01').slice(0,4));
    render();
  });
  for(const [id,step]of [['previous',-1],['next',1]])$(id).addEventListener('click',()=>{
    focusedBucket=null;
    if(scope==='all'){
      const curY=Number((value?.today||'2026-01-01').slice(0,4));
      allYear=Math.min(curY,(allYear||curY)+step);
    }else{
      const cur=getAnchor(scope);
      let nextDate;
      if(scope==='day')nextDate=add(cur,step);
      else if(scope==='week')nextDate=add(week(cur),step*7);
      else nextDate=month(cur,step);
      if(step>0&&value?.today&&nextDate>value.today)nextDate=value.today;
      scopeAnchors[scope]=nextDate;
    }
    render();
  });
  $('date-jump').addEventListener('click',()=>{try{$('date-jump-input').showPicker?.();}catch{}});
  $('date-jump-input').addEventListener('change',e=>{
    let picked=e.target.value;if(!picked)return;
    if(value?.today&&picked>value.today)picked=value.today;
    focusedBucket=null;
    if(scope==='all')scope='day';
    scopeAnchors[scope]=picked;
    allYear=Number(picked.slice(0,4));
    render();
  });
  $('refresh').addEventListener('click',async()=>{
    if(busy||disposed)return;busy=true;const button=$('refresh'),turn=600,started=performance.now();button.disabled=true;button.setAttribute('aria-busy','true');
    refreshMotion=button.querySelector('svg').animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:turn,iterations:Infinity});
    try{await onRefresh();}
    catch{if(!disposed){text('alert',w('暂时无法刷新，请稍后重试','Refresh unavailable. Try again shortly.'));$('alert').hidden=false;}}
    finally{
      if(!disposed){const elapsed=performance.now()-started,remaining=Math.max(turn,Math.ceil(elapsed/turn)*turn)-elapsed;
        await new Promise(resolve=>{finishRefresh=resolve;refreshDelay=setTimeout(resolve,Math.max(0,remaining));});}
      clearTimeout(refreshDelay);refreshDelay=null;finishRefresh=null;refreshMotion?.cancel();refreshMotion=null;busy=false;
      if(!disposed){button.disabled=false;button.setAttribute('aria-busy','false');}
    }
  });
  function close(){stopLive();dialog.close();$('tip').hidden=true;opener?.focus({preventScroll:true});}
  $('close').addEventListener('click',close);dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  const within=event=>event.composedPath().includes(dialog);
  function containFocus(event){if(!disposed&&dialog.open&&!within(event)){$('refresh').focus({preventScroll:true});}}
  function containKeys(event){
    if(disposed||!dialog.open)return;
    if(event.key!=='Tab')return;
    const controls=[...view.querySelectorAll('button,input,select,a[href],[tabindex]')].filter(n=>n.tabIndex>=0&&!n.disabled&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
    if(!controls.length)return;
    const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&view.activeElement===first){event.preventDefault();last.focus({preventScroll:true});}
    else if(!event.shiftKey&&view.activeElement===last){event.preventDefault();first.focus({preventScroll:true});}
  }
  function containScroll(event){if(!disposed&&dialog.open&&!within(event))event.preventDefault();}
  function containPointer(event){
    if(disposed||!dialog.open)return;
    const r=dialog.getBoundingClientRect();
    const backdropHit=event.composedPath()[0]===dialog;
    if(!within(event)||backdropHit&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)){
      event.preventDefault();event.stopImmediatePropagation();if(event.type==='click')close();
    }
  }
  document.addEventListener('focusin',containFocus,true);
  document.addEventListener('keydown',containKeys,true);
  document.addEventListener('wheel',containScroll,{capture:true,passive:false});
  document.addEventListener('touchmove',containScroll,{capture:true,passive:false});
  for(const type of ['pointerdown','mousedown','click'])document.addEventListener(type,containPointer,true);
  const contentKey=data=>JSON.stringify([{...data,updatedAt:undefined},language.language,themeSignature()]);
  const themeObserver=new MutationObserver(()=>{if(!disposed&&value&&dialog.open){const key=contentKey(value);if(key!==lastKey){lastKey=key;render();}}});
  if(root.host)themeObserver.observe(root.host,{attributes:true,attributeFilter:['data-pulse-theme','style']});
  const api={open(data,trigger){if(!data||disposed)return;scope='day';accountKey=data.accountKey;value=data;opener=trigger;scopeAnchors.day=data.today;scopeAnchors.week=data.today;scopeAnchors.month=data.today;allYear=Number((data.today||'2026-01-01').slice(0,4));focusedBucket=null;showAllHistoryModels=false;for(const m of userDismissedModels)disabledModels.add(parseModelIdentity(m).baseKey);lastKey=contentKey(data);render();if(!dialog.open)dialog.showModal();startLive();},
    update(data){if(disposed)return;if(!data){if(!value)return;value=null;lastKey='';if(dialog.open)render();return;}const prevToday=value?.today;if(accountKey&&accountKey!==data.accountKey){disabledModels.clear();expandedModels.clear();for(const m of userDismissedModels)disabledModels.add(parseModelIdentity(m).baseKey);focusedBucket=null;showAllHistoryModels=false;scopeAnchors.day=data.today;scopeAnchors.week=data.today;scopeAnchors.month=data.today;allYear=Number((data.today||'2026-01-01').slice(0,4));}else if(prevToday&&prevToday!==data.today){for(const s of ['day','week','month'])if(!scopeAnchors[s]||scopeAnchors[s]>=prevToday)scopeAnchors[s]=data.today;allYear=Number((data.today||'2026-01-01').slice(0,4));}accountKey=data.accountKey;value=data;if(!dialog.open)return;const key=contentKey(data);if(key===lastKey)return;lastKey=key;render();},
    restoreModal(){if(!disposed&&dialog.open&&dialog.isConnected&&!dialog.matches(':modal')){dialog.close();dialog.showModal();}},
    close,syncGuideDismissed(){if(!replayGuide)dismissGuide();},dispose(){disposed=true;stopLive();document.removeEventListener('focusin',containFocus,true);document.removeEventListener('keydown',containKeys,true);document.removeEventListener('wheel',containScroll,true);document.removeEventListener('touchmove',containScroll,true);for(const type of ['pointerdown','mousedown','click'])document.removeEventListener(type,containPointer,true);themeObserver.disconnect();clearTimeout(refreshDelay);finishRefresh?.();refreshMotion?.cancel();dialog.close();dialog.remove();backdrop.remove();},get isOpen(){return dialog.open;}};
  function applyUpdate(data){api.update(data);}
  let liveTimer=null,liveBusy=false;
  function startLive(){
    if(liveTimer||disposed)return;
    liveTimer=setInterval(async()=>{
      if(disposed||!dialog.open||document.hidden||liveBusy||busy)return;
      liveBusy=true;
      try{
        const result=await (typeof onPoll==='function'?onPoll():window.agPulseHost?.getMetrics?.({}));
        if(result?.usage&&!disposed)applyUpdate(result.usage);
      }
      catch{}
      finally{liveBusy=false;}
    },3000);
  }
  function stopLive(){clearInterval(liveTimer);liveTimer=null;liveBusy=false;}
  return api;
};
