const CACHE='greemer-studio-v6';
const SCOPE=new URL(self.registration.scope);
const APP_URL=new URL('./',SCOPE).href;
const INDEX_URL=new URL('./index.html',SCOPE).href;
const SLIDES=[
 'slides/d9095c6d-7620-41b8-9d1e-a849eba7162c.jpg',
 'slides/b347b37c-e917-4e4b-9425-db5cf8cfd053.jpg',
 'slides/75f9bd66-8306-4b8a-9b01-6ed1e2768919.jpg',
 'slides/d3ef230b-45cf-4616-9bbf-b79054328c43.jpg',
 'slides/97d9eb57-4125-4da5-81b2-58ef2742fb7a.jpg',
 'slides/64b51a12-a8d8-4580-b828-988cd7a889cc.jpg',
 'slides/e1ca4331-172b-4acb-bfa6-945cbf45a6e5.jpg',
 'slides/f0246b59-719e-4adb-9c1c-2c7c9fadc35e.png',
 'slides/c4dd4265-f35c-409c-8463-f2240b73957c.jpg',
 'slides/682ec78e-49ce-4ed7-8db6-e30b8550b486.jpg',
 'slides/9e6a6487-71ee-4c1b-b060-0b875a9e142d.jpg',
 'slides/7c5ef5e9-aee2-47a0-9ff2-b5852944e893.jpg',
 'slides/f813d82c-8109-47d4-bbe9-edcf30988286.jpg',
 'slides/0fa5143c-95ae-4364-84cf-5fa35c6811a5.jpg'
];

async function fetchAndCache(cache,url){
 const response=await fetch(url,{cache:'reload'});
 if(!response.ok)throw new Error('Precache failed: '+url+' ('+response.status+')');
 await cache.put(url,response.clone());
 return response;
}

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const htmlResponse=await fetchAndCache(cache,INDEX_URL);
  const html=await htmlResponse.text();
  await cache.put(APP_URL,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  const assetPaths=[...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(m=>m[1]);
  const assetUrls=[...new Set(assetPaths.map(p=>new URL(p,SCOPE).href))];
  const slideUrls=SLIDES.map(p=>new URL(p,SCOPE).href);
  const manifestUrl=new URL('./manifest.webmanifest',SCOPE).href;
  await Promise.all([...assetUrls,...slideUrls,manifestUrl].map(url=>fetchAndCache(cache,url)));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('greemer-studio-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==SCOPE.origin)return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(req);
    if(response.ok){await cache.put(INDEX_URL,response.clone());return response;}
   }catch{}
   return (await cache.match(url.href))||(await cache.match(APP_URL))||(await cache.match(INDEX_URL))||Response.error();
  })());
  return;
 }
 if(url.href===new URL('./sw.js',SCOPE).href){
  event.respondWith(fetch(req,{cache:'no-store'}).catch(()=>caches.match(req)));
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(req,{ignoreSearch:true});
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response.ok)await cache.put(req,response.clone());
   return response;
  }catch{return new Response('This file was not saved for offline use. Reconnect once to cache it.',{status:503,statusText:'Offline resource unavailable'});}
 })());
});
