const C='https://bluehousecentre-school.github.io/adults-app/deutsch/',N='bhde-voices-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* voices, fonts and music stay on the phone after the first time. Other pages of the site are never touched. */
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!=='GET'||!u.startsWith(C)||!/\/(a|f|m)\//.test(u.slice(C.length-1)))return;
 e.respondWith((async()=>{const c=await caches.open(N);let r=await c.match(u);if(!r){r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok&&r.status===200)c.put(u,r.clone());else return r}
  const g=e.request.headers.get('range');if(!g)return r;const b=await r.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(g)||[0,0,''],a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+a+'-'+z+'/'+b.byteLength,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})})().catch(()=>fetch(e.request)))});
const mine=async()=>{const s=await self.registration.pushManager.getSubscription();if(!s)return '';const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.endpoint));return 'dephone-'+[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,32)};
self.addEventListener('push',e=>e.waitUntil((async()=>{let l=[];try{l=(await(await fetch('https://www.bluehousecentre.com/_functions/deutschNote?i='+await mine(),{cache:'no-store'})).json()).list}catch(x){}
 if(!l.length)l=[{title:'Blue House Deutsch',body:'\ud83c\udde9\ud83c\uddea',tag:'bhde'}];
 await Promise.all(l.map(n=>self.registration.showNotification(n.title,{body:n.body,tag:n.tag,icon:C+'icon-192.png',badge:C+'badge.png',image:n.pic?'https://www.bluehousecentre.com'+n.pic:undefined,data:{link:n.link||''}})))})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const k=e.notification.data&&e.notification.data.link;e.waitUntil((async()=>{if(k)return self.clients.openWindow(k);const l=await self.clients.matchAll({type:'window'}),w=l.find(x=>/adults-app\/deutsch\//.test(x.url));return w?w.focus():self.clients.openWindow('/adults-app/deutsch/')})())});
