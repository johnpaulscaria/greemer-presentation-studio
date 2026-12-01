const CACHE='greemer-studio-v7';
const ROOT=new URL(self.registration.scope);
const APP=new URL('./',ROOT).href;
const INDEX=new URL('./index.html',ROOT).href;
const SLIDES=[
 'slides/d9095c6d-7620-41b8-9d1e-a849eba7162c.jpg','slides/b347b37c-e917-4e4b-9425-db5cf8cfd053.jpg',
 'slides/75f9bd66-8306-4b8a-9b01-6ed1e2768919.jpg','slides/d3ef230b-45cf-4616-9bbf-b79054328c43.jpg',
 'slides/97d9eb57-4125-4da5-81b2-58ef2742fb7a.jpg','slides/64b51a12-a8d8-4580-b828-988cd7a889cc.jpg',
 'slides/e1ca4331-172b-4acb-bfa6-945cbf45a6e5.jpg','slides/f0246b59-719e-4adb-9c1c-2c7c9fadc35e.png',
 'slides/c4dd4265-f35c-409c-8463-f2240b73957c.jpg','slides/682ec78e-49ce-4ed7-8db6-e30b8550b486.jpg',
 'slides/9e6a6487-71ee-4c1b-b060-0b875a9e142d.jpg','slides/7c5ef5e9-aee2-47a0-9ff2-b5852944e893.jpg',
 'slides/f813d82c-8109-47d4-bbe9-edcf30988286.jpg','slides/0fa5143c-95ae-4364-84cf-5fa35c6811a5.jpg'
];
async function save(cache,url,required=false){
 try{const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error('HTTP '+r.status+' '+url);await cache.put(url,r.clone());return r;}
 catch(e){if(required)throw e;return null;}
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const htmlResponse=await save(cache,INDEX,true);
 const html=await htmlResponse.clone().text();
 await cache.put(APP,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 const paths=[...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(m=>m[1]);
 const assets=[...new Set(paths.map(p=>new URL(p,ROOT).href))];
 if(!assets.length)throw Error('No built JS/CSS assets found in app HTML');
 await Promise.all(assets.map(u=>save(cache,u,true)));
 await Promise.all([...SLIDES.map(p=>new URL(p,ROOT).href),new URL('./manifest.webmanifest',ROOT).href].map(u=>save(cache,u,false)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('greemer-studio-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==ROOT.origin)return;
 const u=new URL(q.url);
 if(u.href===new URL('./sw.js',ROOT).href){e.respondWith(fetch(q,{cache:'no-store'}).catch(()=>caches.match(q)));return;}
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(q,{ignoreSearch:true});
  if(hit)return hit;
  try{const r=await fetch(q);if(r.ok)await cache.put(q,r.clone());return r;}
  catch{
   if(q.mode==='navigate')return (await cache.match(APP))||(await cache.match(INDEX))||Response.error();
   return new Response('Offline file not cached yet. Reconnect and open this item once.',{status:503,statusText:'Offline'});
  }
 })());
});
