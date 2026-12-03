/* CSIMS — خدمة الإشعارات (Service Worker)
   تستقبل إشعارات طلبات اعتماد التوقيع وتفتح الطلب عند الضغط عليه.
   لا تخزّن صفحات النظام (حتى تصل التحديثات فوراً). */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(e){
  var d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(_){ d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'طلب اعتماد توقيع';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    // وسم فريد لكل إشعار: الآيفون لا يُظهر تنبيهاً لإشعار يحمل وسماً مكرراً (يستبدله بصمت)
    tag: (d.tag || 'csims') + '-' + Date.now(),
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
    for(var i = 0; i < list.length; i++){
      var c = list[i];
      if(c.url.indexOf(self.registration.scope) === 0 && 'focus' in c){
        return c.focus().then(function(w){ return (w && 'navigate' in w) ? w.navigate(url) : self.clients.openWindow(url); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
