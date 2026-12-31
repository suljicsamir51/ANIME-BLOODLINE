const FXT={S:n=>`ðŸ›¡ï¸ Shield x${n}`,At:()=>"ðŸ-- KO best rival",Aw:()=>"ðŸ-- KO weakest rival",Ar:()=>"ðŸŽ¯ KO random rival",
K:n=>`ðŸ©¸ Lose ${n} of yours`,D:()=>"ðŸ¶ Ally becomes dog",Y:()=>"ðŸ¶ Best rival becomes dog",R:n=>`-œ¨ Revive/cure ${n}`,B:n=>`-¬†ï¸ Family +${n}`,M:n=>`-¬‡ï¸ One rival family ---${n}`,
X:n=>`ðŸ-¥ Power x${n/100}`,G:()=>"ðŸŽ² x2 or 0",C:()=>"ðŸªž Copy best ally",W:n=>`-¬‡ï¸ Best rival ---${n}`,H:n=>`ðŸ-š Each ally +${n}`,T:n=>`ðŸ«³ Steal ${n}`,
P:n=>`ðŸ¤ +${n} per same-anime ally`,V:n=>`ðŸ-¯ï¸ +${n} per fallen`,L:n=>`ðŸ¢ +${n} if last`,E:n=>`ðŸŒªï¸ All rivals ---${n}`,Z:()=>"ðŸ-„ Swap power with best rival",
F:n=>`ðŸ‘¥ +${n} per living ally`,I:()=>"ðŸ-° Immune",N:()=>"ðŸš« Cancel best rival",Q:n=>`ðŸ-- Sacrifice: family +${n*2}`};
function describe(f){return f.split(" ").map(o=>{const m=o.match(/^([A-Z][a-z]?)(\d*)$/);return FXT[m[1]](+m[2]);}).join(" --¢ ");}
