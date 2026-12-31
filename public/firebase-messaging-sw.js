/* ==========================================================================
   JNV Times Firebase Cloud Messaging Background Worker
   - Spark ($0/month) friendly topic-based Web Push handler.
   - Zero hardcoded credentials; safely handles FCM & standard Web Push payloads.
   - Strictly routes notification clicks to canonical https://jnvtimes.in URLs.
   ========================================================================== */

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { title: 'JNV Times Alert', body: event.data ? event.data.text() : '' } };
  }

  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title || 'JNV Times Update';
  const rawUrl = data.url || notification.click_action || 'https://jnvtimes.in/alerts';
  const safeUrl =
    typeof rawUrl === 'string' && rawUrl.startsWith('https://jnvtimes.in')
      ? rawUrl
      : 'https://jnvtimes.in/alerts';

  event.waitUntil(
    self.registration.showNotification(title, {
      body: notification.body || data.body || 'New JNVST / NVS circular update is live.',
      icon: '/assets/favicon.svg',
      badge: '/assets/favicon.svg',
      data: { url: safeUrl },
      tag: data.tag || 'jnvtimes-alert'
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || 'https://jnvtimes.in/alerts';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith('https://jnvtimes.in') && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
