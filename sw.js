/* Blue House Adults: receives the notifications, even when the app is closed. */
var SITE = 'https://www.bluehousecentre.com', API = SITE + '/_functions/';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
function hex(b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.pushManager.getSubscription().then(function (s) {
    if (!s) return null;
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.endpoint)).then(function (h) { return fetch(API + 'classNote?i=class-' + hex(h).slice(0, 32), { cache: 'no-store' }); }).then(function (r) { return r.json(); });
  }).catch(function () { return null; }).then(function (a) {
    var l = a && a.list && a.list.length ? a.list : [{ title: 'Blue House Adults', body: '📚', tag: 'bh-class' }];
    return Promise.all(l.map(function (n) {
      var o = { body: n.body, lang: n.lang, dir: n.lang === 'ar' ? 'rtl' : 'ltr', icon: 'icon-192.png', badge: 'badge.png', tag: n.tag, renotify: !n.quiet, silent: !!n.quiet, data: { note: n.note || '' } };
      if (!n.quiet) o.vibrate = [200, 100, 200];
      if (n.pic) o.image = SITE + n.pic;
      return self.registration.showNotification(n.title, o);
    }));
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var id = (e.notification.data && e.notification.data.note) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].focus) { if (id) l[i].postMessage({ bhNote: id }); return l[i].focus(); }
    return self.clients.openWindow('./' + (id ? '?note=' + id : ''));
  }));
});
