export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .catch(() => {
        console.warn('No se pudo preparar la apertura sin conexión.');
      });
  }
}
