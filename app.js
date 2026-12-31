const RESOURCES={photopea:{name:"Photopea",description:"在线图片编辑器，支持常见设计文件、图层与图片处理。",url:"https://www.photopea.com/",conditions:"免费基础编辑 · 含广告及付费选项",icon:"P"},excalidraw:{name:"Excalidraw",description:"手绘风格在线白板，适合画流程、草图和思维图。",url:"https://excalidraw.com/",conditions:"免费开源基础编辑 · Plus 服务另收费",icon:"E"}};
function validResource(k){return Object.prototype.hasOwnProperty.call(RESOURCES,k)?RESOURCES[k]:null}
function cleanText(v,max,required=false){if(typeof v!=="string")return null;const t=v.trim();return t.length<=max&&(!required||t.length>0)&&!/[\u0000-\u001f\u007f]/.test(t)?t:null}
function safeTarget(val){try{if(typeof val!=="string"||val.length>1000||/[\u0000-\u001f\u007f]/.test(val))return null;const u=new URL(val.trim());const h=u.hostname.toLowerCase().replace(/\.$/,"");if(u.protocol!=="https:"||u.username||u.password||u.port||!/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(h)||/(^|\.)(localhost|local|internal|lan|test|invalid|example|onion|home|corp)$/.test(h)||h.endsWith(".localdomain"))return null;return u.href}catch{return null}}
function getCustom(q){const tag=cleanText(q.tag||"",30),title=cleanText(q.title,60,true),intro=cleanText(q.intro,180,true),url=safeTarget(q.target);return tag!==null&&title&&intro&&url?{tag,name:title,description:intro,url,conditions:""}:null}
function getCampaign(h,r,custom){const k=h.trim().replace(/^@/,"").toLowerCase();const selected=custom?getCustom(custom):validResource(r);return /^[a-z0-9_]{1,15}$/.test(k)&&selected?{handle:k,key:custom?"custom":r,resource:selected}:null}
// This records navigation only; it never authenticates or verifies following.
const RETURN_MS=5000, MAX_RETURN_MS=30*60*1000;
function followReturn(state,event,now){
  if(event==="open")return {state:{opened:now,left:null},ready:false,early:false};
  if(!state||!Number.isFinite(state.opened)||now<state.opened||now-state.opened>MAX_RETURN_MS)return {state:null,ready:false,early:false};
  if(event==="leave")return {state:{...state,left:state.left??now},ready:false,early:false};
  if(event==="return"&&Number.isFinite(state.left)){
    const ready=now-state.left>=RETURN_MS;
    return {state:null,ready,early:!ready};
  }
  return {state,ready:false,early:false};
}
if(typeof module!=="undefined")module.exports={getCampaign,RESOURCES,safeTarget,getCustom,followReturn};
if(typeof document!=="undefined"){
const $=id=>document.getElementById(id);
async function copy(value,msg){try{await navigator.clipboard.writeText(value);$(msg).textContent="已复制"}catch{$(msg).textContent="请手动复制网址。"}}
const qs=new URLSearchParams(location.search),campaign=getCampaign(qs.get("author")||"",qs.get("resource")||"",qs.get("resource")==="custom"?{tag:qs.get("tag")||"",title:qs.get("title"),intro:qs.get("intro"),target:qs.get("target")}:null);
if(!campaign){$("empty").hidden=false;$("step").hidden=true;document.querySelector(".progress").hidden=true;}
else{
const selected=campaign.resource;
const key="pass-v4:"+campaign.handle+":"+selected.url+":"+selected.name;
const returnKey=key+":follow-navigation";
let pending=null;
try{pending=JSON.parse(sessionStorage.getItem(returnKey)||"null")}catch{}
function track(event){const result=followReturn(pending,event,Date.now());pending=result.state;
try{if(pending)sessionStorage.setItem(returnKey,JSON.stringify(pending));else sessionStorage.removeItem(returnKey)}catch{}
return result;}
function clearPending(){pending=null;try{sessionStorage.removeItem(returnKey)}catch{}}
function resume(){if(document.hidden||!document.hasFocus()||$("two").hidden)return;
const result=track("return");if(result.ready){$("continue").click();}else if(result.early){$("followstatus").textContent="欢迎回来，也可以直接查看资源。";}}

function stage(n){try{sessionStorage.setItem(key,String(n))}catch{};["two","three"].forEach((s,i)=>$(s).hidden=i!==n-1);document.querySelectorAll(".progress b").forEach((b,i)=>b.classList.toggle("active",i<n));$("step").textContent="步骤 "+n+" / 2";}
$("follow").hidden=false;$("follow").href="https://x.com/intent/follow?screen_name="+encodeURIComponent(campaign.handle);$("follow").textContent="关注 @"+campaign.handle;
$("follow").onclick=()=>{track("open");$("followstatus").textContent="返回后将自动展示资源，也可以直接继续。";};
window.addEventListener("blur",()=>track("leave"));window.addEventListener("pagehide",()=>track("leave"));
document.addEventListener("visibilitychange",()=>{if(document.hidden)track("leave");else resume()});
window.addEventListener("focus",resume);window.addEventListener("pageshow",resume);
$("continue").onclick=()=>{clearPending();$("name").textContent=selected.name;$("description").textContent=selected.description;$("conditions").textContent=selected.conditions;$("destination").textContent="目标网址："+new URL(selected.url).hostname;$("resource").href=selected.url;if(campaign.key==="custom"){$("name").hidden=true;$("description").hidden=true;}stage(2)};
document.querySelectorAll(".reset").forEach(b=>b.onclick=()=>{clearPending();stage(1)});$("copyresource").onclick=()=>copy(selected.url,"copymsg");
$("mode").textContent=selected.name+(campaign.key==="custom"?"":" · 免费资源入口");if(selected.tag){$("resourceTag").textContent=selected.tag;$("resourceTag").hidden=false;}if(campaign.key==="custom"){$("resourceIntro").textContent=selected.description;$("resourceIntro").hidden=false;}
let saved=0;try{saved=Number(sessionStorage.getItem(key))}catch{};stage(1);if(saved===2)$("continue").click();else resume();
}
}
