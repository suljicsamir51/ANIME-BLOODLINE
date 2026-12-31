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
 else if(!playing){playing=true;timer=setInterval(()=>{if(++step>=S.result.steps.length)clearInterval(timer);draw();},2600);}
 draw();});
function teams(){const st=S.result&&step?S.result.steps[Math.min(step,S.result.steps.length)-1]:null;
 return `<div class="teams">${S.players.map((p,t)=>`<div class="team"><h3>${esc(p.name)}</h3>${S.result?`<div class="pow">${st?st.scores[t]:p.family.reduce((a,c)=>a+c.power,0)}</div>`:""}${p.family.map((c,i)=>{const v=st?st.teams[t][i]:{val:c.power};
 return `<div class="row ${c.role} ${v.dead?"dead":""} ${v.dog?"dog":""} ${st&&st.team===t&&st.member===i?"hit":""}">${pic(c)}<span>${esc(c.name)}<small title="${describe(c.fx)}">${esc(c.ability)} · ${R[c.role]}${v.dog?" · dog":""}</small></span><b>${v.val}</b></div>`}).join("")}</div>`).join("")}</div>`;}
function draw(){const g=$("game");
 if(!S.started){g.innerHTML=`<p>Room code</p><button class="code" title="Copy" onclick="navigator.clipboard.writeText(S.code);this.nextElementSibling.textContent='Copied'">${S.code}</button><small></small><div class="seats">${[0,1,2,3].map(i=>`<div>${S.players[i]?esc(S.players[i].name):"Open seat"}</div>`).join("")}</div>${me===0?`<button onclick="socket.emit('start')">Start game (bots fill open seats)</button>`:"<p>Waiting for the host.</p>"}`;return;}
 if(!S.result){const mine=S.active===me;
  g.innerHTML=`<h2>Round ${S.round+1} of 4: ${R[S.options[0].role]}</h2><p>${mine?"Your turn. Pick a card!":esc(S.players[S.active].name)+" is picking"}</p>${mine&&!S.players[me].rerolled?`<button onclick="socket.emit('reroll')">🎲 New cards (once per game)</button>`:""}<p>💞 Characters from the same anime give a bonus: 2 = +20, 3 = +50, 4 = +100</p><div class="cards">${S.options.map(c=>`<div class="card ${c.role} ${c.taken?"taken":mine?"can":""}" ${mine&&!c.taken?`onclick="socket.emit('pick','${c.id}')"`:""}>${pic(c)}<b>${esc(c.name)}</b><small>${esc(c.anime)}</small>${!c.taken&&S.players[S.active].family.some(x=>x.anime===c.anime)?`<em>Bond match</em>`:""}<div class="pow">${c.power}</div><small><b>${esc(c.ability)}</b></small><small>${describe(c.fx)}</small></div>`).join("")}</div>${teams()}`;return;}
 const {steps,final}=S.result,done=step>=steps.length,best=Math.max(...final);
 g.innerHTML=`<h2>${done?"Winner: "+S.players.filter((p,i)=>final[i]===best).map(p=>esc(p.name)).join(" & "):"Power clash"}</h2><div class="event">${step?esc(steps[Math.min(step,steps.length)-1].text):"The families are ready..."}</div>${teams()}${done?"":`<button onclick="skip()">Skip ⏭</button>`}${done&&me===0?`<button onclick="socket.emit('start')">Play again</button>`:""}`;}

function skip(){clearInterval(timer);step=S.result.steps.length;draw();}

// Images: URL from roster.js first, otherwise looked up on AniList and cached in this browser.
const ALIAS={"Whitebeard":"Edward Newgate","Big Mom":"Charlotte Linlin","Lelouch":"Lelouch Lamperouge","Gabimaru Yui":"Yui"};
let IMG={},ok=new Set(),bad=new Set(),loading;
try{IMG=JSON.parse(localStorage.getItem("afw-img"))||{};}catch{}
function img(n,u){const src=u||IMG[n];return src?`<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:"";}
async function load(list){if(loading||!list)return;loading=true;
 const need=list.filter(([n,u])=>!u&&!IMG[n]).map(x=>x[0]);
 for(let i=0;i<need.length;i+=20){const part=need.slice(i,i+20);
  try{const query=`{${part.map((n,k)=>`c${k}:Character(search:${JSON.stringify(ALIAS[n]||n)}){image{large}}`).join(" ")}}`;
   const r=await fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query})});
   const d=(await r.json()).data||{};
   part.forEach((n,k)=>{const u=d["c"+k]?.image?.large;if(u&&!u.endsWith("default.jpg"))IMG[n]=u;});}catch{}}
 try{localStorage.setItem("afw-img",JSON.stringify(IMG));}catch{}
 list.forEach(([n,u])=>{const src=u||IMG[n];if(!src)return done(n,false);
  const t=new Image();t.referrerPolicy="no-referrer";t.onload=()=>done(n,true);t.onerror=()=>done(n,false);t.src=src;});
 function done(n,good){(good?ok:bad).add(n);status(list.length);if(ok.size+bad.size===list.length)draw();}}
function status(total){$("imgs").innerHTML=`Images loaded: ${ok.size}/${total}`+(bad.size?`<details><summary>${bad.size} missing</summary>${esc([...bad].join(", "))}</details>`:"");}
["name","code"].forEach(i=>$(i).onkeydown=e=>{if(e.key==="Enter")$(i==="code"||$("code").value?"join":"create").click();});
