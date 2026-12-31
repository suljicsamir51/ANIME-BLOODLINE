// Name: [type, sentence, victim roles]. k=kill h=halve s=steal r=revive b=family bonus x=double self d=dies o=kills own
const A={};
const add=(t,list,roles)=>list.split("|").forEach(x=>{const[n,v]=x.split("=");A[n]=[t,v,roles];});
add("k","Big Mom=just ate","sb");
add("k","Sasuke Uchiha=just killed|Vegeta=just blasted away|Toji Fushiguro=just assassinated|Makima=just said \"Bang\" to|Light Yagami=wrote down the name of|Levi Ackerman=just sliced up|Killua Zoldyck=just ripped the heart out of|Eren Yeager=just flattened|Silva Zoldyck=was paid to eliminate|Izumi Curtis=just destroyed|Yor Forger=silently took out|Sabo=just crushed|Isshin Kurosaki=just cut down");
add("h","Goku=accidentally punched|Endeavor=just roasted|Tatsumaki=threw a building at|Hinata Hyuga=blocked the chakra of|Nobara Kugisaki=hammered a nail into|Shoto Todoroki=froze and burned|Portgas D. Ace=set fire to|Boa Hancock=turned to stone|Rukia Kuchiki=froze|Itachi Uchiha=trapped in an illusion|Retsu Unohana=smiled terrifyingly at|Mitsuki Bakugo=screamed at|Illumi Zoldyck=stuck needles into|Meliodas=countered|Shinobu Kocho=poisoned|Nezuko Kamado=burned with blood fire");
add("s","Nami=just robbed|Android 18=drained the energy of|Lelouch=took control of|Kanao Tsuyuri=copied the moves of|Gendo Ikari=just used|Loid Forger=spied on|Anya Forger=read the mind of|Yumeko Jabami=gambled with and cleaned out|Genma Saotome=freeloaded off|Jiraiya=borrowed money from");
add("r","Tsunade=healed|Orihime Inoue=brought back|Edward Elric=transmuted back|Van Hohenheim=used a stone to revive|Tanjiro Kamado=refused to give up on|Nana Shimura=passed her power to|Alphonse Elric=shielded and saved|Trisha Elric=welcomed home");
add("b","Gol D. Roger=started a whole pirate era|Whitebeard=called everyone \"my children\"|Kushina Uzumaki=hugged the whole family|Rei Todoroki=brought the family together|Bulma=bought the family new gear|Sanji=cooked a feast|Winry Rockbell=upgraded everyone|Historia Reiss=became queen|Chi-Chi=made everyone train|Minato Namikaze=protected the village|Masaki Kurosaki=stood guard|Kie Kamado=made a warm home|Inko Midoriya=cheered everyone on|Maes Hughes=showed everyone family photos|Fugaku Uchiha=restored clan pride|Hiashi Hyuga=trained the family|Tanjuro Kamado=danced all night|Fubuki=called in her gang|Rem=never stopped working|Mikasa Ackerman=protected everyone");
add("x","Frieren=remembered 1000 years of magic|Gojo Satoru=opened his Domain Expansion|Yuji Itadori=landed a Black Flash|Zenitsu Agatsuma=fell asleep and got serious|Asuka Langley=launched Unit 02");
add("d","Carla Yeager=sacrificed herself|Portgas D. Rouge=gave everything for her child|Nico Olvia=stayed behind with the books|Shinji Ikari=refused to get in the robot");
add("o","Shou Tucker=turned into a chimera|Grisha Yeager=injected|Maki Zenin=wiped out|Nina Tucker=played too rough with|Ging Freecss=abandoned|Power=betrayed|Ragyo Kiryuin=sacrificed|Atsuko Urameshi=forgot to feed|Denji=traded away|Misc=left");
const pick=a=>a[Math.random()*a.length|0];
const ORDER={b:0,x:0,d:1,k:2,h:2,s:2,o:2,r:3};
module.exports=players=>{
 const T=players.map(p=>({bonus:0,m:p.family.map(c=>({...c,val:c.power,dead:false}))}));
 const scores=()=>T.map(t=>t.m.reduce((s,c)=>s+(c.dead?0:c.val),t.bonus));
 const start=scores(),steps=[];
 T.flatMap((t,ti)=>t.m.map((c,i)=>({t,ti,c,i,a:A[c.name]||["b","fought hard"],r:Math.random()})))
 .sort((a,b)=>ORDER[a.a[0]]-ORDER[b.a[0]]||a.r-b.r).forEach(({t,ti,c,i,a:[type,text,roles]})=>{
  if(c.dead)return;
  let victim=null;
  if("khs".includes(type)){
   const foes=T.flatMap((x,vt)=>vt===ti?[]:x.m.map((y,vi)=>({y,vt,vi}))).filter(f=>!f.y.dead);
   const liked=roles?foes.filter(f=>roles.includes(f.y.role[0])):foes;
   victim=pick(liked.length?liked:foes);
  }else if(type==="o"||type==="r"){
   const mates=t.m.map((y,vi)=>({y,vt:ti,vi})).filter(f=>f.y!==c&&f.y.dead===(type==="r"));
   victim=pick(mates);
  }
  if("khsor".includes(type)&&!victim)return;
  let effect;
  if(type==="k"||type==="o"){victim.y.dead=true;effect="Eliminated";if(type==="o"){c.val+=30;effect+=", but +30";}}
  if(type==="h"){const n=Math.ceil(victim.y.val/2);victim.y.val-=n;effect="−"+n;}
  if(type==="s"){const n=Math.min(40,victim.y.val);victim.y.val-=n;c.val+=n;effect="Stole "+n;}
  if(type==="r"){victim.y.dead=false;effect="Back in the fight";}
  if(type==="b"){t.bonus+=40;effect="Family +40";}
  if(type==="x"){effect="+"+c.val;c.val*=2;}
  if(type==="d"){c.dead=true;t.bonus+=c.power+40;effect="Family +"+(c.power+40);}
  steps.push({type,text,effect,who:[ti,i],target:victim&&[victim.vt,victim.vi],scores:scores(),dead:T.map(x=>x.m.map(y=>y.dead)),vals:T.map(x=>x.m.map(y=>y.val))});
 });
 return{start,steps,final:scores()};
};
