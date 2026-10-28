import {
  createCloudFinanceRepository,
  openLocalFinance,
  type Store,
  type CloudSnapshot,
} from '../../../entities/finance';
import type { SupabaseClient } from '../../../shared/api/supabase';
type Remote = {
  load: () => Promise<CloudSnapshot>;
  save: (data: Store, revision: number) => Promise<number>;
};
type Local = Awaited<ReturnType<typeof openLocalFinance>>;
const hasData = (data: Store) =>
  !!(Object.keys(data.months).length || data.tx.length);
export class ReplacementRequired extends Error {
  constructor(
    public destination: 'local' | 'cloud',
    public revision: number,
  ) {
    super(
      destination === 'cloud'
        ? 'Tu cuenta tiene cambios diferentes o más recientes.'
        : 'Este dispositivo ya contiene registros.',
    );
  }
}
export function createStorageTransfer(
  remote: Remote,
  openLocal: () => Promise<Local>,
) {
  return {
    async upload(data: Store, approvedRevision?: number) {
      const local = await openLocal();
      try {
        if (JSON.stringify(local.repository.load()) !== JSON.stringify(data))
          throw new Error(
            'Los datos locales cambiaron en otra pestaña. Recarga y vuelve a revisar la carga.',
          );
        const snapshot = await remote.load();
        const expected = approvedRevision ?? local.getCloudRevision();
        if (
          (approvedRevision !== undefined &&
            snapshot.revision !== approvedRevision) ||
          (expected !== undefined && snapshot.revision !== expected) ||
          (expected === undefined && hasData(snapshot.data))
        )
          throw new ReplacementRequired('cloud', snapshot.revision);
        let revision: number;
        try {
          revision = await remote.save(data, snapshot.revision);
        } catch (error) {
          if ((error as { code?: string })?.code === '40001')
            throw new ReplacementRequired(
              'cloud',
              (await remote.load()).revision,
            );
          throw error;
        }
        await local.markUploaded(revision);
      } finally {
        local.close();
      }
    },
    async download(approvedLocalRevision?: number, replaceExisting = false) {
      const local = await openLocal();
      try {
        const snapshot = await remote.load();
        if (
          (approvedLocalRevision !== undefined &&
            local.getRevision() !== approvedLocalRevision) ||
          (!replaceExisting &&
            hasData(local.repository.load()) &&
            approvedLocalRevision === undefined)
        )
          throw new ReplacementRequired('local', local.getRevision());
        await local.replaceFromCloud(snapshot);
      } finally {
        local.close();
      }
    },
  };
}
function transfer(client: SupabaseClient, userId: string) {
  return createStorageTransfer(
    createCloudFinanceRepository(client, userId),
    () =>
      openLocalFinance(
        `${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`,
      ),
  );
}
export const uploadLocalFinance = (
  client: SupabaseClient,
  userId: string,
  data: Store,
  approvedRevision?: number,
) => transfer(client, userId).upload(data, approvedRevision);
export const copyCloudFinance = (
  client: SupabaseClient,
  userId: string,
  approvedLocalRevision?: number,
  replaceExisting = false,
) => transfer(client, userId).download(approvedLocalRevision, replaceExisting);
