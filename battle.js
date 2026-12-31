// name:code+number:sentence
// k/w/a KO best/weakest/random, h halve, m damage, s steal, n cancel, p protect, r revive, o use own ally
// b team bonus, f per living ally, v per fallen, x multiply (n/10), c copy, z swap, e hit all, g gamble, q sacrifice, l last place
const A=Object.fromEntries(`Big Mom:s40:ripped years of soul from
Sasuke Uchiha:k:ran a Chidori through
Vegeta:h:fired a Final Flash at
Toji Fushiguro:k:slipped past every defense and killed
Makima:z:forced a contract on
Light Yagami:a:wrote down the name of
Levi Ackerman:k:spun through the nape of
Killua Zoldyck:w:moved at Godspeed and dropped
Eren Yeager:e22:started the Rumbling and trampled every rival
Silva Zoldyck:w:took a paid contract on
Izumi Curtis:m45:transmuted a stone fist into
Yor Forger:a:silently pierced
Sabo:m50:crushed with a Dragon Claw
Isshin Kurosaki:m45:unleashed Getsuga Tensho on
Goku:e15:charged a Kamehameha that shook every rival
Endeavor:h:hit with Prominence Burn
Tatsumaki:e18:lifted a whole city block over every rival
Hinata Hyuga:n:sealed the chakra points of
Nobara Kugisaki:m40:used Resonance on
Shoto Todoroki:h:froze then ignited
Portgas D. Ace:m40:launched a Fire Fist at
Boa Hancock:n:turned to stone
Rukia Kuchiki:n:froze solid with Sode no Shirayuki
Itachi Uchiha:n:caught in Tsukuyomi
Retsu Unohana:h:drew her Zanpakuto and smiled at
Mitsuki Bakugo:n:screamed into silence
Illumi Zoldyck:n:planted a control needle in
Meliodas:z:Full Countered
Shinobu Kocho:h:injected wisteria poison into
Nezuko Kamado:m35:burned with Blood Demon Art
Nami:s35:pickpocketed
Android 18:s30:drained the energy of
Lelouch:n:used Geass to command
Kanao Tsuyuri:c:read every move and copied her strongest ally
Gendo Ikari:o:coldly used up
Loid Forger:n:exposed and derailed
Anya Forger:n:read the mind and spoiled the plan of
Yumeko Jabami:g:went all in on one card
Genma Saotome:s20:turned panda and freeloaded off
Jiraiya:s25:borrowed gambling money from
Tsunade:r:used Creation Rebirth on
Orihime Inoue:r:rejected the fate of
Edward Elric:r:paid the toll to bring back
Van Hohenheim:r:spent a Philosopher's Stone to restore
Tanjiro Kamado:x18:entered the Hinokami Kagura dance
Nana Shimura:p:passed the torch and now protects
Alphonse Elric:p:put his armor in front of
Trisha Elric:r:welcomed home
Gol D. Roger:b55:spoke of One Piece and fired up the whole family
Whitebeard:p:split the air with a quake to guard
Kushina Uzumaki:p:wrapped Adamantine Chains around
Rei Todoroki:p:raised an ice wall around
Bulma:b35:handed out Capsule Corp gear
Sanji:b35:cooked a feast that restored the family
Winry Rockbell:f12:tuned up automail for every ally
Historia Reiss:b40:took the crown and rallied the family
Chi-Chi:f14:put every ally through training
Minato Namikaze:p:flashed in with Flying Raijin to save
Masaki Kurosaki:p:raised a Quincy shield over
Kie Kamado:b30:kept the hearth warm for everyone
Inko Midoriya:b30:cried and cheered for the family
Maes Hughes:b32:showed photos of his daughter until morale soared
Fugaku Uchiha:f12:demanded Uchiha pride from every ally
Hiashi Hyuga:f13:drilled the Eight Trigrams into every ally
Tanjuro Kamado:x16:danced until dawn without tiring
Fubuki:f15:called in the Blizzard Group
Rem:x20:sprouted her demon horn
Mikasa Ackerman:p:vowed to protect
Frieren:x20:released a thousand years of hidden mana
Gojo Satoru:e20:opened Unlimited Void on every rival
Yuji Itadori:x20:landed a Black Flash
Zenitsu Agatsuma:x25:fell asleep and struck with Thunderclap and Flash
Asuka Langley:x19:synced with Unit 02
Carla Yeager:q:gave her life so her family could escape
Portgas D. Rouge:q:carried her child for twenty months and gave everything
Nico Olvia:q:stayed behind to protect the truth
Shinji Ikari:l90:finally got in the robot
Shou Tucker:o:turned into a chimera
Grisha Yeager:o:forced a Titan injection on
Maki Zenin:e16:moved like a ghost and cut through every rival
Nina Tucker:v35:was remembered, and her family fought harder
Ging Freecss:o:walked out on
Power:g:boasted she is the strongest and charged in
Ragyo Kiryuin:o:wove Life Fibers through
Atsuko Urameshi:g:rolled the dice on her luck
Denji:v30:pulled the ripcord and revved back up
Yui Ikari:p:woke inside Unit 01 to shield
Mikoto Uchiha:b35:held the clan together
Lisa Lisa:m45:sent Hamon through her scarf into
Jotaro Kujo:n:stopped time on
Thors:p:laid down his sword to protect
Shikaku Nara:n:pinned with shadow
Sakura Haruno:r:healed
Fern:m45:rapid fired Zoltraak at
Maomao:n:slipped a sleeping draught to
Naruto Uzumaki:f20:filled the field with clones beside every ally
Monkey D. Luffy:x18:laughed and went into Gear Fifth
Ichigo Kurosaki:m55:slashed Tensa Zangetsu across
Sung Jinwoo:v45:said Arise and raised the fallen as shadows`.split("\n").map(l=>{const [n,c,...t]=l.split(":");return[n,[c[0],+c.slice(1),t.join(":")]];}));
const IMMUNE=["Gojo Satoru","Toji Fushiguro"];
const ORDER={n:0,p:1,b:2,f:2,x:2,c:2,g:2,q:3,z:4,k:4,w:4,a:4,h:4,m:4,s:4,e:4,o:4,r:5,v:6,l:7};
const pick=a=>a[Math.random()*a.length|0];
module.exports=players=>{
 const T=players.map(p=>({bonus:0,m:p.family.map(c=>({...c,val:c.power,dead:false}))}));
 const scores=()=>T.map(t=>t.m.reduce((s,c)=>s+(c.dead?0:c.val),t.bonus));
 const start=scores(),steps=[];
 T.flatMap((t,ti)=>t.m.map((c,i)=>({t,ti,c,i,a:A[c.name],r:Math.random()})))
 .sort((a,b)=>ORDER[a.a[0]]-ORDER[b.a[0]]||a.r-b.r).forEach(({t,ti,c,i,a:[type,n,text]})=>{
  if(c.dead)return;
  const foes=T.flatMap((x,vt)=>vt===ti?[]:x.m.map((y,vi)=>({y,vt,vi}))).filter(f=>!f.y.dead&&!IMMUNE.includes(f.y.name));
  const mates=t.m.map((y,vi)=>({y,vt:ti,vi})).filter(f=>f.y!==c&&f.y.dead===(type==="r"));
  const best=l=>[...l].sort((a,b)=>b.y.val-a.y.val)[0];
  let v=null,effect;
  if("kzn".includes(type))v=best(type==="n"?foes.filter(f=>!f.y.used):foes);
  else if(type==="w")v=best(foes.map(f=>({...f})))&&[...foes].sort((a,b)=>a.y.val-b.y.val)[0];
  else if("ahms".includes(type))v=pick(foes);
  else if("por".includes(type))v=type==="p"?best(mates):pick(mates);
  if("kwahmsznpor".includes(type)&&!v)return;
  c.used=true;
  if(c.stopped){effect="Ability cancelled";v=null;}
  else if("kwaoh m".includes(type)&&v.y.guard){v.y.guard=false;effect="Blocked by a protector";}
  else if("kwao".includes(type)){v.y.dead=true;effect="Eliminated";if(type==="o"){c.val+=50;effect+=", but +50";}}
  else if(type==="h"||type==="m"){const d=type==="h"?Math.ceil(v.y.val/2):Math.min(n,v.y.val);v.y.val-=d;effect="-"+d;}
  else if(type==="s"){const d=Math.min(n,v.y.val);v.y.val-=d;c.val+=d;effect="Stole "+d;}
  else if(type==="n"){v.y.stopped=true;v.y.val=Math.max(0,v.y.val-15);effect="Ability sealed, -15";}
  else if(type==="z"){[c.val,v.y.val]=[v.y.val,c.val];effect="Power swapped";}
  else if(type==="p"){v.y.guard=true;v.y.val+=20;effect="Protected, +20";}
  else if(type==="r"){v.y.dead=false;effect="Back in the fight";}
  else if(type==="e"){foes.forEach(f=>f.y.val=Math.max(0,f.y.val-n));effect="All rivals -"+n;}
  else if(type==="x"){const d=Math.round(c.val*(n/10-1));c.val+=d;effect="+"+d;}
  else if(type==="c"){const d=Math.max(30,...mates.map(f=>f.y.val));c.val+=d;effect="+"+d;}
  else if(type==="g"){const win=Math.random()<.5;effect=win?"Jackpot, power doubled":"Lost it all";c.val=win?c.val*2:0;}
  else if(type==="q"){c.dead=true;t.bonus+=c.val+60;effect="Family +"+(c.val+60);}
  else if(type==="l"){const s=scores();if(s[ti]>Math.min(...s))effect="Hesitated";else{c.val+=n;effect="+"+n;}}
  else{const k=type==="b"?1:t.m.filter(y=>y!==c&&y.dead===(type==="v")).length;const d=type==="v"?n*T.flatMap(x=>x.m).filter(y=>y.dead).length:n*k;t.bonus+=d;effect="Family +"+d;}
  steps.push({type,move:c.ability,text,effect,who:[ti,i],target:v&&[v.vt,v.vi],scores:scores(),dead:T.map(x=>x.m.map(y=>y.dead)),vals:T.map(x=>x.m.map(y=>y.val))});
 });
 return{start,steps,final:scores()};
};
