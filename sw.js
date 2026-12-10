const C='flamme-v4',KEEP=[C,'flamme-state'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>!KEEP.includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const same=new URL(e.request.url).origin===location.origin;
 e.respondWith(fetch(e.request,same?{cache:'no-cache'}:{}).then(r=>{if(r.ok&&(same||e.request.url.includes('fonts.g'))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
self.addEventListener('push',e=>{e.waitUntil((async()=>{
 let s={};try{const r=await (await caches.open('flamme-state')).match('state.json');if(r)s=await r.json()}catch(x){}
 const reg=self.registration;
 if(s.doneDay===today()){await reg.showNotification('Flammen er sikret 🔥',{body:`${s.streak} dages streak – godt gået.`,tag:'streak',silent:true,icon:'icon-192.png'});setTimeout(async()=>{(await reg.getNotifications({tag:'streak'})).forEach(n=>n.close())},1500);await new Promise(r=>setTimeout(r,2000));return}
 let body=s.streak>0?`Din streak på ${s.streak} dage udløber ved midnat. Et 5-minutters mini-pas er nok.`:'Start en ny streak i dag – 5 minutter er nok.';
 if(s.streak>0&&s.fz>0)body+=` Du har ${s.fz} frys i reserve.`;
 await reg.showNotification('🔥 Hold flammen i live',{body,tag:'streak',icon:'icon-192.png',data:{url:'./'}});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
