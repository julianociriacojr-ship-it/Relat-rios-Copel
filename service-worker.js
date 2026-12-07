const CACHE_NAME = 'solarminas-relatorios-v28';
const ASSETS = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  // Módulo Inspeção SAS (PEE Copel): tudo local para funcionar em modo avião
  './inspecao-sas.html',
  './inspecao-sas/style.css',
  './inspecao-sas/config.js',
  './inspecao-sas/observations.js',
  './inspecao-sas/memorial-config.js',
  './inspecao-sas/geo.js',
  './inspecao-sas/backup.js',
  './inspecao-sas/central.js',
  './inspecao-sas/report-memorial.js',
  './inspecao-sas/db.js',
  './inspecao-sas/images.js',
  './inspecao-sas/report-docx.js',
  './inspecao-sas/report-pdf.js',
  './inspecao-sas/app.js',
  './inspecao-sas/logo-solarminas.png',
  './inspecao-sas/logo-solarminas.jpg',
  './inspecao-sas/cartao-contato.png',
  './inspecao-sas/memorial/logo-vertical.png',
  './inspecao-sas/memorial/mapa-poe.jpg',
  './inspecao-sas/memorial/mapa-aba.jpg',
  './inspecao-sas/memorial/mapa-bda.jpg',
  './inspecao-sas/memorial/mapa-ara.jpg',
  './inspecao-sas/memorial/mapa-vri.jpg',
  './inspecao-sas/memorial/mapa-vfa.jpg',
  './inspecao-sas/memorial/mapa-sib.jpg',
  './inspecao-sas/memorial/mapa-can.jpg',
  './inspecao-sas/memorial/mapa-sdm.jpg',
  './inspecao-sas/memorial/mapa-bds-1.jpg',
  './inspecao-sas/memorial/mapa-bds-2.jpg',
  './inspecao-sas/memorial/vista-isometrica.jpg',
  './inspecao-sas/memorial/vista-frontal.jpg',
  './inspecao-sas/memorial/vista-lateral.jpg',
  './vendor/docx.min.js',
  './vendor/docx-layout.min.js',
  './vendor/jspdf.umd.min.js',
  './vendor/jszip.min.js',
  './vendor/storage-shim.js',
  './vendor/pronto-offline.js',
  './vendor/legado/jspdf-2.5.1.umd.min.js',
  './vendor/legado/docx-8.5.0.umd.js',
  './legado/incluir-pendentes.js',
  './legado/central-legado.js'
];

self.addEventListener('install', (e) => {
  // cache: 'reload' evita gravar cópias antigas do cache HTTP do navegador
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Central de relatórios (API): sempre direto na rede, nunca do cache.
  if (new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then((cached) => {
      // Abertura sem internet por um endereço que não está guardado (link com
      // ?algo, sem o nome do arquivo etc.): entrega a página do app guardada.
      if (!cached && e.request.mode === 'navigate'){
        const pagina = new URL(e.request.url).pathname.includes('inspecao-sas') ? './inspecao-sas.html' : './index.html';
        return fetch(e.request).catch(() => caches.match(pagina));
      }
      const networkFetch = fetch(e.request)
        .then((resp) => {
          // Só guarda resposta boa do próprio app: erro ou página de outro site
          // nunca substitui o que já funciona sem internet.
          if (resp.ok && resp.type === 'basic'){
            const respClone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, respClone));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
