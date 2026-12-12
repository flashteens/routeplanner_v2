const VERSION='ftmc-v2-19';
const BASE=new URL('./',self.location.href).pathname.replace(/\/+$/,'');
const withBase=p=>`${BASE}${p}`;
const stripBase=pathname=>!BASE?pathname:(pathname===BASE?'/':pathname.startsWith(BASE+'/')?pathname.slice(BASE.length):null);
const SHELL=VERSION+'-shell',NETWORK=VERSION+'-network';
let activeConf=null;
let mutations=Promise.resolve();
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(SHELL);
  const assets=await fetch(withBase('/offline-assets.json')).then(r=>r.json());
  await cache.addAll([withBase('/'),withBase('/icon.svg'),withBase('/data/systems.json'),withBase('/i18n/en.json'),withBase('/i18n/zh.json'),withBase('/i18n/ja.json'),...assets]);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('ftmc-v2-')&&![SHELL,NETWORK].includes(key))await caches.delete(key);
  await self.clients.claim();
})()));
async function selectNetwork(conf){
  activeConf=conf;
  const cache=await caches.open(NETWORK);
  for(const req of await cache.keys())if(new URL(req.url).pathname!==withBase(`/data/${conf}.json`))await cache.delete(req);
}
self.addEventListener('message',event=>{
  if(event.data?.type!=='SELECT_NETWORK'||!/^[a-z0-9_-]+$/i.test(event.data.conf))return;
  activeConf=event.data.conf;
  mutations=mutations.then(async()=>{
    if(activeConf!==event.data.conf)return;
    await selectNetwork(event.data.conf);
    if(event.data.conf==='_blank'){event.source?.postMessage({type:'CACHE_STATUS',conf:'_blank',ready:true});return;}
    const dataUrl=withBase(`/data/${event.data.conf}.json`);
    const response=await fetch(dataUrl,{cache:'no-cache'}).catch(()=>null);
    if(response?.ok && activeConf===event.data.conf)await(await caches.open(NETWORK)).put(dataUrl,response);
    const ready=Boolean(await(await caches.open(NETWORK)).match(dataUrl));
    event.source?.postMessage({type:'CACHE_STATUS',conf:event.data.conf,ready});
  });event.waitUntil(mutations);
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  const rel=stripBase(url.pathname);
  if(!rel)return;
  if(req.mode==='navigate' && ['/', '/editor'].includes(rel)){
    event.respondWith(fetch(req).catch(()=>caches.open(SHELL).then(cache=>cache.match(withBase('/')))));return;
  }
  if(rel.startsWith('/data/')&&rel!=='/data/systems.json'){
    const match=rel.match(/^\/data\/([a-z0-9_-]+)\.json$/i);if(!match)return;
    event.respondWith((async()=>{
      const cache=await caches.open(NETWORK);
      try {
        const response=await fetch(req);
        if(response.ok){
          mutations=mutations.then(async()=>{if(activeConf!=null&&activeConf!==match[1])return;await selectNetwork(match[1]);await cache.put(req,response.clone());});await mutations;
        }
        return response;
      }catch(error){const stored=await cache.match(req);if(stored)return stored;throw error;}
    })());return;
  }
  if(rel.startsWith('/assets/')||rel.startsWith('/i18n/')||['/icon.svg','/data/systems.json'].includes(rel)){
    event.respondWith((async()=>{
      const cache=await caches.open(SHELL),stored=await cache.match(req);
      if(stored)return stored;
      const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;
    })());
  }
});
