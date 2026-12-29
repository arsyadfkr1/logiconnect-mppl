self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const linkTab = event.notification.data?.linkTab;
  const targetUrl = linkTab ? `/?tab=${encodeURIComponent(linkTab)}` : '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      const matchingClient = windowClients.find((client) => client.url.includes(targetUrl));
      if (matchingClient) {
        return matchingClient.focus();
      }

      return clients.openWindow(targetUrl);
    })
  );
});
