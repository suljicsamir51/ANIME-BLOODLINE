const pick=a=>a[Math.floor(Math.random()*a.length)];
const PRI={N:0,I:1,S:1,A:2,Y:2,K:2,D:2,Q:2,R:3,C:5,X:5,G:5,Z:5};
module.exports=function(players){
 const T=players.map(p=>({name:p.name,shield:0,mod:0,m:p.family.map(c=>({...c,val:c.power,dead:false,dog:false,immune:c.fx.split(" ").includes("I"),mute:false,done:false}))}));
 const score=()=>T.map(t=>Math.max(0,Math.round(t.m.reduce((s,c)=>s+(c.dead?0:c.val),0)+t.mod)));
 const steps=[],snap=(text,t,i)=>steps.push({text,team:t,member:i,scores:score(),teams:T.map(x=>x.m.map(c=>({val:c.val,dead:c.dead,dog:c.dog})))});
 T.forEach((t,ti)=>{const n={};t.m.forEach(c=>n[c.anime]=(n[c.anime]||0)+1);for(const[a,k]of Object.entries(n))if(k>1){const b=[0,0,20,50,100][k];t.mod+=b;snap(`💞 ${t.name}: ${a} bond +${b}`,ti,-1);}});
 const all=T.flatMap((t,ti)=>t.m.map((c,i)=>({t,ti,c,i,p:PRI[c.fx[0]]??4,r:Math.random()}))).sort((a,b)=>a.p-b.p||a.r-b.r);
 for(const{t,ti,c,i}of all){
  c.done=true;if(c.dead||c.dog)continue;
  if(c.mute){snap(`🔇 ${c.name}: ${c.ability} was cancelled!`,ti,i);continue;}
  const foes=()=>T.filter(x=>x!==t).flatMap(x=>x.m.filter(y=>!y.dead&&!y.immune).map(y=>({x,y}))).sort((a,b)=>b.y.val-a.y.val);
  const block=x=>x.shield>0&&x.shield--;
  const hit=(e,fn)=>{if(!e)return"no target";if(block(e.x))return`${e.x.name}'s family shield protects ${e.y.name}`;return fn(e.y);};
  const out=[];
  for(const o of c.fx.split(" ")){
   const[,f,num]=o.match(/^([A-Z][a-z]?)(\d*)$/),n=+num,mates=t.m.filter(x=>x!==c&&!x.dead);let m="";
   if(f==="S"){t.shield+=n;m="🛡 shield";}
   if(f[0]==="A"){const l=foes(),e=f==="At"?l[0]:f==="Aw"?l.at(-1):pick(l);m=hit(e,y=>(y.dead=true,`💀 ${y.name} is eliminated`));}
   if(f==="Y")m=hit(foes().find(e=>!e.y.dog),y=>(y.dog=true,y.val=10,`🐶 ${y.name} is now a dog`));
   if(f==="K"||f==="D")for(let k=0;k<(n||1);k++){const v=pick(t.m.filter(x=>x!==c&&!x.dead));if(!v)break;
    if(block(t))m+="the shield saves the family ";else if(f==="K"){v.dead=true;m+=`💀 sacrifices ${v.name} `;}else{v.dog=true;v.val=10;m+=`🐶 ${v.name} is now a dog `;}}
   if(f==="R")for(let k=0;k<n;k++){const v=t.m.find(x=>x.dead&&x!==c)||t.m.find(x=>x.dog);if(!v)break;v.dead=v.dog=false;v.val=v.power;m+=`✨ revives: ${v.name} `;}
   if(f==="B"){t.mod+=n;m=`family +${n}`;}
   if(f==="M"){const e=pick(T.filter(x=>x!==t));e.mod-=n;m=`${e.name} −${n}`;}
   if(f==="X"){c.val=Math.round(c.val*n/100);m=`⚡ power ${c.val}`;}
   if(f==="G"){c.val=Math.random()<.5?0:c.val*2;m=`🎲 ${c.val}`;}
   if(f==="C"){c.val=Math.max(c.val,...mates.map(x=>x.val));m=`copy: ${c.val}`;}
   if(f==="W")m=hit(foes()[0],y=>(y.val=Math.max(0,y.val-n),`${y.name} loses ${n}`));
   if(f==="T")m=hit(foes()[0],y=>{const k=Math.min(n,y.val);y.val-=k;c.val+=k;return`steals ${k} from ${y.name}`;});
   if(f==="Z")m=hit(foes()[0],y=>{[c.val,y.val]=[y.val,c.val];return`🔄 swaps with ${y.name}`;});
   if(f==="H"){[c,...mates].forEach(x=>x.val+=n);m=`each family member +${n}`;}
   if(f==="E"){T.filter(x=>x!==t).forEach(x=>x.m.forEach(y=>{if(!y.dead&&!y.immune)y.val=Math.max(0,y.val-n);}));m=`🔥 all rivals −${n}`;}
   const add=f==="P"?n*mates.filter(x=>x.anime===c.anime).length:f==="V"?n*T.flatMap(x=>x.m).filter(x=>x.dead).length:f==="F"?n*mates.length:f==="L"&&score()[ti]<=Math.min(...score())?n:0;
   if("PVFL".includes(f)){c.val+=add;m=`+${add}`;}
   if(f==="N"){const e=foes().find(e=>!e.y.done&&!e.y.mute);m=hit(e,y=>(y.mute=true,`🔇 ${y.name} is silenced`));}
   if(f==="Q"){c.dead=true;t.mod+=n*2;m=`🕯 sacrifice: family +${n*2}`;}
   if(m)out.push(m.trim());
  }
  if(out.length)snap(`${c.name} (${t.name}) · ${c.ability}: ${out.join(", ")}`,ti,i);
 }
 return{steps,final:score()};
};
