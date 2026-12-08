/* FAS supporters' app: the service worker a phone asks for before it offers to install the app.
   It keeps nothing: every file comes from the network, so the installed app is always the latest one published. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) { e.respondWith(fetch(e.request)); });
