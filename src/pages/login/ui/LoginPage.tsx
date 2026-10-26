import { LoginForm } from '../../../features/authenticate/ui';
import type { SupabaseClient } from '../../../shared/api/supabase';

export function LoginPage({
  client,
  error,
}: {
  client: SupabaseClient;
  error?: string;
}) {
  return <LoginForm client={client} authError={error} />;
}
