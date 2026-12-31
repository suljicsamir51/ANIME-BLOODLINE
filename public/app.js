const socket=io(),$=i=>document.getElementById(i),R={mother:"Mother",father:"Father",sister:"Sister",brother:"Brother"};
let me=0,S,step=0,timer,playing;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const pic=c=>`<div class="pic" data-n="${esc(c.name)}">${esc(c.name.split(" ").map(w=>w[0]).join("").slice(0,2))}${img(c.name,c.image)}</div>`;
$("create").onclick=()=>socket.emit("create",$("name").value);
$("join").onclick=()=>socket.emit("join",{code:$("code").value,name:$("name").value});
socket.on("connect",()=>{const x=sessionStorage.getItem("afw");if(x)socket.emit("resume",JSON.parse(x));});
socket.on("joined",x=>{me=x.me;sessionStorage.setItem("afw",JSON.stringify(x));});
socket.on("gone",()=>{sessionStorage.removeItem("afw");location.reload();});
socket.on("fail",m=>$("msg").textContent=m);
socket.on("state",s=>{S=s;load(s.roster);$("lobby").hidden=true;
 if(!s.result){clearInterval(timer);playing=false;step=0;}
 else if(!playing){playing=true;play();}
 draw();});
let speed=1;
function play(){clearInterval(timer);timer=setInterval(()=>{if(++step>=S.result.steps.length)clearInterval(timer);draw();},2200/speed);}
function faster(){speed=speed===1?2:speed===2?4:1;play();draw();}
function teams(){const st=S.result&&step?S.result.steps[Math.min(step,S.result.steps.length)-1]:null;
 return `<div class="teams">${S.players.map((p,t)=>`<div class="team ${!S.result&&t===S.active?"turn":""}"><h3>${esc(p.name)}</h3>${S.result?((all)=>`<div class="pow">${all[t]}</div><div class="bar"><u style="width:${all[t]/Math.max(1,...all)*100}%"></u></div>`)(st?st.scores:S.players.map(q=>q.family.reduce((a,c)=>a+c.power,0))):""}${p.family.map((c,i)=>{const v=st?st.teams[t][i]:{val:c.power};
 return `<div class="row ${c.role} ${v.dead?"dead":""} ${v.dog?"dog":""} ${st&&st.team===t&&st.member===i?"hit":""}">${pic(c)}<span>${esc(c.name)}<small title="${describe(c.fx)}">${esc(c.ability)} · ${R[c.role]}${v.dog?" · dog":""}</small></span><b>${v.val}</b></div>`}).join("")}</div>`).join("")}</div>`;}
function draw(){const g=$("game");
 if(!S.started){set(g,`<p>Room code</p><button class="code" title="Copy" onclick="navigator.clipboard.writeText(S.code);this.nextElementSibling.textContent='Copied'">${S.code}</button><small></small><div class="seats">${[0,1,2,3].map(i=>`<div>${S.players[i]?esc(S.players[i].name):"Open seat"}</div>`).join("")}</div>${me===0?`<button onclick="socket.emit('start')">Start game (bots fill open seats)</button>`:"<p>Waiting for the host.</p>"}`);return;}
 if(!S.result){const mine=S.active===me;
  set(g,`<h2>Round ${S.round+1} of 4: ${R[S.options[0].role]}</h2><p>${mine?"Your turn. Pick a card!":esc(S.players[S.active].name)+" is picking"}</p>${mine&&!S.players[me].rerolled?`<button onclick="socket.emit('reroll')">🎲 New cards (once per game)</button>`:""}<p>💞 Characters from the same anime give a bonus: 2 = +20, 3 = +50, 4 = +100</p><div class="cards" data-k="${S.round}-${S.options.map(c=>c.id).join()}">${S.options.map(c=>`<div class="card ${c.role} ${c.taken?"taken":mine?"can":""}" ${mine&&!c.taken?`onclick="socket.emit('pick','${c.id}')"`:""}>${pic(c)}<b>${esc(c.name)}</b><small>${esc(c.anime)}</small>${!c.taken&&S.players[S.active].family.some(x=>x.anime===c.anime)?`<em>Bond match</em>`:""}<div class="pow">${c.power}</div><div class="ab"><b>${esc(c.ability)}</b>${describe(c.fx).split(" • ").map(x=>`<i>${x}</i>`).join("")}</div></div>`).join("")}</div>${teams()}`);return;}
 const {steps,final}=S.result,done=step>=steps.length,best=Math.max(...final);
 set(g,`<h2>${done?"Winner: "+S.players.filter((p,i)=>final[i]===best).map(p=>esc(p.name)).join(" & "):"Power clash"}</h2><div class="event" data-k="e${step}"><u style="width:${steps.length?Math.min(step,steps.length)/steps.length*100:0}%"></u>${step?esc(steps[Math.min(step,steps.length)-1].text):"The families are ready..."}</div>${teams()}${done?"":`<button onclick="faster()">Speed ${speed}x</button><button onclick="skip()">Skip ⏭</button>`}${done&&me===0?`<button onclick="socket.emit('start')">Play again</button>`:""}`);if(done)party();else partied=false;}

function skip(){clearInterval(timer);step=S.result.steps.length;draw();}

// Images: URL from roster.js first, otherwise looked up on AniList and cached in this browser.
const ALIAS={"Whitebeard":"Edward Newgate","Big Mom":"Charlotte Linlin","Lelouch":"Lelouch Lamperouge","Goku":"Son Goku","Endeavor":"Enji Todoroki","Gojo Satoru":"Satoru Gojou"};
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
let partied=false;
function party(){if(partied)return;partied=true;for(let i=0;i<70;i++){const c=document.createElement("div");c.className="confetti";
 c.style.cssText=`left:${Math.random()*100}vw;background:hsl(${Math.random()*360} 90% 60%);animation-delay:${Math.random()}s`;document.body.appendChild(c);setTimeout(()=>c.remove(),4000);}}
addEventListener("pointermove",e=>{const c=e.target.closest?.(".card.can");if(!c||e.pointerType!=="mouse")return;const r=c.getBoundingClientRect();
 c.style.transform=`perspective(700px) rotateY(${(e.clientX-r.left-r.width/2)/r.width*12}deg) rotateX(${(r.top+r.height/2-e.clientY)/r.height*10}deg) translateY(-6px)`;c.onpointerleave=()=>c.style.transform="";});
