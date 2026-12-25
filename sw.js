/* Serves the unlocked game, which is kept on this device, under play/ */
const root = new URL('./', location).href, play = root + 'play/';
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0]; if (!u.startsWith(play) || e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const name = (await caches.keys()).find(k => k.startsWith('sim-')), hit = name && await (await caches.open(name)).match(u === play ? play + 'index.html' : u);
    if (e.request.mode === 'navigate') {
      if (!hit) return Response.redirect(root);
      /* a newer version is out: go back through the front page. No network: play what is here */
      const now = await fetch(root + 'info.json', { cache: 'no-store', signal: AbortSignal.timeout(3000) }).then(r => r.json()).catch(() => null); if (now && 'sim-' + now.version !== name) return Response.redirect(root);
    }
    return hit || new Response('', { status: 404 });
  })());
});
