import { useSyncExternalStore } from 'react';
import {
  applyUpdate,
  hasUpdate,
  subscribeUpdate,
} from '../model/register-offline';

export function UpdateBanner() {
  const available = useSyncExternalStore(subscribeUpdate, hasUpdate);
  if (!available) return null;
  return (
    <div className="update-banner" role="status">
      <span>Hay una nueva versión de My-nance.</span>
      <button onClick={applyUpdate}>Actualizar</button>
    </div>
  );
}
