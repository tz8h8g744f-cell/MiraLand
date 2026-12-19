const ROOT=self.registration.scope,FAMILY='miraland@'+new URL(ROOT).pathname+'#';
const CACHE=FAMILY+'v03-14468c78a4cdbb',key=name=>new URL(name,ROOT).href;
const base=['index.html','games.json','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','licenses.html'];
const groups=["nature-0.json","nature-1.json","nature-2.json","nature-3.json","nature-4.json","nature-5.json","nature-6.json"];
async function download(name,cache){
 const response=await fetch(key(name),{cache:'reload'});
 if(!response.ok)throw Error(name);
 if(name.endsWith('.json'))await response.clone().json();
 await cache.put(key(name),response.clone());return response
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 await Promise.all(base.map(n=>download(n,store)));
 // Keep previously opened collections available when the user upgrades offline later.
 for(const k of await caches.keys())if(k.startsWith(FAMILY)&&k!==CACHE){
   const old=await caches.open(k);
   for(const name of groups)if(await old.match(key(name)))await download(name,store)
 }
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(FAMILY)&&old!==CACHE)await caches.delete(old);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
 let n=new URL(r.url).pathname.slice(new URL(ROOT).pathname.length);
 if(!n||n==='MiraLand.html')n='index.html';
 if(!base.includes(n)&&!groups.includes(n))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(key(n));
  if(hit)return hit;
  try{return await download(n,cache)}catch{return fetch(r)}
 })())
});
