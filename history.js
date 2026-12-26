import {historySnapshot} from "./data/release-history.js";
const el=id=>document.getElementById(id);
const root=historySnapshot.source;
const api="https://api.github.com/repos/Universal-Gaming/UGN-Craft/commits?sha=main&per_page=100";
let entries=historySnapshot.versions.slice(),pending=historySnapshot.pending.slice(),commitCount=historySnapshot.commitCount,liveBusy=false;
let manualExpanded=false,checkedAt=0;
const state={query:"",series:"all",order:"newest"};
const dateFmt=new Intl.DateTimeFormat("en",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
const timeFmt=new Intl.DateTimeFormat("en",{hour:"numeric",minute:"2-digit"});
const date=v=>{try{return dateFmt.format(new Date(v))}catch{return "Date unavailable"}};
const commitUrl=sha=>root+"/commit/"+sha;
const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
function commitAnchor(sha,text){const a=make("a","text-link",text);a.href=commitUrl(sha);return a}
function numberParts(v){return v==="Prototype"?[-1]:v.split(".").map(n=>Number(n))}
function compare(a,b){const x=numberParts(a),y=numberParts(b);for(let i=0;i<Math.max(x.length,y.length);i++){const n=(x[i]??0)-(y[i]??0);if(n)return n}return 0}
function seriesOf(v){return v==="Prototype"?"Prototype":v.split(".")[0]+".x"}
const seriesDescriptions={"10.x":"Discord, chat & customization","9.x":"Survival progression & multiplayer","8.x":"Survival gameplay & interactive world","7.x":"Crafting, mining & world foundations","6.x":"Performance & terrain","5.x":"World generation & streaming","4.x":"Player movement, blocks & items","3.x":"Creative building & textures","2.x":"Mobile controls","Prototype":"The beginning"};
function friendlyTitle(message,v){let t=message.replace(/^(?:publish|release|label|announce)\s+/i,"").replace(new RegExp("^Preview\\s+"+v.replace(/\./g,"\\.")+"(?:\\s*[:—–-]\\s*|\\s+)","i"),"").replace(/\s+(?:version\s+)?label$/i,"").trim();if(!t||t===message||/^preview\s/i.test(t))t="Development preview "+v;return t.charAt(0).toUpperCase()+t.slice(1)}
function releaseLabel(message){let m=message.match(/^(?:(?:publish|release|label|announce)\s+|(?:update|set|bump|correct)\b.{0,60}?\s+)Preview\s+v?(\d+\.\d+(?:\.\d+)?)(?:\b|$)/i);if(!m)m=message.match(/^Preview\s+v?(\d+\.\d+(?:\.\d+)?)\s*[:—–-]/i);return m?.[1]||null}
function normalize(item){return {sha:item.sha,message:String(item.commit?.message||"").split("\n")[0],date:item.commit?.author?.date||item.commit?.committer?.date||new Date().toISOString()}}
function mergeNew(list){
  let next=historySnapshot.versions.slice(),buffer=historySnapshot.pending.slice();
  for(const x of list.slice().reverse()){
    const v=releaseLabel(x.message),last=next.at(-1);
    if(v&&compare(v,last.version)>0){
      next.push({version:v,title:friendlyTitle(x.message,v),sha:x.sha,date:x.date,message:x.message,changes:buffer.slice(),live:true});buffer=[];
    }else buffer.push(x);
  }
  entries=next;pending=buffer;commitCount=historySnapshot.commitCount+list.length;
}
function filterEntries(){const q=state.query.trim().toLowerCase();return entries.filter(v=>(state.series==="all"||seriesOf(v.version)===state.series)&&(!q||["Preview "+v.version,v.title,v.message,...v.changes.map(c=>c.message)].join(" ").toLowerCase().includes(q)))}
function makeEntry(v,latest){
  const d=make("details","version-entry"+(v.version===latest.version?" is-latest":""));const sum=make("summary","version-summary");
  const badge=make("span","version-badge",v.version==="Prototype"?"Prototype":"Preview "+v.version);
  const copy=make("span","version-copy");copy.append(make("strong","",v.title),make("span","version-date",date(v.date)+" · "+(v.changes.length+1)+" source commit"+(v.changes.length===0?"":"s")));
  const right=make("span","version-right");if(v.version===latest.version)right.append(make("span","latest-tag","Latest"));right.append(make("span","version-chevron","+"));sum.append(badge,copy,right);d.append(sum);
  const body=make("div","version-body");const list=make("ul","version-changes");
  for(const c of v.changes){const li=make("li");li.append(make("span","",c.message),commitAnchor(c.sha,c.sha.slice(0,7)+" ↗"));list.append(li)}
  const marker=make("li","version-marker");marker.append(make("span","",v.message),commitAnchor(v.sha,v.sha.slice(0,7)+" ↗"));list.append(marker);
  body.append(list,commitAnchor(v.sha,"View source snapshot ↗"));d.append(body);return d
}
function updateSeries(){let selected=state.series,select=el("history-series");select.replaceChildren(new Option("All versions","all"));let groups=[...new Set(entries.map(v=>seriesOf(v.version)))].reverse();for(const g of groups)select.add(new Option(g==="Prototype"?"Original prototype":g,g));select.value=groups.includes(selected)?selected:"all";state.series=select.value}
function render(){
  const latest=entries.at(-1);el("history-latest-version").textContent=latest.version;el("history-latest-title").textContent=latest.title;
  el("history-latest-desc").textContent=latest.version==="10.3"?"We're integrating Discord sign-in, the embedded SDK and our hosted backend.":("The latest numbered build milestone recorded in the UGN Craft source.");
  let latestList=el("history-latest-changes");latestList.replaceChildren();let additions=latest.changes.filter(c=>!/^Test\b|^Document\b/i.test(c.message)).slice(-5);if(!additions.length)additions=[{message:latest.message}];for(const c of additions)latestList.append(make("li","",c.message));
  el("history-latest-link").href=commitUrl(latest.sha);
  el("history-activity-desc").textContent=pending.length?("Changes since Preview "+latest.version+" (source commits, not separate releases)."):"The latest preview is the newest recorded source milestone.";
  const recent=el("history-activity");recent.replaceChildren();for(const c of pending.slice(-5).reverse()){const li=make("li");li.append(commitAnchor(c.sha,c.message));recent.append(li)}if(!pending.length){const li=make("li");li.append(commitAnchor(latest.sha,latest.message));recent.append(li)}
  el("history-total").textContent=entries.length.toLocaleString();el("history-commits").textContent=commitCount.toLocaleString();
  const hero=el("hero-preview");if(hero)hero.textContent=latest.version==="10.3"?"DEVELOPMENT PREVIEW 10.3":"LATEST SOURCE PREVIEW "+latest.version.toUpperCase();
  const filtered=filterEntries();const ordered=state.order==="newest"?filtered.slice().reverse():filtered;
  el("history-match-count").textContent=filtered.length+" of "+entries.length+" milestones";
  let container=el("history-groups");container.replaceChildren();
  if(!ordered.length){container.append(make("p","empty","No matching versions. Try another version or feature."));return}
  let map=new Map();for(const v of ordered){const g=seriesOf(v.version);if(!map.has(g))map.set(g,[]);map.get(g).push(v)}
  let i=0;
  for(const [g,versions] of map){const detail=make("details","version-series");detail.open=manualExpanded||!!state.query||state.series!=="all"||i===0;detail.dataset.series=g;
    let summary=make("summary","series-summary");let heading=make("div","series-heading");heading.append(make("span","series-name",g==="Prototype"?"Prototype":g+" series"),make("span","series-description",seriesDescriptions[g]||"Ongoing development"));let meta=make("span","series-meta",versions.length+" milestone"+(versions.length===1?"":"s"));meta.append(make("span","version-chevron","+"));summary.append(heading,meta);detail.append(summary);let list=make("div","series-versions");for(const v of versions)list.append(makeEntry(v,latest));detail.append(list);container.append(detail);i++;
  }
  const toggle=el("history-expand");toggle.textContent=manualExpanded?"Collapse all series":"Expand all series";toggle.setAttribute("aria-expanded",String(manualExpanded))
}
function status(text,mode){const node=el("history-sync-status");node.textContent=text;node.dataset.state=mode}
el("history-search").addEventListener("input",e=>{state.query=e.target.value;render()});
el("history-series").addEventListener("change",e=>{state.series=e.target.value;render()});
el("history-order").addEventListener("change",e=>{state.order=e.target.value;render()});
el("history-expand").onclick=()=>{manualExpanded=!manualExpanded;const all=el("history-groups").querySelectorAll(".version-series");all.forEach(d=>{d.open=manualExpanded});const b=el("history-expand");b.textContent=manualExpanded?"Collapse all series":"Expand all series";b.setAttribute("aria-expanded",String(manualExpanded))};
async function getPage(page){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);try{let r=await fetch(api+"&page="+page,{signal:ctrl.signal,cache:"no-cache",headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw Error("GitHub history service returned "+r.status);const data=await r.json();if(!Array.isArray(data))throw Error("Unexpected history response");return data}finally{clearTimeout(timer)}}
async function sync(force=false){
  if(liveBusy)return;if(!force&&Date.now()-checkedAt<120000)return;liveBusy=true;const button=el("history-refresh");button.disabled=true;status("Checking GitHub for new game development…","checking");
  try{
    const key="ugncraft-history:"+historySnapshot.head;let result=null;
    if(!force)try{const cached=JSON.parse(sessionStorage.getItem(key)||"null");if(cached&&Date.now()-cached.at<120000&&Array.isArray(cached.list))result=cached}catch{}
    if(!result){
      const list=[];let found=false;for(let page=1;page<=10;page++){const response=await getPage(page);for(const c of response){if(c.sha===historySnapshot.head){found=true;break}list.push(normalize(c))}if(found||response.length<100)break}
      if(!found)throw Error("GitHub history has diverged from the archive; keeping last verified snapshot");
      result={list,at:Date.now()};try{sessionStorage.setItem(key,JSON.stringify(result))}catch{}
    }
    mergeNew(result.list);checkedAt=result.at;updateSeries();render();status("Live source history · checked "+timeFmt.format(new Date(result.at))+" · "+(result.list.length?result.list.length+" new commit"+(result.list.length===1?"":"s")+" since the archive":"up to date"),"live");
  }catch(error){checkedAt=Date.now();status("Showing saved verified history · live GitHub check unavailable. Try Refresh history.","offline");console.warn("UGN Craft history sync:",error.message)}
  finally{liveBusy=false;button.disabled=false}
}
el("history-refresh").onclick=()=>sync(true);
updateSeries();render();sync();
setInterval(()=>{if(document.visibilityState==="visible")sync()},300000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")sync()});
