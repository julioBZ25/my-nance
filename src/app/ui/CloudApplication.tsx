import { useEffect, useState } from 'react';
import { getSupabaseClient } from '../../shared/api/supabase';
import {
  rememberedLocalUser,
  forgetLocalUser,
} from '../../features/choose-storage';
import { AuthGate } from './cloud/AuthGate';
import { LoginForm } from '../../features/authenticate/ui';
import { StorageWorkspace } from './StorageWorkspace';
import { navigate } from '../model/router';
import { appPaths } from '../../shared/config/navigation';
export function CloudApplication() {
  const [localUser, setLocalUser] = useState(rememberedLocalUser);
  const [online, setOnline] = useState(navigator.onLine);
  const [locked, setLocked] = useState(false);
  const [startedOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) setLocalUser(rememberedLocalUser());
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  function exit() {
    forgetLocalUser();
    setLocalUser(null);
    navigate(appPaths.login, true);
  }
  try {
    const client = getSupabaseClient();
    if (locked) return <LoginForm client={client} />;
    if (localUser)
      return (
        <StorageWorkspace
          key={localUser}
          client={client}
          userId={localUser}
          authenticated={false}
          online={online}
          requireAuth={exit}
          exit={() => {
            setLocked(true);
            exit();
            void client.auth
              .signOut({ scope: 'local' })
              .then(() => exit())
              .catch(() => exit());
          }}
        />
      );
    if (startedOffline && !online)
      return (
        <main className="auth-panel">
          <h1>Conéctate para iniciar sesión.</h1>
          <p>
            El primer acceso requiere Google e internet. Si ya elegiste el modo
            local, sus datos permanecen en este navegador.
          </p>
          <button onClick={() => window.location.reload()}>Reintentar</button>
        </main>
      );
    return (
      <AuthGate client={client}>
        {(userId, email) => (
          <StorageWorkspace
            key={userId}
            client={client}
            userId={userId}
            authenticated
            email={email}
            online={online}
            requireAuth={exit}
            exit={() => {
              void client.auth.signOut({ scope: 'local' }).then(({ error }) => {
                if (!error) exit();
              });
            }}
          />
        )}
      </AuthGate>
    );
  } catch {
    return (
      <main className="auth-panel">
        <h1>No pudimos abrir este ambiente.</h1>
        <p>
          Revisa la configuración y los permisos de almacenamiento del
          navegador. Tus registros no se reemplazarán.
        </p>
      </main>
    );
  }
}
