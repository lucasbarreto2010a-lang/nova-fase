const VERSION='1.57.7';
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
 // Recovery release: only activate after all assets are downloaded and validated.
 await self.skipWaiting();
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
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const previous=await cache.match(assetURL('index.html'));
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);
   try{
    const response=await fetch(assetURL('index.html'),{cache:'no-store',signal:controller.signal});
    if(response.ok&&(await response.clone().text()).includes('<meta name="nova-fase-version" content="'+VERSION+'">')){return response;}
   }catch{}finally{clearTimeout(timeout)}
   if(previous)return previous;
   return new Response('<!doctype html><meta charset="utf-8"><title>Nova Fase</title><body style="background:#15151b;color:white;font:18px system-ui;padding:30px"><h1>Nova Fase</h1><p>Não foi possível carregar esta versão. Conecte-se à internet e recarregue a página. Nenhum dado local foi apagado.</p><button onclick="location.reload()">Tentar novamente</button>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
  })());return;
 }
 if(ASSETS.some(name=>url.href===assetURL(name))){
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(response=>response||fetch(request)));
 }
});
