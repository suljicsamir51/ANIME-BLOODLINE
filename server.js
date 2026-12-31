const express=require("express"),http=require("http"),{Server}=require("socket.io");
const roster=require("./roster"),battle=require("./battle");
const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static("public"));
app.get("/roster",(q,res)=>res.json(roster.map(c=>[c.name,c.image,c.anime])));
const rooms={},ROLES=["mother","father","sister","brother"];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const turnOf=r=>r.round%2?3-r.turn:r.turn;
const deal=r=>r.options=shuffle(roster.filter(c=>c.role===ROLES[r.round])).slice(0,4);
const worth=c=>c.power;
function send(code){const r=rooms[code];if(!r)return;
 const strip=c=>({id:c.id,role:c.role,name:c.name,anime:c.anime,power:c.power,ability:c.ability,image:c.image,taken:c.taken});
 const state={code,started:r.started,round:r.round,active:turnOf(r),options:r.options.map(strip),result:r.result,
  players:r.players.map(p=>({rerolled:p.rerolled,name:p.name,bot:p.bot,family:p.family.map(strip)}))};
 r.players.forEach((p,me)=>{if(!p.bot&&p.sid)io.to(p.sid).emit("state",{...state,me});});bot(code);}
function take(code,c){const r=rooms[code];c.taken=true;
 r.players[turnOf(r)].family.push({...c,taken:undefined});
 if(++r.turn===4){r.turn=0;if(++r.round===4){r.round=3;r.result=battle(r.players);}else deal(r);}
 send(code);}
const auto=p=>p.bot||p.away;
function bot(code){const r=rooms[code];if(!r.started||r.result||r.timer||!auto(r.players[turnOf(r)]))return;
 r.timer=setTimeout(()=>{r.timer=null;if(!auto(r.players[turnOf(r)]))return;take(code,r.options.filter(c=>!c.taken).sort((a,b)=>worth(b)-worth(a))[0]);},1200);}
function start(r){Object.assign(r,{started:true,round:0,turn:0,result:null});r.players.forEach(p=>{p.family=[];p.rerolled=false;});deal(r);}
io.on("connection",s=>{
 let code,token;
 const me=()=>rooms[code]?.players.findIndex(p=>p.token===token)??-1;
 const enter=(c,i)=>{code=c;token=rooms[c].players[i].token;Object.assign(rooms[c].players[i],{sid:s.id,away:false});s.emit("joined",{code:c,token});send(c);};
 const player=name=>({name:String(name||"Player").slice(0,16),token:Math.random().toString(36).slice(2),family:[]});
 // Remove a seat: in the lobby it opens up, during a game a bot takes over. Empty rooms are deleted.
 const drop=(c,p)=>{const r=rooms[c];if(!r||!r.players.includes(p))return;
  if(r.started)Object.assign(p,{bot:true,sid:null,token:null,name:p.name+" (bot)"});else r.players.splice(r.players.indexOf(p),1);
  if(r.players.every(x=>x.bot)){clearTimeout(r.timer);delete rooms[c];}else send(c);};
 const leave=()=>{const p=rooms[code]?.players[me()];if(p)drop(code,p);code=token=undefined;};
 s.on("leave",()=>{leave();s.emit("left");});
 s.on("disconnect",()=>{const c=code,p=rooms[c]?.players[me()];if(p)setTimeout(()=>{if(p.sid!==s.id||!rooms[c])return;
  if(!rooms[c].started)drop(c,p);else{p.away=true;bot(c);}},30000);});
 s.on("create",name=>{leave();let c;do c=Math.random().toString(36).slice(2,6).toUpperCase();while(rooms[c]||c.length<4);
  rooms[c]={players:[player(name)],started:false,round:0,turn:0,options:[]};enter(c,0);});
 s.on("join",d=>{const c=String(d?.code||"").toUpperCase(),r=rooms[c];
  if(!r||r.started||r.players.length>=4)return s.emit("fail","That room does not exist, is full, or has already started.");
  leave();r.players.push(player(d.name));enter(c,r.players.length-1);});
 s.on("resume",d=>{const i=rooms[d?.code]?.players.findIndex(p=>p.token===d.token);if(i>=0)enter(d.code,i);else s.emit("gone");});
 s.on("start",()=>{const r=rooms[code];if(!r||me()!==0||(r.started&&!r.result))return;
  while(r.players.length<4)r.players.push({...player("Bot "+r.players.length),bot:true});start(r);send(code);});
 s.on("reroll",()=>{const r=rooms[code];if(!r?.started||r.result||me()!==turnOf(r)||r.players[me()].rerolled)return;
  const used=new Set(r.options.map(c=>c.id));const fresh=shuffle(roster.filter(c=>c.role===ROLES[r.round]&&!used.has(c.id)));
  r.options=r.options.map(c=>c.taken?c:fresh.pop());r.players[me()].rerolled=true;send(code);});
 s.on("pick",id=>{const r=rooms[code];if(!r?.started||r.result||me()!==turnOf(r))return;
  const c=r.options.find(x=>x.id===id&&!x.taken);if(c)take(code,c);});
});
server.listen(process.env.PORT||3000,()=>console.log("Anime Family War"));
