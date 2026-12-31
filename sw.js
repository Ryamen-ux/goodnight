// 每次发布请同时更新这里和 index.html 中的版本号。仅清理本应用的旧缓存。
const prefix='night:'+self.registration.scope+':', version='1.1.4', current=prefix+version
const files=['index.html','manifest.webmanifest','180.png','192.png','512.png'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(current)
 await cache.addAll(files.map(url=>new Request(url,{cache:'no-store'})))
 if(!(await (await cache.match(files[0])).text()).includes('data-release="'+version+'"')){
   await caches.delete(current)
   throw Error('Version mismatch')
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==current)await caches.delete(name)
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET')return
 const url=r.url.split('?')[0], target=url===self.registration.scope?files[0]:url
 if(files.includes(target))e.respondWith(caches.open(current).then(async cache=>(await cache.match(target))||fetch(r)))
})
self.addEventListener('message',e=>{if(e.data==='check')e.waitUntil((async()=>{
 const cache=await caches.open(current)
 const ready=(await Promise.all(files.map(f=>cache.match(f)))).every(Boolean)
 e.source.postMessage({ready,version})
})())})
