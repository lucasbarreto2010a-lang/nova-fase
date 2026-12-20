const CACHE='nova-fase-v551'
const ASSETS=['./index.html','./manifest.json','./icon-192.png','./icon-512.png']
const absolute=path=>new URL(path,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(ASSETS.map(path=>new Request(absolute(path),{cache:'reload'})))

})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 for(const name of keys){
  if(/^nova-fase-v\d+$/.test(name)&&name!==CACHE){
   const old=await caches.open(name)
   if(await old.match(absolute('./index.html')))await caches.delete(name)
  }
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request, url=new URL(req.url)
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=url.href.split(/[?#]/)[0],entry=absolute('./index.html')
 const key=path===self.registration.scope?entry:path
 if(!ASSETS.some(p=>absolute(p)===key))return
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE)
  try{
   const net=await fetch(req,{cache:'reload'})
   if(net.ok)return net
   return (await cache.match(key))||net
  }catch{
   return (await cache.match(key))||Response.error()
  }
 })())
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
  const open=await self.clients.matchAll({type:'window'})
  const tab=open.find(x=>x.url.startsWith(self.registration.scope))
  if(tab){await tab.focus();tab.postMessage({data:'tasks'});return}
  return self.clients.openWindow(absolute('./index.html#missoes'))
 })())
})


self.addEventListener('message',e=>{if(e.data==='applyUpdate')self.skipWaiting()})
