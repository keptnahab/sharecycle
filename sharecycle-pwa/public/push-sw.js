// Imported by the generated service worker. The push carries no data, so the lock screen
// can only ever show this neutral line — never anything about the cycle.
self.addEventListener('push', e => {
  const de = (self.navigator.language || '').toLowerCase().startsWith('de');
  e.waitUntil(self.registration.showNotification('ShareCycle', {
    body: de ? 'Neuer Eintrag im Kalender' : 'New entry in the calendar',
    icon: '/icon-192.png', tag: 'sharecycle'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(list => list.length ? list[0].focus() : self.clients.openWindow('/')));
});
