self.oninstall=()=>self.skipWaiting();
self.onactivate=e=>e.waitUntil(clients.claim());
self.onfetch=e=>{const q=e.request;if(q.destination!=="image")return;
 e.respondWith(caches.open("afw-img").then(async c=>{const hit=await c.match(q.url);if(hit)return hit;
  let r;try{r=await fetch(q.url,{mode:"cors",credentials:"omit",referrerPolicy:"no-referrer"});}catch{r=await fetch(q);}
  if(r.ok||r.type==="opaque")c.put(q.url,r.clone()).catch(()=>{});return r;}));};
