export const forceUpdateApp = async (): Promise<void> => {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(reg => reg.unregister()));
    }
    if ('caches' in window) {
      const cacheKeys = await caches.keys();
      await Promise.all(cacheKeys.map(key => caches.delete(key)));
    }
  } catch (err) {
    console.warn('Cache/SW cleanup warning:', err);
  }

  // Force fresh network fetch with cache-busting timestamp (preserves localStorage data)
  const cleanPath = window.location.origin + window.location.pathname;
  window.location.replace(`${cleanPath}?updated=${Date.now()}`);
};
