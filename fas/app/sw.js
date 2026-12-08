/* FAS supporters' app: the service worker a phone asks for before it offers to install the app.
   It keeps nothing: every file comes from the network, so the installed app is always the latest one published. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) { e.respondWith(fetch(e.request)); });
/* a notification from the office (notify.js): a tap opens the Alerts screen */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (L) { for (var i = 0; i < L.length; i++) if ('focus' in L[i]) { L[i].navigate('alerts.html'); return L[i].focus(); } return self.clients.openWindow('alerts.html'); }));
});
