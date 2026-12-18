// Capture crisp 2x Retina screenshots of the Paradigm 4 usage dashboard via system Chrome CDP.
// Zero npm dependencies; uses illustrative synthetic fixtures only.
import {readFile,mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {usageViewPath,usageViewExpression} from '../compat/usage-view.mjs';

const repo=join(dirname(fileURLToPath(import.meta.url)),'..');
const outDir=join(repo,'docs/assets');
const files=['compat/i18n.cjs','compat/theme.cjs','compat/inline-widget.cjs'];
const sources=await Promise.all(files.map(f=>readFile(join(repo,f),'utf8')));
const usageSource=await readFile(usageViewPath(),'utf8');
const extract=s=>s.slice(s.indexOf('module.exports = ')+17).trim().replace(/;$/,'');
const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const today='2026-10-18'; // Sunday, end of week 2026-10-12..2026-10-18
const allModels=[
  'Gemini 3.8 Flash (High)',
  'Gemini 3.8 Flash (Medium)',
  'Gemini 3.8 Flash (Low)',
  'Claude Sonnet 5.5 (Thinking)',
  'Claude Sonnet 5.5',
  'Claude Opus 4.6 (Thinking)',
  'Gemini 3.5 Pro',
  'GPT-4o',
  'Claude Haiku 5.5',
];

const rec=(u,cr,o,reqs)=>({uncached:u,cacheRead:cr,cacheWrite:0,output:o,total:u+cr+o,requests:reqs});

const days=[];
for(let i=0;i<127;i++){
  const d=new Date('2026-06-14T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+i);
  const date=d.toISOString().slice(0,10);
  const wave=0.7+0.45*Math.sin(i*0.47)+((i%5)===0?0.35:0);
  const dayModels={};

  // Core recent & active models across the entire window
  dayModels['Gemini 3.8 Flash (High)']=rec(Math.round(42000*wave),Math.round(240000*wave),Math.round(38000*wave),4+(i%3));
  dayModels['Gemini 3.8 Flash (Medium)']=rec(Math.round(18000*wave),Math.round(98000*wave),Math.round(16000*wave),3);
  if(i%2===0||i>110)dayModels['Gemini 3.8 Flash (Low)']=rec(Math.round(7000*wave),Math.round(36000*wave),Math.round(6500*wave),2);
  dayModels['Claude Sonnet 5.5 (Thinking)']=rec(Math.round(28000*wave),Math.round(145000*wave),Math.round(26000*wave),3+(i%2));
  if(i%3!==0||i>115)dayModels['Claude Sonnet 5.5']=rec(Math.round(11000*wave),Math.round(52000*wave),Math.round(10500*wave),2);
  if(i%2===1||i>112)dayModels['Claude Opus 4.6 (Thinking)']=rec(Math.round(15000*wave),Math.round(78000*wave),Math.round(18000*wave),2);

  // Older / retired models only in June–August (folded in All-time view)
  if(date<'2026-08-25'){
    dayModels['Gemini 3.5 Pro']=rec(6500,28000,5200,1);
    if(i%2===0)dayModels['GPT-4o']=rec(5400,18000,4800,1);
    if(i%3===0)dayModels['Claude Haiku 5.5']=rec(4200,22000,3600,1);
  }
  days.push({date,models:dayModels});
}

// Realistic 24h profile for today (2026-10-18)
const hourWeights=[[9,0.22],[10,0.48],[11,0.66],[12,0.34],[13,0.52],[14,0.98],[15,0.84],[16,0.72],[17,0.58],[18,0.36]];
const hours={};
for(const [h,wt]of hourWeights){
  const u=Math.round(14500*wt),cr=Math.round(74000*wt),o=Math.round(13500*wt);
  hours[h]={
    uncached:u,cacheRead:cr,cacheWrite:0,output:o,total:u+cr+o,requests:Math.max(1,Math.round(4*wt)),
    models:{
      'Gemini 3.8 Flash (High)':{total:Math.round((u+cr+o)*0.48)},
      'Claude Sonnet 5.5 (Thinking)':{total:Math.round((u+cr+o)*0.32)},
      'Claude Opus 4.6 (Thinking)':{total:Math.round((u+cr+o)*0.20)},
    }
  };
}
days.at(-1).hours=hours;

const totalReqs=days.reduce((n,d)=>n+Object.values(d.models).reduce((s,r)=>s+r.requests,0),0);
const sumDays=ds=>ds.reduce((n,d)=>n+Object.values(d.models).reduce((s,r)=>s+r.total,0),0);
const fixture={
  accountKey:'readme-preview',
  today,
  timeZone:'Asia/Shanghai',
  models:allModels,
  days,
  todayTokens:sumDays(days.slice(-1)),
  weekTokens:sumDays(days.slice(-7)),
  monthTokens:sumDays(days.filter(d=>d.date.startsWith('2026-10'))),
  totalTokens:sumDays(days),
  requests:totalReqs,
  firstDate:days[0].date,
  syncing:false,
  unknownRequests:0,
  partialRequests:0,
  unreadableFiles:0,
  hoursFrom:'2026-06-14',
  pricing:{
    exchangeRate:7.1,
    exchangeRateUpdatedAt:'2026-10-18T00:00:00.000Z',
    lastSyncedAt:'2026-10-18T00:00:00.000Z',
    syncing:false,
    models:{
      'google/gemini-3.8-flash':{prompt:0.00000075,completion:0.00000375,cacheRead:0.000000075,cacheWrite:0.0000000417},
      'anthropic/claude-sonnet-5.5':{prompt:0.000002,completion:0.00001,cacheRead:0.0000001,cacheWrite:0.0000025},
      'anthropic/claude-opus-4.6':{prompt:0.000005,completion:0.000025,cacheRead:0.0000005,cacheWrite:0.00000625},
      'google/gemini-3.5-pro':{prompt:0.00000125,completion:0.000005,cacheRead:0.0000003125,cacheWrite:0.00000125},
      'openai/gpt-4o':{prompt:0.0000025,completion:0.00001,cacheRead:0.00000125,cacheWrite:0},
      'anthropic/claude-haiku-5.5':{prompt:0.0000001,completion:0.0000005,cacheRead:0.00000001,cacheWrite:0.000000125},
    }
  }
};

function makeHtml(lang){
  return `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#17181a;color:#ddd;font:13px -apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft YaHei',sans-serif;padding:40px}.rounded-composer{max-width:900px;margin:300px auto 0;background:#27282a;padding:12px;border-radius:18px}.editor{height:45px}.actions{display:flex;align-items:center;gap:5px}.left{display:flex;flex:1;min-width:0}.right{display:flex;gap:5px}button{background:transparent;border:0;color:inherit;height:28px}</style></head><body>
<div class="rounded-composer"><div class="editor" contenteditable="true" role="combobox" aria-label="Message input"></div><div class="actions"><div class="left"><button aria-label="Add context">＋</button><button data-testid="model-selector-trigger">Gemini 3.8 Flash</button></div><div class="right"><button aria-label="Record voice memo">♩</button><button aria-label="Send message">➜</button></div></div></div>
<script>
history.replaceState({},'', '/c/11111111-1111-1111-1111-111111111111');
window.testData=${JSON.stringify(fixture)};
window.testPrefs={language:'${lang}',languageGuideDismissed:true,usageGuideDismissed:true,revision:1};
window.agPulseHost={getMetrics:async()=>({connection:'live',usage:testData,preferences:testPrefs,groups:[],speed:null}),getPreferences:async()=>testPrefs,setPreferences:async x=>({...testPrefs,...x,revision:++testPrefs.revision})};
window.__agPulseI18nFactory=(${extract(sources[0])});
window.__agPulseThemeFactory=(${extract(sources[1])});
window.__agPulseUsageFactory=${usageViewExpression(usageSource)};
(${extract(sources[2])})();
</script></body></html>`;
}

const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  const lang=url.searchParams.get('lang')==='en'?'en':'zh-CN';
  res.setHeader('Content-Type','text/html;charset=utf-8');
  res.end(makeHtml(lang));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const baseUrl=`http://127.0.0.1:${server.address().port}`;
const profile=await mkdtemp(join(tmpdir(),'ag-readme-cdp-'));
await mkdir(outDir,{recursive:true});

const child=spawn(chrome,[
  '--headless=new','--window-size=1200,900','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--disable-extensions','--disable-background-networking','--mute-audio',
  `--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'
],{stdio:'ignore'});

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function devtools(){
  for(let i=0;i<100;i++){
    try{
      const [port]=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n');
      const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page=list.find(t=>t.type==='page');
      if(page)return page.webSocketDebuggerUrl;
    }catch{}
    await sleep(100);
  }
  throw Error('Chrome DevTools endpoint did not appear');
}

let ws,reqId=0;
const pending=new Map();
function send(method,params={}){
  const id=++reqId;
  return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
}
async function evaluate(expression){
  const reply=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});
  if(reply.error)throw Error(reply.error.message);
  if(reply.result.exceptionDetails)throw Error(reply.result.exceptionDetails.exception?.description||reply.result.exceptionDetails.text);
  return reply.result.result.value;
}
async function until(expression,label,timeout=8000){
  const end=Date.now()+timeout;
  while(Date.now()<end){if(await evaluate(expression))return;await sleep(100);}
  throw Error(`Timed out waiting for ${label}`);
}

const captured=[];
try{
  const wsUrl=await devtools();
  ws=new WebSocket(wsUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  ws.onmessage=event=>{
    const msg=JSON.parse(event.data);
    if(msg.id&&pending.has(msg.id)){pending.get(msg.id).resolve(msg);pending.delete(msg.id);}
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:2,mobile:false});

  for(const lang of ['zh-CN','en']){
    const suffix=lang==='zh-CN'?'-zh':'';
    await send('Page.navigate',{url:`${baseUrl}/?lang=${lang}`});
    await until(`document.readyState==='complete'&&!!document.getElementById('ag-pulse-status-bar')`,'status bar');
    await evaluate(`(()=>{const sr=document.getElementById('ag-pulse-status-bar').shadowRoot;sr.querySelector('[data-card=cache]').click();sr.querySelector('#open-usage').click();return true;})()`);
    await until(`(()=>{const d=document.getElementById('ag-pulse-status-bar').shadowRoot.getElementById('usage-dashboard');return !!d&&d.open;})()`,'usage dialog');
    await sleep(250);

    // Expand first multi-tier model row in Day view to demonstrate merged tiers + alignment
    await evaluate(`(()=>{const sr=document.getElementById('ag-pulse-status-bar').shadowRoot;const v=sr.getElementById('usage-dashboard').firstElementChild.shadowRoot;v.querySelector('.tier-toggle')?.click();return true;})()`);
    await sleep(150);

    const captureDialog=async filename=>{
      const rect=await evaluate(`(()=>{const r=document.getElementById('ag-pulse-status-bar').shadowRoot.getElementById('usage-dashboard').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})()`);
      assert.ok(rect.width>400&&rect.height>300,`invalid dialog rect for ${filename}`);
      const shot=await send('Page.captureScreenshot',{
        format:'png',
        clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height,scale:1},
        captureBeyondViewport:false
      });
      await writeFile(join(outDir,filename),Buffer.from(shot.result.data,'base64'));
      captured.push(filename);
    };

    await captureDialog(`usage-overview${suffix}.png`);

    // Collapse tier row and switch to Week view (7 bars)
    await evaluate(`(()=>{const sr=document.getElementById('ag-pulse-status-bar').shadowRoot;const v=sr.getElementById('usage-dashboard').firstElementChild.shadowRoot;v.querySelector('.tier-toggle')?.click();v.querySelector('#scope-controls [data-scope="week"]').click();return true;})()`);
    await sleep(200);
    await captureDialog(`usage-details${suffix}.png`);

    // Switch to All-time view (4x3 monthly cards + folded historical models)
    await evaluate(`(()=>{const sr=document.getElementById('ag-pulse-status-bar').shadowRoot;const v=sr.getElementById('usage-dashboard').firstElementChild.shadowRoot;v.querySelector('#scope-controls [data-scope="all"]').click();return true;})()`);
    await sleep(200);
    await captureDialog(`usage-all${suffix}.png`);
  }

  console.log(JSON.stringify({captured,outDir,scale:2}));
}finally{
  try{ws?.close();}catch{}
  child.kill('SIGKILL');
  await new Promise(resolve=>server.close(resolve));
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
