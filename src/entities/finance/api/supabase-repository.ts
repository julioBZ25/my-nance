import type { SupabaseClient } from '../../../shared/api/supabase';
import type { Store } from '../model/types';
import { assertFinanceStore } from '../model/validate-store';
export type CloudSnapshot = { data: Store; revision: number };
export function createCloudFinanceRepository(
  client: SupabaseClient,
  userId: string,
) {
  return {
    async load(): Promise<CloudSnapshot> {
      const { data, error } = await client
        .from('finance_workspaces')
        .select('state,revision')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      if (!data)
        return { data: { months: {}, tx: [], personal: true }, revision: 0 };
      assertFinanceStore(data.state);
      return {
        data: { ...data.state, personal: true },
        revision: Number(data.revision),
      };
    },
    async save(data: Store, revision: number): Promise<number> {
      assertFinanceStore(data);
      const result = await client.rpc('save_finance_workspace', {
        expected_revision: revision,
        new_state: data,
      });
      if (result.error) throw result.error;
      if (!Number.isSafeInteger(result.data) || result.data <= revision)
        throw new Error('Respuesta de guardado inválida.');
      return result.data;
    },
  };
}
