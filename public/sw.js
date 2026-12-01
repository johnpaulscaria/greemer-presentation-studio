const CACHE='greemer-studio-v5';
const SHELL=['./','./index.html','./manifest.webmanifest'];
const SLIDES=[
 './slides/d9095c6d-7620-41b8-9d1e-a849eba7162c.jpg',
 './slides/b347b37c-e917-4e4b-9425-db5cf8cfd053.jpg',
 './slides/75f9bd66-8306-4b8a-9b01-6ed1e2768919.jpg',
 './slides/d3ef230b-45cf-4616-9bbf-b79054328c43.jpg',
 './slides/97d9eb57-4125-4da5-81b2-58ef2742fb7a.jpg',
 './slides/64b51a12-a8d8-4580-b828-988cd7a889cc.jpg',
 './slides/e1ca4331-172b-4acb-bfa6-945cbf45a6e5.jpg',
 './slides/f0246b59-719e-4adb-9c1c-2c7c9fadc35e.png',
 './slides/c4dd4265-f35c-409c-8463-f2240b73957c.jpg',
 './slides/682ec78e-49ce-4ed7-8db6-e30b8550b486.jpg',
 './slides/9e6a6487-71ee-4c1b-b060-0b875a9e142d.jpg',
 './slides/7c5ef5e9-aee2-47a0-9ff2-b5852944e893.jpg',
 './slides/f813d82c-8109-47d4-bbe9-edcf30988286.jpg',
 './slides/0fa5143c-95ae-4364-84cf-5fa35c6811a5.jpg'
];

async function store(cache,url){
 try{
  const response=await fetch(url,{cache:'reload'});
  if(response.ok) await cache.put(url,response.clone());
 }catch{}
}

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const base=await fetch('./index.html',{cache:'reload'});
  if(!base.ok) throw new Error('Unable to download app shell');
  const html=await base.clone().text();
  await cache.put('./index.html',base.clone());
  await cache.put('./',new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  await store(cache,'./manifest.webmanifest');
  const assets=[...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(m=>m[1]);
  await Promise.all([...new Set([...assets,...SLIDES])].map(url=>store(cache,url)));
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
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(req);
    if(response.ok){
     const cache=await caches.open(CACHE);
     await cache.put('./index.html',response.clone());
     return response;
    }
   }catch{}
   return (await caches.match(req))||(await caches.match('./'))||(await caches.match('./index.html'))||Response.error();
  })());
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(req);
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response.ok)await cache.put(req,response.clone());
   return response;
  }catch{return new Response('Offline resource unavailable',{status:503,statusText:'Offline'});}
 })());
});
