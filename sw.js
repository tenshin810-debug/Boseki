const CACHE='boseki-v12';
const FILES=['./','./index.html','./style.css?v=12','./app.js?v=12','./core.js?v=12','./map.js?v=12','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./icon-192-v11.png','./icon-512-v11.png','./icon.svg?v=12','./data/map.json','./data/people.json','./licenses/PEOPLE-LICENSE.txt','./data/template.csv','./vendor/xlsx.full.min.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('boseki-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy));}return response;}).catch(()=>event.request.mode==='navigate'?caches.match('./index.html'):Response.error())));});

