// All art and audio live in the entry HTML. One cache per release and Pages directory.
const ROOT = self.registration.scope;
const FAMILY = 'miraland@'+new URL(ROOT).pathname+'#', CACHE = FAMILY+'eb5ba8f86801';
const files = ['index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
const key = name=>new URL(name,ROOT).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const store=await caches.open(CACHE);
  await store.addAll(files.map(name=>new Request(key(name),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const all=await caches.keys();
  await Promise.all(all.filter(k=>k.startsWith(FAMILY)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
  const url=new URL(r.url);url.search='';url.hash='';
  const name=url.href.slice(ROOT.length);
  const resource=(!name||name==='MiraLand.html')?'index.html':name;
  if(!files.includes(resource))return;
  event.respondWith((async()=>{
    const store=await caches.open(CACHE);
    const cached=await store.match(key(resource));
    return cached||fetch(r);
  })());
});
