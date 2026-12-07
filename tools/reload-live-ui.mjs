// Reload the injected widget in the running Antigravity renderer.
// No app restart: disposes the current controller and re-installs it from the
// repository sources over the existing DevTools binding.
// Pass --restart-sidecar to gracefully restart the sidecar process first.
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';

const repo=join(dirname(fileURLToPath(import.meta.url)),'..');
const source=process.argv.includes('--installed')?'installed':'repo';
const restartSidecar=process.argv.includes('--restart-sidecar');
const base=source==='installed'?join(homedir(),'.gemini/config/plugins/antigravity-pulse/compat'):join(repo,'compat');
const read=name=>readFile(join(base,name),'utf8');
const extract=s=>s.slice(s.indexOf('module.exports = ')+17).trim().replace(/;$/,'');

async function maybeRestartSidecar(){
  if(!restartSidecar)return null;
  const lockPath=join(homedir(),'.gemini/antigravity/sidecar_data/antigravity-pulse/panel/data/active-sidecar.json');
  const current=JSON.parse(await readFile(lockPath,'utf8'));
  const cmd=execFileSync('ps',['-p',String(current.pid),'-o','command='],{encoding:'utf8'}).trim();
  if(!cmd.endsWith('main.mjs'))throw Error('Refusing to signal non-sidecar process: '+cmd);
  process.kill(current.pid,'SIGTERM');
  const deadline=Date.now()+15000;
  while(Date.now()<deadline){
    await new Promise(r=>setTimeout(r,400));
    try{
      const next=JSON.parse(await readFile(lockPath,'utf8'));
      if(next.pid&&next.pid!==current.pid)return {oldPid:current.pid,newPid:next.pid};
    }catch{}
  }
  throw Error('Sidecar did not respawn within 15s');
}

async function selectWorkbenchPage(targets){
  const pages=targets.filter(t=>t.type==='page');
  const local=pages.find(t=>/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(t.url||''));
  if(local)return local;
  for(const candidate of pages){
    if(!candidate.webSocketDebuggerUrl)continue;
    try{
      const ws=new WebSocket(candidate.webSocketDebuggerUrl);
      await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
      ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:'Boolean(window.agPulseHost||document.getElementById("ag-pulse-status-bar"))',returnByValue:true}}));
      const reply=await new Promise(resolve=>{ws.onmessage=e=>resolve(JSON.parse(e.data));});
      ws.close();
      if(reply.result?.result?.value===true)return candidate;
    }catch{}
  }
  return null;
}

const sidecarRestart=await maybeRestartSidecar();
const portFile=join(homedir(),'Library/Application Support/Antigravity/DevToolsActivePort');
const arg=process.argv.find(a=>/^\d+$/.test(a));
const port=arg||readFileSync(portFile,'utf8').split('\n')[0].trim();
const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page=await selectWorkbenchPage(targets);
if(!page)throw Error('No Antigravity workbench page target on port '+port);

const [i18n,theme,update,usage,inline]=await Promise.all(['i18n.cjs','theme.cjs','update-ui.cjs','usage-ui.cjs','inline-widget.cjs'].map(read));
const payload=`(()=>{
  try{window.__agPulseDispose&&window.__agPulseDispose();}catch(e){}
  window.__agPulseI18nFactory=(${extract(i18n)});
  window.__agPulseThemeFactory=(${extract(theme)});
  window.__agPulseUpdateFactory=(${extract(update)});
  window.__agPulseUsageFactory=(${extract(usage)});
  (${extract(inline)})();
  return 'reloaded';
})()`;

const ws=new WebSocket(page.webSocketDebuggerUrl);
let id=0;const pending=new Map();
await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.id&&pending.has(message.id)){pending.get(message.id)(message);pending.delete(message.id);}};
const send=(method,params={})=>new Promise(resolve=>{const n=++id;pending.set(n,resolve);ws.send(JSON.stringify({id:n,method,params}));});
const evaluate=async expression=>{
  const reply=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.result?.exceptionDetails)throw Error(reply.result.exceptionDetails.exception?.description||reply.result.exceptionDetails.text);
  return reply.result?.result?.value;
};
const result=await evaluate(payload);
await new Promise(resolve=>setTimeout(resolve,1200));
const mounted=await evaluate(`!!document.getElementById('ag-pulse-status-bar')?.shadowRoot?.querySelector('#open-usage')`);
ws.close();
if(!mounted)throw Error('The widget did not remount; reopen Antigravity to recover');
console.log(JSON.stringify({source,port,sidecarRestart,result,mounted}));
