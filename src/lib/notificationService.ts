export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

export async function registerNotificationServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;

  try {
    await navigator.serviceWorker.register('/sw.js');
  } catch (error) {
    console.warn('[Notifications] Gagal mendaftarkan service worker:', error);
  }
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (!('Notification' in window)) return 'unsupported';

  await registerNotificationServiceWorker();
  return Notification.requestPermission();
}

export function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function showBrowserNotification(
  title: string,
  message: string,
  linkTab?: string
): Promise<void> {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const options: NotificationOptions = {
    body: message,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    tag: `logiconnect-${linkTab || 'general'}`,
    data: { linkTab },
  };

  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.ready;
    await registration.showNotification(title, options);
    return;
  }

  new Notification(title, options);
}
