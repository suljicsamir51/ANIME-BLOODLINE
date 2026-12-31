const socket=io(),$=i=>document.getElementById(i),R={mother:"Mother",father:"Father",sister:"Sister",brother:"Brother"};
let S,step=0,timer,playing=false,sure=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const pic=c=>`<div class="pic" data-n="${esc(c.name)}">${esc(c.name.slice(0,2))}${img(c.name,c.image)}</div>`;
$("create").onclick=()=>socket.emit("create",$("name").value);
$("join").onclick=()=>socket.emit("join",{code:$("code").value,name:$("name").value});
socket.on("connect",()=>{const x=sessionStorage.getItem("afw");if(x)socket.emit("resume",JSON.parse(x));});
socket.on("joined",x=>{sessionStorage.setItem("afw",JSON.stringify(x));$("msg").textContent="";});
const home=()=>{sessionStorage.removeItem("afw");clearInterval(timer);S=null;playing=sure=false;$("game").innerHTML="";$("lobby").hidden=false;};
socket.on("left",home);socket.on("gone",home);
socket.on("fail",m=>$("msg").textContent=m);
socket.on("state",s=>{S=s;$("lobby").hidden=true;
 if(!s.result){clearInterval(timer);playing=false;step=0;}else if(!playing){playing=true;step=0;run();}
 draw();});
function run(){clearInterval(timer);timer=setInterval(next,3000);}
function next(){if(++step>=S.result.steps.length)clearInterval(timer);else run();draw();}
function skip(){clearInterval(timer);step=S.result.steps.length;draw();}
function leave(){if(S.started&&!S.result&&!sure){sure=true;draw();setTimeout(()=>{sure=false;if(S)draw();},3000);return;}socket.emit("leave");}
function families(st){return`<div class="teams">${S.players.map((p,t)=>`<div class="team ${!S.result&&t===S.active?"turn":""}"><h3><span>${esc(p.name)}${t===S.me?" (you)":""}</span>${S.result?`<b class="pow">${(st?st.scores:S.result.start)[t]}</b>`:""}</h3><div class="fam">${[0,1,2,3].map(i=>{const c=p.family[i];if(!c)return`<div class="mini empty" data-k="e${i}">${R[["mother","father","sister","brother"][i]]}</div>`;
 return`<div class="mini ${st?.dead[t][i]?"dead":""}" data-k="${c.id}">${pic(c)}<b>${st?st.vals[t][i]:c.power}</b><small>${esc(c.name)}</small></div>`;}).join("")}</div></div>`).join("")}</div>`;}
// One sentence per ability, written from the viewer's side ("your sister").
function sentence(x){const c=S.players[x.who[0]].family[x.who[1]];let t=`${c.name} ${x.text}`;
 if(x.target){const[vt,vi]=x.target,v=S.players[vt].family[vi];t+=` ${vt===S.me?"your":S.players[vt].name+"’s"} ${v.role}, ${v.name}`;}
 else if(x.who[0]===S.me)t=`Your ${c.role} `+t;return t+"!";}
function finale(){const x=S.result.steps[step],f=([t,i])=>S.players[t].family[i];
 return`<div class="finale ${x.type}" data-k="f${step}" onclick="next()"><div class="duel">${pic(f(x.who))}${x.target?`<div class="victim">${pic(f(x.target))}</div>`:""}</div><h2>${esc(x.move)}</h2><p>${esc(sentence(x))}</p><strong>${x.effect}</strong><button onclick="event.stopPropagation();skip()">Skip to the winner</button></div>`;}
function draw(){if(!S)return;const g=$("game"),host=S.me===0;
 const out=`<button class="leave" onclick="leave()">${sure?"Tap again to leave":"Leave room"}</button>`;
 if(!S.started)return set(g,`${out}<p>Send this code to your friends</p><button class="code" onclick="navigator.clipboard?.writeText(S.code)">${S.code}</button><div class="seats">${[0,1,2,3].map(i=>`<div>${S.players[i]?esc(S.players[i].name):"Waiting…"}</div>`).join("")}</div>${host?`<button onclick="socket.emit('start')">Start game</button><p>Bots take the empty seats.</p>`:"<p>The host starts the game.</p>"}`);
 if(!S.result){const mine=S.active===S.me;
  return set(g,`${out}<h2>${mine?"Pick your "+S.options[0].role:esc(S.players[S.active].name)+" is picking a "+S.options[0].role}</h2><div class="cards">${S.options.map(c=>`<div class="card ${c.taken?"taken":mine?"can":""}" data-k="${c.id}" ${mine&&!c.taken?`onclick="socket.emit('pick','${c.id}')"`:""}>${pic(c)}<i class="pow">${c.power}</i><b>${esc(c.name)}</b><small>${esc(c.anime)}</small><em>${esc(c.ability)}</em></div>`).join("")}</div>${mine&&!S.players[S.me].rerolled?`<button onclick="socket.emit('reroll')">Swap these cards (once)</button>`:""}${families()}`);}
 const{steps,final}=S.result,done=step>=steps.length,best=Math.max(...final);
 if(!done)return set(g,out+finale()+families(steps[step]));
 const winners=S.players.filter((p,i)=>final[i]===best).map(p=>p.name).join(" & ");
 set(g,`${out}<h2 class="win">${esc(winners)} wins!</h2>${families(steps.at(-1))}${host?`<button onclick="socket.emit('start')">Play again</button>`:""}<ul class="log">${steps.map(x=>`<li>${esc(sentence(x))}</li>`).join("")}</ul>`);}
// Images: URL from roster.js first, otherwise looked up on AniList and cached in this browser.
const ALIAS={"Whitebeard":"Edward Newgate","Big Mom":"Charlotte Linlin","Lelouch":"Lelouch Lamperouge","Goku":"Son Goku","Endeavor":"Enji Todoroki","Sung Jinwoo":"Jin-Woo Sung","Gojo Satoru":"Satoru Gojou"};
let IMG={},ok=new Set(),bad=new Set(),loading;
try{IMG=JSON.parse(localStorage.getItem("afw-img3"))||{};}catch{}
function img(n,u){const src=u||IMG[n];return src?`<img src="${esc(src)}" alt="" decoding="async" onload="this.animate([{opacity:0},{opacity:1}],350)" referrerpolicy="no-referrer" onerror="this.remove()">`:"";}
// AniList: pick the character whose anime matches; otherwise use that anime's poster.
const norm=t=>String(t||"").toLowerCase().replace(/×/g,"x").replace(/[^a-z0-9]/g,"");
const fits=(m,a)=>[m.title.english,m.title.romaji].some(t=>norm(t).includes(norm(a)));
async function ask(query){const go=()=>fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query})});
 let r=await go();if(r.status===429){await new Promise(f=>setTimeout(f,30000));r=await go();}
 const j=await r.json();if(!r.ok||!j.data&&r.status!==404)throw new Error(r.status);return j.data||{};}
const wait=ms=>new Promise(f=>setTimeout(f,ms));
function done(n,good,total){(good?ok:bad).add(n);if(good)bad.delete(n);status(total);if(ok.size+bad.size===total)draw();}
const keep=[];
function pre(n,src,total){const t=new Image();keep.push(t);t.referrerPolicy="no-referrer";t.onload=()=>done(n,true,total);
 t.onerror=()=>{delete IMG[n];window.caches?.open("afw-img").then(c=>c.delete(src));done(n,false,total);};t.src=src;}
const save=()=>{try{localStorage.setItem("afw-img3",JSON.stringify(IMG));}catch{}};
async function lookup(part,anime){const d=await ask(`{${part.map((n,k)=>`c${k}:Page(perPage:6){characters(search:${JSON.stringify(ALIAS[n]||n)},sort:SEARCH_MATCH){image{large} media(perPage:8,sort:POPULARITY_DESC){nodes{title{romaji english}}}}}`).join(" ")}}`);
 const miss=[];
 part.forEach((n,k)=>{const hit=(d["c"+k]?.characters||[]).find(c=>c.media.nodes.some(m=>fits(m,anime[n]))&&!c.image.large.endsWith("default.jpg"));if(hit)IMG[n]=hit.image.large;else miss.push(n);});
 if(miss.length){const p=await ask(`{${miss.map((n,k)=>`m${k}:Media(search:${JSON.stringify(anime[n])},type:ANIME){coverImage{large}}`).join(" ")}}`);
  miss.forEach((n,k)=>{const u=p["m"+k]?.coverImage?.large;if(u)IMG[n]=u;});}}
async function load(list){if(loading||!list)return;loading=true;
 const total=list.length,anime=Object.fromEntries(list.map(x=>[x[0],x[2]]));
 list.forEach(([n,u])=>{const src=u||IMG[n];if(src)pre(n,src,total);});
 let need=list.filter(([n,u])=>!u&&!IMG[n]).map(x=>x[0]),fails=0;status(total);
 while(need.length&&fails<8){
  const now=new Set((S?.options||[]).map(c=>c.name));need.sort((a,b)=>now.has(b)-now.has(a));
  const part=need.slice(0,6);
  try{await lookup(part,anime);need=need.slice(6);fails=0;part.forEach(n=>IMG[n]?pre(n,IMG[n],total):done(n,false,total));save();draw();}
  catch{fails++;await wait(Math.min(60000,5000*fails));}}
}
function status(total){const n=ok.size;$("imgs").innerHTML=n>=total?"":`<progress max="${total}" value="${n}"></progress><div>Loading characters ${n}/${total}</div>`+(bad.size?`<details><summary>${bad.size} missing</summary>${esc([...bad].join(", "))}</details>`:"");}
(async()=>{if(navigator.serviceWorker){navigator.serviceWorker.register("sw.js").catch(()=>{});
  if(!navigator.serviceWorker.controller)await Promise.race([new Promise(f=>navigator.serviceWorker.oncontrollerchange=f),wait(1500)]);}
 try{load(await(await fetch("/roster")).json());}catch{}})();
["name","code"].forEach(i=>$(i).onkeydown=e=>{if(e.key==="Enter")$(i==="code"||$("code").value?"join":"create").click();});
// Update only what changed, so images don't reload and CSS transitions can run.
function set(el,html){const t=document.createElement("template");t.innerHTML=html;morph(el,t.content);}
const key=n=>n.dataset?n.dataset.k||n.dataset.n:"";
function morph(a,b){const A=[...a.childNodes],B=[...b.childNodes];
 B.forEach((n,i)=>{const o=A[i];
  if(!o)a.appendChild(document.importNode(n,true));
  else if(o.nodeName!==n.nodeName||key(o)!==key(n))a.replaceChild(document.importNode(n,true),o);
  else if(o.nodeType===3){if(o.data!==n.data){const d=n.data-o.data;o.data=n.data;if(d&&a.matches(".pow,.row>b"))bump(a,d);}}
  else{[...o.attributes].forEach(x=>{if(!n.hasAttribute(x.name))o.removeAttribute(x.name);});
   [...n.attributes].forEach(x=>{if(o.getAttribute(x.name)!==x.value)o.setAttribute(x.name,x.value);});morph(o,n);}});
 A.slice(B.length).forEach(x=>x.remove());}
function bump(el,d){el.animate([{transform:"scale(1.7)"},{transform:"scale(1)"}],{duration:500,easing:"ease-out"});
 const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="float "+(d>0?"up":"down");f.textContent=(d>0?"+":"")+d;
 f.style.left=r.left+"px";f.style.top=r.top+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1100);}
