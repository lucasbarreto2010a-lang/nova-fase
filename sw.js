const VERSION='1.56.1';
const SCOPE=new URL(self.registration.scope);
const PREFIX='nova-fase-pwa:'+SCOPE.pathname+':';
const CACHE=PREFIX+VERSION;
const ASSETS=['index.html','manifest.json','icon-192.webp'];
const assetURL=name=>new URL(name,SCOPE).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const metadata=await fetch(assetURL('version.json')+'?_nf='+Date.now(),{cache:'no-store'});
 if(!metadata.ok||(await metadata.json()).version!==VERSION)throw Error('Publicação ainda incompleta');
 const responses=await Promise.all(ASSETS.map(async name=>{
  const response=await fetch(assetURL(name),{cache:'no-store'});
  if(!response.ok)throw Error('Arquivo indisponível: '+name);
  if(name==='index.html'&&!(await response.clone().text()).includes('<meta name="nova-fase-version" content="'+VERSION+'">'))throw Error('HTML de outra versão');
  return response;
 }));
 const cache=await caches.open(CACHE);
 await Promise.all(ASSETS.map((name,i)=>cache.put(assetURL(name),responses[i])));
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='NF_GET_VERSION'){event.ports[0]?.postMessage({version:VERSION});return}
 // Compatibilidade com o botão já instalado na versão 1.56.
 if(event.data==='applyUpdate'||(event.data?.type==='NF_APPLY_UPDATE'&&event.data.version===VERSION))event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith(PREFIX)&&key!==CACHE){
   await caches.delete(key);
  }else if(/^nova-fase-v\d+$/.test(key)){
   const old=await caches.open(key);
   if(await old.match(assetURL('index.html')))await caches.delete(key);
  }
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 if(url.pathname===new URL('version.json',SCOPE).pathname){
  event.respondWith(fetch(request,{cache:'no-store'}));return;
 }
 if(request.mode==='navigate'&&(url.pathname===SCOPE.pathname||url.pathname===new URL('index.html',SCOPE).pathname)){
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(assetURL('index.html'))).then(response=>response||fetch(request)));return;
 }
 if(ASSETS.some(name=>url.href===assetURL(name))){
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(response=>response||fetch(request)));
 }
});
