const FXT={S:n=>`🛡️ Shield x${n}`,At:()=>"💀 KO best rival",Aw:()=>"💀 KO weakest rival",Ar:()=>"🎯 KO random rival",
K:n=>`🩸 Lose ${n} of yours`,D:()=>"🐶 Ally becomes dog",Y:()=>"🐶 Best rival becomes dog",R:n=>`✨ Revive/cure ${n}`,B:n=>`⬆️ Family +${n}`,M:n=>`⬇️ One rival family −${n}`,
X:n=>`🔥 Power x${n/100}`,G:()=>"🎲 x2 or 0",C:()=>"🪞 Copy best ally",W:n=>`⬇️ Best rival −${n}`,H:n=>`💚 Each ally +${n}`,T:n=>`🫳 Steal ${n}`,
P:n=>`🤝 +${n} per same-anime ally`,V:n=>`🕯️ +${n} per fallen`,L:n=>`🐢 +${n} if last`,E:n=>`🌪️ All rivals −${n}`,Z:()=>"🔄 Swap power with best rival",
F:n=>`👥 +${n} per living ally`,I:()=>"🔰 Immune",N:()=>"🚫 Cancel best rival",Q:n=>`💔 Sacrifice: family +${n*2}`};
function describe(f){return f.split(" ").map(o=>{const m=o.match(/^([A-Z][a-z]?)(\d*)$/);return FXT[m[1]](+m[2]);}).join(" • ");}
