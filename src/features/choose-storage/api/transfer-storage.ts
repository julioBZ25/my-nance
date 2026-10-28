import {
  createCloudFinanceRepository,
  openLocalFinance,
  type Store,
} from '../../../entities/finance';
import type { SupabaseClient } from '../../../shared/api/supabase';
export async function uploadLocalFinance(
  client: SupabaseClient,
  userId: string,
  data: Store,
) {
  const remote = createCloudFinanceRepository(client, userId);
  const snapshot = await remote.load();
  if (Object.keys(snapshot.data.months).length || snapshot.data.tx.length)
    throw new Error(
      'Tu cuenta ya tiene registros en la nube. No los reemplazamos ni mezclamos con tus datos locales.',
    );
  await remote.save(data, snapshot.revision);
}
export async function copyCloudFinance(userId: string, data: Store) {
  const local = await openLocalFinance(
    `${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`,
  );
  try {
    await local.repository.save(data);
  } finally {
    local.close();
  }
}
