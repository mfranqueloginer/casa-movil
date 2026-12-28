'use strict';
const version='casa-movil-20261228-v1';
const base=self.registration.scope;
const allowed=['./','./index.html','./casa.css','./instalar.js','./manifest.webmanifest','./casa-512.png','./casa-192.png','./casa-maskable.png','./apple-touch-icon.png','./favicon.png'].map(p=>new URL(p,base).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(allowed)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('casa-movil-')&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  u.search='';u.hash='';
  if(!allowed.includes(u.href))return;
  e.respondWith((async()=>{
    try{return await fetch(e.request)}
    catch{return (await caches.match(u.href,{cacheName:version}))||Response.error()}
  })());
});
