import { useSyncExternalStore } from 'react';
import { shortCommit } from '../../shared/config/build-info';
import {
  applyUpdate,
  getNextCommit,
  hasUpdate,
  subscribeUpdate,
} from '../model/register-offline';

export function UpdateBanner() {
  const available = useSyncExternalStore(subscribeUpdate, hasUpdate);
  const nextCommit = useSyncExternalStore(subscribeUpdate, getNextCommit);
  if (!available) return null;
  return (
    <div className="update-banner" role="status">
      <span>
        Hay una nueva versión de My-nance
        {nextCommit ? ` (${shortCommit(nextCommit)})` : ''}.
      </span>
      <button onClick={applyUpdate}>Actualizar</button>
    </div>
  );
}
