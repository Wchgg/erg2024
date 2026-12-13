const version='erg2024-v4'
const urls=['./','index.html','app.js','local.js','style.css','works.svg','icon192.png','icon512.png','manifest.webmanifest','pdf.min.mjs','pdf.worker.min.mjs','erg.pdf',...['front','intro','appendix','glossary','supplement','pages','green','yellow','blue','chem','zh1','zh2','zh3','zh4'].map(s=>s+'.json')]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(urls)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('erg2024-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
})
