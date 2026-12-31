const FXT={S:n=>`Shields your family ${n}x`,At:()=>"Eliminates the strongest rival",Aw:()=>"Eliminates the weakest rival",Ar:()=>"Eliminates a random rival",
K:n=>`Kills ${n} of your own`,D:()=>"Turns one of your own into a dog",Y:()=>"Turns the strongest rival into a dog",R:n=>`Revives or cures ${n}`,B:n=>`Family +${n}`,M:n=>`One rival family −${n}`,
X:n=>`Own power x${n/100}`,G:()=>"Gamble: own power x2 or 0",C:()=>"Copies the strongest in your family",W:n=>`Weakens the strongest rival by ${n}`,H:n=>`Every living member +${n}`,T:n=>`Steals ${n} power from the strongest rival`,
P:n=>`+${n} per relative from the same anime`,V:n=>`+${n} per fallen character`,L:n=>`+${n} if your family is last`,E:n=>`All rival characters −${n}`,Z:()=>"Swaps power with the strongest rival",
F:n=>`+${n} per living teammate`,I:()=>"Immune to rival attacks",N:()=>"Cancels the strongest rival yet to act",Q:n=>`Sacrifices self: family +${n*2}`};
function describe(f){return f.split(" ").map(o=>{const m=o.match(/^([A-Z][a-z]?)(\d*)$/);return FXT[m[1]](+m[2]);}).join(" + ");}
